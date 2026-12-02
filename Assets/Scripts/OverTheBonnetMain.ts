/**
 * OverTheBonnetMain — the orchestrator of Over the Bonnet.
 *
 * Owns: the flow (the large pickup is in place at launch, with a first line
 * in view -> stand in front and crouch -> "Leave my height here" -> back in
 * the driver's seat, see whether the bonnet hides the figure, and press and
 * hold "Hold to see through the bonnet" to look where it stands (optional Save
 * my eye there) -> summary; "Switch vehicle", walking up, in front, in the
 * seat view and on the summary card, swaps the stand-in in one pinch and keeps
 * a left figure where it was in front of the edge), where the stand-in is placed, the
 * per-frame sight-line evaluation (via SightLine.ts) from the three points and
 * the wearer's head, and which numbers carry "set by you".
 * Expects @inputs: cameraObject, vehicleAnchor, frontFace, and the typed
 * modules standIns, visuals, labels, controls, summary.
 * Reads vehicle figures only from VehicleConfig.ts; holds no vehicle number.
 * No text or UI Kit here: labels and buttons are driven through the *UI modules.
 * Size reason: one readable flow table plus its small placement helpers; the
 * maths is in SightLine.ts and all drawing in OverlayVisuals.ts / *UI.ts.
 */
import {BonnetControlsUI} from "./BonnetControlsUI"
import {BonnetLabelsUI, HIDDEN_COLOR, SEEN_COLOR, stateColor} from "./BonnetLabelsUI"
import {Interactable} from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {LENS, LENS_VERSION} from "./LensDefaults"
import {OverlayVisuals} from "./OverlayVisuals"
import {actingHand, findDescendant, handTracked, toP3, toVec3, yawTowards} from "./SceneUtil"
import {SeatDressing} from "./SeatDressing"
import {SeatMarker} from "./SeatMarker"
import {SideShape, SideViewDiagram} from "./SideViewDiagram"
import {
  DistanceRange,
  evaluate,
  formatDistanceM,
  formatHeightM,
  formatRangeM,
  formatTenthCm,
  hiddenRange,
  MarkerView,
  markerView,
  SightEvaluation,
  SightState,
  straightAhead,
  summarize,
} from "./SightLine"
import {StandInBuilder} from "./StandInBuilder"
import {SummaryCardUI} from "./SummaryCardUI"
import {CHILD_AGE_2, HATCHBACK, SET_BY_YOU, SUMMARY_ROWS, TALL_PICKUP, vehicleById, VehicleSpec} from "./VehicleConfig"

/** Half the corner "Switch vehicle" button (authored 16 x 6 cm), so it can grow from its top-left corner. */
const CORNER_HALF_WIDTH = 8
const CORNER_HALF_HEIGHT = 3
/** The button row keeps at least this far under the side view (tag-local cm), whose lines under the drawing grow when a point is set by hand. */
const ROW_UNDER_SIDE_VIEW = 2
/** Half the seat view's "Switch vehicle" button (authored 14 x 6.5 cm), so the figure's plate can keep off it. */
const SWITCH_SEAT_HALF_WIDTH = 7
const SWITCH_SEAT_HALF_HEIGHT = 3.25

@component
export class OverTheBonnetMain extends BaseScriptComponent {
  @input
  cameraObject: SceneObject

  @input
  vehicleAnchor: SceneObject

  @input
  frontFace: SceneObject

  @input
  standIns: StandInBuilder

  @input
  visuals: OverlayVisuals

  @input
  labels: BonnetLabelsUI

  @input
  controls: BonnetControlsUI

  @input
  summary: SummaryCardUI

  private ready = false
  private vehicle: VehicleSpec | null = null
  private eyeSaved = false
  private savedEye: vec3 = vec3.zero()
  /** When the eye was last saved (getTime). */
  private eyeSavedAt = -Infinity
  private edgeSetByYou = false
  private last: SightEvaluation | null = null
  private lastSummaryRows: string[] = []
  /** Frames since the Lens started (the stand-in is re-placed ahead of the head while its pose settles). */
  private startFrames = 0
  /** First line: opacity (0 = gone until Start again), fading once the wearer is in front, and where it floats. */
  private introAlpha = 1
  private introFading = false
  private introPos: vec3 = vec3.zero()
  /** Where the front-face group sits: world point on the edge in line with the wearer, and its size factor. */
  private frontPoint: vec3 = vec3.zero()
  private frontEdgeHeight = 0
  private frontScale = 1
  /** Ruler's place across the front face (face-local x), just right of the tag column. */
  private rulerX = 0
  /** Where the sight line crosses the front face as the wearer sees it (face-local x). */
  private lineX = 0
  /** ...and before it is kept near the group: where the eye point is seen. */
  private eyeX = 0
  /** The edge's right end on the front face (face-local x), so the edge label stays clear of its handle. */
  private faceEdgeMaxX = 0
  /** The tag's height band on the front face (cm above the ground), with the button row under it, so the ruler's age label can keep clear of it. */
  private tagTopY = 0
  private rowBottomY = 0
  /** The marker left at your height: its floor point (null = none) and height above the floor. */
  private markerBase: vec3 | null = null
  private markerHeight = 0
  /** The wearer has been handoverAway from the marker since it was left: the tag's added line and the seat marker send them to the seat. */
  private steppedAway = false
  /** In the driver's seat with a marker left (head within seatReturnRadius of the eye point in use). */
  private seatView = false
  /** The vehicle was switched in the driver's seat: the seat line sends the wearer to the other driver's eye height until they are there. */
  private seatSwitching = false
  /** ...with "See through the bonnet" held: the body is clear, the seat line unchanged. */
  private seeThrough = false
  private lastMarkerView: MarkerView | null = null
  /** Where the figure's plate is now, of figurePlatePose's six places. */
  private figurePlatePlace = 0
  /** Small live side view beside the tag (authored under StateTag as "SideView"). */
  private sideView: SideViewDiagram | null = null
  /** The steering wheel's rim, and the dashboard and the pillars of the seat view. */
  private seatDressing: SeatDressing | null = null
  /** The rings and the plate at the driver's eye point, where to go once a figure is left. */
  private seatMarker: SeatMarker | null = null
  /** The hand doing an action that needs one (a handle held, a button pressed), and whether it was lost doing it. */
  private actionHand: "left" | "right" | null = null
  private handLost = false

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
    this.createEvent("UpdateEvent").bind(() => this.onUpdate())
  }

  private onStart(): void {
    const missing: string[] = []
    if (isNull(this.cameraObject)) missing.push("cameraObject")
    if (isNull(this.vehicleAnchor)) missing.push("vehicleAnchor")
    if (isNull(this.frontFace)) missing.push("frontFace")
    if (!this.standIns) missing.push("standIns")
    if (!this.visuals) missing.push("visuals")
    if (!this.labels) missing.push("labels")
    if (!this.controls) missing.push("controls")
    if (!this.summary) missing.push("summary")
    if (missing.length > 0) {
      print("[OverTheBonnet] Main: inputs not wired: " + missing.join(", "))
      return
    }
    this.controls.onSaveEye.add(() => this.saveEye())
    this.controls.onSwitchVehicle.add(() => this.switchVehicle())
    this.controls.onLeaveHeight.add(() => this.leaveHeight())
    this.controls.onSummary.add(() => this.toggleSummary())
    this.summary.onSwitchVehicle.add(() => this.switchVehicle())
    this.summary.onStartAgain.add(() => this.startAgain())
    this.visuals.setHandleLimiter((i, p) => this.limitHandle(i, p))
    this.labels.setAgeLabel(`age 2\n${formatHeightM(CHILD_AGE_2.value)} m, ${CHILD_AGE_2.source}`)
    const sideViewRoot = findDescendant(this.frontFace, "SideView")
    if (sideViewRoot) {
      this.sideView = new SideViewDiagram(sideViewRoot)
    } else {
      print("[OverTheBonnet] Main: no SideView under the front face")
    }
    const dressing = findDescendant(this.getSceneObject(), "SeatDressing")
    if (dressing) {
      this.seatDressing = new SeatDressing(dressing)
    } else {
      print("[OverTheBonnet] Main: no SeatDressing")
    }
    const marker = findDescendant(this.getSceneObject(), "SeatMarker")
    if (marker) {
      this.seatMarker = new SeatMarker(marker)
    } else {
      print("[OverTheBonnet] Main: no SeatMarker")
    }
    this.ready = true
    print(`Lens Opened: v${LENS_VERSION}`)
    this.placeAnchor()
    this.startAgain()
    print("[OverTheBonnet] ready")
  }

  // ---------------- flow ----------------

  /**
   * Back to the start: the large pickup where the stand-in stands, at its
   * published points, the eye and edge not set by you, the first line in view.
   */
  startAgain(): void {
    this.summary.hide()
    this.labels.setMyHeightLabel(vec3.zero(), "", vec3.zero(), false)
    this.introAlpha = 1
    this.introFading = false
    this.markerBase = null
    this.steppedAway = false
    this.seatSwitching = false
    this.showVehicle(TALL_PICKUP.id)
  }

  /**
   * One pinch, from the row in front, the corner button, the seat view or the summary card: the other stand-in, in the
   * same place. The wearer stays where they are, and a left figure keeps its distance in front of the bonnet edge and its
   * sideways offset (both stand-ins' edges are on the same line; only a dragged edge was somewhere else).
   */
  switchVehicle(): void {
    const next = this.vehicle && this.vehicle.id === TALL_PICKUP.id ? HATCHBACK.id : TALL_PICKUP.id
    if (this.markerBase && this.edgeSetByYou) {
      const ahead = this.evaluateFigure(this.eyeInUse(), this.visuals.getEdgeEnds()).perpDistance
      this.markerBase = this.localToWorld(new vec3(this.worldToLocal(this.markerBase).x, 0, ahead))
    }
    this.seatSwitching = this.seatView || this.seatSwitching
    this.showVehicle(next)
  }

  /** The driver's eye point in use: the one saved, or the vehicle's published one. */
  private eyeInUse(): vec3 {
    return this.eyeSaved || !this.vehicle ? this.savedEye : this.localToWorld(this.publishedEyeLocal(this.vehicle))
  }

  /** SightLine's evaluation with the left figure's top as the point tested. */
  private evaluateFigure(eye: vec3, ends: vec3[]): SightEvaluation {
    const base = this.markerBase ? this.markerBase : vec3.zero()
    const top = base.add(new vec3(0, this.markerHeight, 0))
    return evaluate(toP3(eye), toP3(ends[0]), toP3(ends[1]), toP3(top), LENS.groundY, {
      zoneDepth: LENS.zoneDepth,
      lateralMargin: LENS.lateralMargin,
      maxLineLength: LENS.maxLineLength,
    })
  }

  /** Show one stand-in at its published points (a saved eye or a dragged edge belongs to the one before). */
  private showVehicle(id: string): void {
    const v = vehicleById(id)
    if (!v) {
      return
    }
    this.vehicle = v
    this.eyeSaved = false
    this.eyeSavedAt = -Infinity
    this.edgeSetByYou = false
    this.standIns.show(v.id)
    this.placePublishedPoints(v)
    this.visuals.setVehicleMarkersVisible(true)
    this.labels.setVehicleLabelsVisible(true)
    print(`[OverTheBonnet] vehicle: ${v.label}`)
    this.onUpdate()
    if (this.summary.isOpen()) {
      this.refreshSummary()
    }
  }

  /** Edge handles, the Save my eye button and the corner button at the vehicle's published points. */
  private placePublishedPoints(v: VehicleSpec): void {
    const ends = this.publishedEdgeEnds(v)
    this.visuals.setEdgeEnds(ends[0], ends[1])
    const anchorRot = this.vehicleAnchor.getTransform().getWorldRotation()
    this.controls.placeSaveEye(
      this.localToWorld(
        new vec3(
          v.eyeLateral.value,
          v.driverEyeHeight.value - LENS.saveButtonDrop,
          -v.eyeToEdge.value + LENS.saveButtonAhead,
        ),
      ),
      anchorRot.multiply(quat.angleAxis(Math.PI, vec3.up())),
    )
    this.controls.placeSwitchCorner(
      new vec3(
        -v.edgeWidth.value / 2 + LENS.cornerButtonInset,
        v.bonnetEdgeHeight.value - LENS.cornerButtonDrop,
        1,
      ),
    )
  }

  /** "Leave my height here": a standing figure where you stand, the top of its head at your head height. One at a time: again moves it. */
  leaveHeight(): void {
    if (!this.vehicle) {
      return
    }
    const head = this.headPosition()
    this.markerBase = new vec3(head.x, LENS.groundY, head.z)
    this.steppedAway = false
    this.figurePlatePlace = 0
    this.markerHeight = head.y - LENS.groundY
    print(`[OverTheBonnet] marker left at ${formatHeightM(this.markerHeight)} m`)
    this.onUpdate()
  }

  saveEye(): void {
    if (!this.vehicle) {
      return
    }
    this.savedEye = this.headPosition()
    this.eyeSaved = true
    this.eyeSavedAt = getTime()
    this.controls.setSaveEyeVisible(false)
    print(`[OverTheBonnet] eye saved at ${formatTenthCm(this.savedEye.y - LENS.groundY)} cm`)
    this.onUpdate()
  }

  toggleSummary(): void {
    if (!this.vehicle) {
      return
    }
    if (this.summary.isOpen()) {
      this.summary.hide()
      return
    }
    // In line with the wearer towards the bonnet front, 0.75 to 1.1 m away and a
    // little below eye level, so the card (a control) is inside the narrow view.
    const head = this.headPosition()
    const flat = new vec3(this.frontPoint.x - head.x, 0, this.frontPoint.z - head.z)
    const dir = flat.length > 1 ? flat.normalize() : this.flatForward()
    const d = Math.min(
      LENS.summaryCardMaxDistance,
      Math.max(LENS.summaryCardMinDistance, flat.length - LENS.summaryCardFrontGap),
    )
    const pos = new vec3(head.x + dir.x * d, head.y - LENS.summaryCardDropRatio * d, head.z + dir.z * d)
    this.refreshSummary()
    this.summary.showAt(pos, yawTowards(dir.uniformScale(-1)))
  }

  // ---------------- per frame ----------------

  private onUpdate(): void {
    if (!this.ready) {
      return
    }
    const v = this.vehicle
    if (!v) {
      return
    }
    if (this.startFrames < LENS.startSettleFrames) {
      // At launch the head pose settles over a few frames: keep the stand-in straight ahead until it has.
      this.startFrames++
      this.placeAnchor()
      this.placePublishedPoints(v)
    }
    const head = this.headPosition()
    const eye = this.eyeInUse()
    const ends = this.visuals.getEdgeEnds()
    if (!this.edgeSetByYou) {
      const pub = this.publishedEdgeEnds(v)
      if (ends[0].distance(pub[0]) > 0.5 || ends[1].distance(pub[1]) > 0.5) {
        this.edgeSetByYou = true
        print("[OverTheBonnet] edge set by you")
      }
    }
    this.visuals.setEye(eye)
    this.visuals.fadeEyeNear(head)
    this.visuals.drawEdge(ends[0], ends[1])
    this.layoutFront(ends, head, eye)

    const e = evaluate(toP3(eye), toP3(ends[0]), toP3(ends[1]), toP3(head), LENS.groundY, {
      zoneDepth: LENS.zoneDepth,
      lateralMargin: LENS.lateralMargin,
      maxLineLength: LENS.maxLineLength,
    })
    this.last = e
    const s = straightAhead(toP3(eye), toP3(ends[0]), toP3(ends[1]), LENS.groundY)
    this.updateIntro(head, e.inFront)

    // The eye and edge labels keep centimetres (the published figures), with their source.
    const eyeSrc = this.eyeSaved ? SET_BY_YOU : v.driverEyeHeight.source
    const edgeSrc = this.edgeSetByYou ? SET_BY_YOU : v.bonnetEdgeHeight.source
    this.placeEyeLabel(v, eye, head, e.inFront || e.perpDistance > 0, e.inFront && e.hidden, `driver's eye ${formatTenthCm(s.eyeHeight)} cm\n(${eyeSrc})`)
    this.labels.setEdgeLabel(
      this.edgeLabelPosition(head, eye),
      `bonnet edge ${formatTenthCm(s.edgeHeight)} cm\n(${edgeSrc})`,
      head,
      this.edgeLabelScale(head),
    )

    // While the summary card is open, the floating labels and the tag step back
    // (they draw on top of everything and would land on the card).
    const cardOpen = this.summary.isOpen()
    // Back in the driver's seat with a marker left: the bonnet and body turn solid (they hide the marker
    // for real) and the edge label steps back for the line just above the edge.
    // (after a switch there, only once the head is at the other driver's eye height: the two are closer than the radius)
    const nearEye = head.distance(eye) <= LENS.seatReturnRadius
    const walkedOut = Math.hypot(head.x - eye.x, head.z - eye.z) > LENS.seatReturnRadius
    const levelWithEye = nearEye && Math.abs(head.y - eye.y) <= LENS.seatSwitchLevel
    this.seatSwitching = this.seatSwitching && this.markerBase !== null && !walkedOut && !levelWithEye
    const atSeat = nearEye && !this.seatSwitching
    this.seatView = this.markerBase !== null && atSeat
    // (at the seat the buttons are drawn over the dashboard face and the wheel too, with a figure left or without)
    this.controls.setOverFigure(atSeat || (this.markerBase !== null && !cardOpen))
    this.placeSeatButtons(eye)
    // Press and hold "Hold to see through the bonnet": the body in its clear look, to see the marker where it was left.
    this.seeThrough = this.controls.isSeeThroughHeld() && this.seatView
    this.standIns.setSolidBody(this.seatView && !this.seeThrough)
    // Anywhere in front of the vehicle its bonnet is solid: it hides the driver, their eye and the line behind the
    // edge (by the depth buffer) from a head that is under the sight line. Beside or behind, it is see-through.
    const movedEnds = this.edgeSetByYou ? ends.map((p) => this.worldToLocal(p)) : null
    this.standIns.setSolidBonnet(!this.seatView && e.perpDistance > 0, v, movedEnds)
    // ...and stands on the edge in use when it was dragged, so what the eye sees is what the seat line says.
    this.standIns.setSolidEdge(v, this.seatView ? movedEnds : null)
    // The driver at the eye point in use, facing forward; not while you are there yourself.
    const ahead = this.vehicleAnchor.getTransform().getWorldRotation().multiplyVec3(vec3.forward())
    const nearSeat = this.seatView || head.distance(eye) <= LENS.driverHideDistance
    this.visuals.setDriver(eye, ahead, !nearSeat)
    this.standIns.setTrim(!nearSeat)
    if (this.seatView || this.seatSwitching) {
      // The edge label steps back for the seat line; the eye label too (the eye is where the wearer is).
      this.labels.setEdgeLabelVisible(false)
      this.labels.setEyeLabelVisible(false)
    } else {
      // Close in front these two are up above the view and add nothing: they step back (the stalk with them), unless a
      // point is being set by hand or has just been.
      const setting = this.visuals.isHandleHeld() || getTime() - this.eyeSavedAt < LENS.quietAfterSave
      const quiet = e.inFront && e.perpDistance < LENS.quietDistance && !setting
      this.labels.setVehicleLabelsVisible(!cardOpen && !quiet)
      if (quiet) {
        this.visuals.setEyeStalk(eye, eye, false)
      }
    }
    this.labels.setAgeLabelVisible(!cardOpen)
    const show = e.inFront
    this.visuals.setOverlaysVisible(show, show || this.seeThrough)
    this.labels.setTagVisible(show && !cardOpen)
    // Summary sits under the tag: there when the tag is (and while its card is open, to close it again).
    this.controls.setSummaryVisible(show || cardOpen)
    // The corner "Switch vehicle" is for walking up to the front: in front of the edge, outside the zone
    // (inside it, it would sit at the edge of the view; the summary card has the same button).
    const cornerOn = !show && e.perpDistance > 0
    this.controls.setSwitchCornerVisible(cornerOn)
    if (cornerOn) {
      this.placeCornerButton(v, head)
    }
    if (show) {
      const srcs = this.lineSources(v)
      // Gap round the head: up to lineGapMax cm each side when the line passes within lineGapBand cm of the head.
      const miss = Math.abs(e.lineHeightAtHead - e.headHeight)
      // Always split at the head (lineGapMin): the piece in front of the wearer then sorts
      // behind the tag text instead of drawing over it.
      const gap = Math.max(LENS.lineGapMin, LENS.lineGapMax * Math.max(0, Math.min(1, 1 - miss / LENS.lineGapBand)))
      // Past an end of the edge the Lens has no answer: no line to the head, no mark, and the tag says so.
      const noAnswer = e.state === "NO_ANSWER"
      if (noAnswer) {
        this.visuals.hideSightLine()
      } else {
        // ...and thinner the nearer the line passes, so that, seen end on at the flip, it stays between the driver's eyes.
        const thin = Math.max(0, Math.min(1, miss / LENS.lineThinBand))
        const thickness = LENS.lineThinnest + (LENS.lineThickness - LENS.lineThinnest) * thin
        this.visuals.setSightLine(toVec3(e.lineStart), toVec3(e.lineEnd), head, gap, toVec3(e.edgePoint), thickness)
      }
      this.visuals.setHiddenStrip(e.stripCorners.map((c) => toVec3(c)))
      // Metre marks on the strip; their labels stand a little to the wearer's right, clear of the line.
      const labelAlong = Math.max(0, Math.min(e.edgeLength, e.lateral + LENS.stripLabelSide))
      this.visuals.setStripMarks(toVec3(e.stripCorners[0]), toVec3(e.stripCorners[1]), toVec3(e.forward), labelAlong, head)
      const rayDir = new vec3(head.x - eye.x, 0, head.z - eye.z)
      // Hidden at any distance (the edge at or above the eye): no landing point to mark.
      // ...and while a figure is left, with its own answer, this one (the wearer's) is not laid on the floor beside it.
      const markVisible = !noAnswer && isFinite(e.myHeightDistance) && this.markerBase === null
      const mark = toVec3(e.myHeightPoint)
      this.visuals.setMyHeightMark(mark, rayDir, markVisible)
      const markRange = this.eyeRange(v, s.edgeHeight, s.eyeToEdge, e.headHeight)
      const markText =
        e.headHeight >= s.edgeHeight
          ? `your height now: never fully hidden\n(taller than the bonnet edge)`
          : !isFinite(e.myHeightDistance)
            ? `your height now: hidden at any distance\n(the bonnet edge is above the eye)`
            : `your height now first shows here:\n${formatDistanceM(e.myHeightDistance)} m from the bonnet edge, ${srcs}` +
            (markRange ? `\n(${this.rangeNote(v, markRange)})` : "")
      this.labels.setMyHeightLabel(mark.add(new vec3(0, 9, 0)), markText, head, markVisible && !cardOpen)
      this.placeRuler()
      const numbers = noAnswer
        ? `past the bonnet's end:\nthe sides are not modelled`
        : `your head ${formatHeightM(e.headHeight)} m\nhidden below ${formatHeightM(e.lineHeightAtHead)} m here\n${srcs}`
      this.labels.setTagState(e.state, numbers)
      if (this.sideView) {
        // Under it, the answer the wearer came for: how far out a standing two-year-old is hidden, as on the summary card.
        const child = this.childAnswer(v, eye, ends)
        const color = e.hidden ? HIDDEN_COLOR : SEEN_COLOR
        this.sideView.draw(e, LENS.groundY, CHILD_AGE_2.value, color, child.headline, child.note, this.sideShape(v))
      }
    } else {
      this.labels.setMyHeightLabel(vec3.zero(), "", head, false)
    }

    this.controls.setLeaveHeightVisible(show && !cardOpen)
    this.controls.setSwitchRowVisible(show && !cardOpen)
    this.labels.setTagYou(this.markerBase !== null)
    this.updateHandover(head, eye, e.perpDistance > 0, cardOpen, e.inFront && e.state === "HIDDEN")
    this.updateMarker(head, eye, ends)
    this.updateSeatStrip(v, head, eye, ends)
    this.updateSeatDressing(atSeat, eye, ahead, ends)

    // Save my eye: appears when you sit in the seat (placed once, then it stays put): half size, low and to
    // the right of the bearing to the marker, off the marker, the bonnet edge and the seat line.
    // (After a save it comes back once the head has moved resaveDistance from the saved eye, to save it again.)
    const wantSave =
      this.inDriverSeat(head, v) && !this.seatSwitching && (!this.eyeSaved || head.distance(this.savedEye) > LENS.resaveDistance)
    if (wantSave && !this.controls.isSaveEyeVisible() && !this.seatView) {
      const at = this.seatButtonPose(head, LENS.saveButtonDrop)
      this.controls.placeSaveEye(at.pos, at.rot, LENS.saveButtonSeatScale)
    }
    this.controls.setSaveEyeVisible(wantSave)
    this.updateHandHint(head)
    if (this.summary.isOpen()) {
      this.refreshSummary()
    }
  }

  /** Where a seat button goes, seen from `from`: ahead along the bearing to the marker (or straight ahead), to its right, `drop` below. */
  private seatButtonPose(from: vec3, drop: number): {pos: vec3; rot: quat} {
    const toMarker = this.markerBase ? new vec3(this.markerBase.x - from.x, 0, this.markerBase.z - from.z) : null
    const f = toMarker && toMarker.length > 1 ? toMarker.normalize() : this.flatForward()
    const right = f.cross(vec3.up())
    return {
      pos: from
        .add(f.uniformScale(LENS.saveButtonAhead))
        .add(right.uniformScale(LENS.saveButtonSeatSide))
        .add(new vec3(0, -drop, 0)),
      rot: yawTowards(f.uniformScale(-1)),
    }
  }

  /**
   * The seat view's buttons: "See through the bonnet" (there only then),
   * "Save my eye" under it and "Switch vehicle" under that, all placed from the eye point in use, so they keep
   * their places and the gaps between them however the seat was reached. After a switch there "Switch vehicle" stays
   * where it was pinched until the wearer is at the other driver's eye height.
   */
  private placeSeatButtons(eye: vec3): void {
    if (this.seatView) {
      const see = this.seatButtonPose(eye, LENS.seeThroughDrop)
      this.controls.placeSeeThrough(see.pos, see.rot, LENS.saveButtonSeatScale)
      const save = this.seatButtonPose(eye, LENS.saveButtonDrop)
      this.controls.placeSaveEye(save.pos, save.rot, LENS.saveButtonSeatScale)
      const other = this.seatButtonPose(eye, LENS.switchSeatDrop)
      this.controls.placeSwitchSeat(other.pos, other.rot, LENS.saveButtonSeatScale)
    }
    this.controls.setSeeThroughVisible(this.seatView)
    this.controls.setSwitchSeatVisible(this.seatView || this.seatSwitching)
  }

  /**
   * From the child to the driver: before any figure is left, while the tag reads HIDDEN in front (`hiddenInFront`), the
   * tag's added line says to leave one; once a figure is left it says so until the wearer has stepped away
   * from it; then it sends them to the driver's seat, where the seat marker shows (from in front, beside or behind).
   * Both go off in the seat view; with no figure left there is no marker.
   */
  private updateHandover(head: vec3, eye: vec3, inFrontOfEdge: boolean, cardOpen: boolean, hiddenInFront: boolean): void {
    const base = this.markerBase
    if (base && Math.hypot(head.x - base.x, head.z - base.z) >= LENS.handoverAway) {
      this.steppedAway = true
    }
    const on = base !== null && !this.seatView
    const start = base === null && hiddenInFront ? LENS.tagStartText : ""
    this.labels.setTagNext(!on ? start : this.steppedAway ? LENS.toSeatText : LENS.leftHereText)
    if (!this.seatMarker) {
      return
    }
    if (on && this.steppedAway) {
      const edge = inFrontOfEdge ? this.frontPoint : null
      // After a switch in the seat the wearer is over or under the eye point: the ring stands ahead of it, at its height.
      const ahead = this.vehicleAnchor.getTransform().getWorldRotation().multiplyVec3(vec3.forward())
      const hoopAt = this.seatSwitching ? eye.add(ahead.uniformScale(LENS.seatSwitchRingAhead)) : eye
      const labelOn = !cardOpen && !this.seatSwitching
      this.seatMarker.show(eye, head, edge, this.standIns.isSolidBonnet(), labelOn, hoopAt)
    } else {
      this.seatMarker.hide()
    }
  }

  /**
   * The seat's dressing: there while the head is at the eye point in use (with a figure left or without); the wheel
   * always, so that it is in front of the driver seen from outside too. Each part in its one place.
   */
  private updateSeatDressing(atSeat: boolean, eye: vec3, ahead: vec3, ends: vec3[]): void {
    if (!this.seatDressing) {
      return
    }
    this.seatDressing.show(atSeat)
    this.seatDressing.setWheel(!this.seatSwitching)
    this.seatDressing.place(eye, ahead, ends)
  }

  /**
   * Lost hand: if the hand doing an action that needs one (holding a handle,
   * pressing a button) stops being tracked by SIK, a short line asks to raise
   * it, until a hand is tracked again; then the action can be tried again. The
   * handle stays where it was last validly held (OverlayVisuals). Mouse and test
   * controllers are not hands, so the preview never shows it by itself.
   */
  private updateHandHint(head: vec3): void {
    const acting = this.visuals.handleHand() || this.buttonHand()
    if (acting) {
      this.actionHand = acting
      if (!handTracked(acting)) {
        this.handLost = true
      }
    } else if (this.actionHand) {
      // The action ended: lost if its hand is no longer tracked, else a normal release.
      if (!handTracked(this.actionHand)) {
        this.handLost = true
      }
      this.actionHand = null
    }
    if (this.handLost && (handTracked("left") || handTracked("right"))) {
      this.handLost = false
    }
    const pos = head
      .add(this.flatForward().uniformScale(LENS.handHintDistance))
      .add(new vec3(0, -LENS.handHintDrop, 0))
    this.labels.setHint(pos, head, this.handLost ? LENS.handHintText : "")
  }

  /** The hand (if any) pressing one of the buttons now. */
  private buttonHand(): "left" | "right" | null {
    const objs = [
      this.controls.saveEyeButton,
      this.controls.seeThroughButton,
      this.controls.leaveHeightButton,
      this.controls.switchRowButton,
      this.controls.switchSeatButton,
      this.controls.summaryButton,
      this.controls.switchCornerButton,
      this.summary.switchVehicleButton,
      this.summary.startAgainButton,
    ]
    for (const o of objs) {
      if (isNull(o) || !o.isEnabledInHierarchy) {
        continue
      }
      const h = actingHand(o.getComponent(Interactable.getTypeName()) as Interactable)
      if (h) {
        return h
      }
    }
    return null
  }

  /** Is the lost-hand hint showing (read by the LEAF scenarios). */
  isHandLost(): boolean {
    return this.handLost
  }

  /** Is a hand pressing one of the buttons now (read by the LEAF scenarios). */
  isButtonPressedByHand(): boolean {
    return this.buttonHand() !== null
  }

  /**
   * The corner "Switch vehicle": its size factor grows with distance beyond
   * cornerButtonScaleDistance, so it stays at least 2 degrees tall where it is
   * first needed (6 m away at the start); it grows from its top-left corner, so
   * it stays inside the bonnet front, under the edge.
   */
  private placeCornerButton(v: VehicleSpec, head: vec3): void {
    const at = (k: number) =>
      new vec3(
        -v.edgeWidth.value / 2 + LENS.cornerButtonInset + CORNER_HALF_WIDTH * (k - 1),
        v.bonnetEdgeHeight.value - LENS.cornerButtonDrop - CORNER_HALF_HEIGHT * (k - 1),
        1,
      )
    const k = Math.max(1, head.distance(this.localToWorld(at(1))) / LENS.cornerButtonScaleDistance)
    this.controls.placeSwitchCorner(at(k), k)
  }

  private refreshSummary(): void {
    const v = this.vehicle
    if (!v) {
      return
    }
    const eye = this.eyeInUse()
    const ends = this.visuals.getEdgeEnds()
    const heights = SUMMARY_ROWS.map((r) => r.height)
    const values = summarize(toP3(eye), toP3(ends[0]), toP3(ends[1]), LENS.groundY, heights)
    const s = straightAhead(toP3(eye), toP3(ends[0]), toP3(ends[1]), LENS.groundY)
    const srcs = this.lineSources(v)
    const edgeSrc = this.edgeSetByYou ? SET_BY_YOU : v.bonnetEdgeHeight.source
    let headline = ""
    const rows: string[] = []
    for (let i = 0; i < SUMMARY_ROWS.length; i++) {
      const r = SUMMARY_ROWS[i]
      const what = r.label ? r.label : `something ${formatHeightM(r.height)} m tall`
      // The first row (the two-year-old) is the card's large one, on two lines.
      const first = i === 0
      const label = r.heightSource
        ? `${what}${first ? "\n" : " "}(${formatHeightM(r.height)} m, ${r.heightSource})`
        : what
      const value = values[i]
      const add = (row: string): void => {
        if (first) {
          headline = row
        } else {
          rows.push(row)
        }
      }
      if (value === null) {
        add(`${label}: never fully hidden`)
        rows.push(`    (taller than the ${formatHeightM(s.edgeHeight)} m bonnet edge, ${edgeSrc})`)
      } else if (!isFinite(value)) {
        add(`${label}: hidden at any distance`)
        rows.push(`    (the bonnet edge is above the eye)`)
      } else {
        add(`${label}: ${formatDistanceM(value)} m`)
        const range = r.showRange ? this.eyeRange(v, s.edgeHeight, s.eyeToEdge, r.height) : null
        if (range) {
          rows.push(`    (${this.rangeNote(v, range)})`)
        }
      }
    }
    rows.push(`Worked out live from the points: ${srcs}`)
    rows.push("Geometry only: it does not replace looking.")
    this.lastSummaryRows = headline.split("\n").concat(rows)
    this.summary.setContent(`${v.label}: hidden in front of the bonnet edge`, rows, headline)
  }

  /** The stand-in's proportions seen from the side (the shape StandInBuilder gives it), for the side view's outline. */
  private sideShape(v: VehicleSpec): SideShape {
    const s = v.shape
    return {
      roof: v.bodyHeight.value,
      screenBase: v.eyeToEdge.value * s.windscreenBaseOfEyeToEdge,
      screenRun: (v.bodyHeight.value - v.bonnetEdgeHeight.value) * s.windscreenRunOfCabHeight,
      wheelX: (v.bodyLength.value - v.wheelbase.value) * s.frontOverhangShare,
      wheelRadius: v.bodyHeight.value * s.wheelRadiusOfHeight,
    }
  }

  /**
   * The lines under the side view: how far out a standing two-year-old is hidden, worked out as the summary card does
   * (straight ahead, from the points in use), its range across the published eye heights, and, with a point set by
   * you, the sources as the card writes them. On two lines each, so they are large; on one while a figure is left.
   */
  private childAnswer(v: VehicleSpec, eye: vec3, ends: vec3[]): {headline: string; note: string} {
    const height = CHILD_AGE_2.value
    const value = summarize(toP3(eye), toP3(ends[0]), toP3(ends[1]), LENS.groundY, [height])[0]
    const s = straightAhead(toP3(eye), toP3(ends[0]), toP3(ends[1]), LENS.groundY)
    const br = this.markerBase ? " " : "\n"
    let headline = `a two-year-old is never${br}fully hidden here`
    const notes: string[] = []
    if (value !== null && !isFinite(value)) {
      headline = `a two-year-old is hidden${br}at any distance`
      notes.push("(the bonnet edge is above the eye)")
    } else if (value !== null) {
      headline = `a two-year-old is hidden${br}out to ${formatDistanceM(value)} m`
      const range = this.eyeRange(v, s.edgeHeight, s.eyeToEdge, height)
      if (range) {
        notes.push(`(${this.rangeNote(v, range)})`.replace(" eye heights", br + "eye heights"))
      }
    }
    if (this.eyeSaved || this.edgeSetByYou) {
      notes.push(this.lineSources(v))
    }
    return {headline: headline, note: notes.join("\n")}
  }

  // ---------------- placement helpers ----------------

  private headPosition(): vec3 {
    return this.cameraObject.getTransform().getWorldPosition()
  }

  private flatForward(): vec3 {
    const f = this.cameraObject.getTransform().getWorldRotation().multiplyVec3(new vec3(0, 0, -1))
    const flat = new vec3(f.x, 0, f.z)
    return flat.length > 1e-3 ? flat.normalize() : new vec3(0, 0, -1)
  }

  /**
   * First line: about 1 m ahead and a little below eye level, following the
   * head lazily so it stays in view. It fades out the first time the wearer is
   * within the zone in front of the bonnet, and stays off until Start again.
   */
  private updateIntro(head: vec3, inFront: boolean): void {
    if (this.introAlpha <= 0) {
      return
    }
    if (inFront) {
      this.introFading = true
    }
    if (this.introFading) {
      this.introAlpha = Math.max(0, this.introAlpha - getDeltaTime() / LENS.introFadeSeconds)
    }
    const f = this.flatForward()
    const target = head.add(f.uniformScale(LENS.introDistance)).add(new vec3(0, -LENS.introDrop, 0))
    const settling = this.startFrames < LENS.startSettleFrames || this.introPos.distance(target) > 3 * LENS.introDistance
    this.introPos = settling ? target : vec3.lerp(this.introPos, target, LENS.introFollow)
    this.labels.setIntro(this.introPos, head, this.introAlpha)
  }

  /**
   * Lays out the front-face group in line with the wearer. Seen from the head,
   * the whole sight line lies in one vertical line on the front face (where the
   * eye-to-head vertical plane crosses it). The tag column starts just right of
   * that line, with the Summary button under it and the ruler just right of it;
   * the side view (a child of the tag) ends just left of it. So the line never
   * crosses the tag's text, and it moves with the wearer. The tag's size follows
   * the distance so the group fits the view; the ruler's heights stay true.
   */
  private layoutFront(ends: vec3[], head: vec3, eye: vec3): void {
    const a = this.worldToLocal(ends[0])
    const b = this.worldToLocal(ends[1])
    const h = this.worldToLocal(head)
    const lo = Math.min(a.x, b.x) + LENS.frontEndMargin
    const hi = Math.max(a.x, b.x) - LENS.frontEndMargin
    const x = lo <= hi ? Math.max(lo, Math.min(hi, h.x)) : (a.x + b.x) / 2
    const t = Math.abs(b.x - a.x) > 1e-3 ? (x - a.x) / (b.x - a.x) : 0.5
    const edgeH = a.y + (b.y - a.y) * t
    const edgeZ = a.z + (b.z - a.z) * t
    this.frontPoint = this.localToWorld(new vec3(x, edgeH, edgeZ))
    this.frontEdgeHeight = edgeH
    const k = Math.min(
      LENS.tagMaxScale,
      Math.max(LENS.tagMinScale, head.distance(this.frontPoint) / LENS.tagReadDistance),
    )
    this.frontScale = k
    // The group stands on the bonnet front and turns to face the wearer (yaw
    // only, at most frontMaxYaw), so its spacing holds when seen from the side.
    const ft = this.frontFace.getTransform()
    ft.setLocalPosition(new vec3(x, 0, edgeZ + 1))
    const yawMax = (LENS.frontMaxYawDegrees * Math.PI) / 180
    const yaw = Math.max(-yawMax, Math.min(yawMax, Math.atan2(h.x - x, Math.max(1, h.z - edgeZ))))
    ft.setLocalRotation(quat.angleAxis(yaw, vec3.up()))
    // Where the eye-to-head vertical plane crosses the face (face-local z = 0).
    const toFace = ft.getInvertedWorldTransform()
    const el = toFace.multiplyPoint(eye)
    const hl = toFace.multiplyPoint(head)
    let lineX = hl.x
    if (hl.z - el.z > 1 && el.z < 0 && hl.z > 0) {
      lineX = el.x + ((hl.x - el.x) * -el.z) / (hl.z - el.z)
    }
    this.eyeX = lineX
    lineX = Math.max(-LENS.lineCrossLimit, Math.min(LENS.lineCrossLimit, lineX))
    this.lineX = lineX
    this.faceEdgeMaxX = Math.max(toFace.multiplyPoint(ends[0]).x, toFace.multiplyPoint(ends[1]).x)
    const tagLeft = lineX + LENS.tagLineGap * k
    const tagX = tagLeft + LENS.tagHalfWidth * k
    const tagTop = edgeH - LENS.tagTopGap
    this.labels.placeTag(new vec3(tagX, tagTop - (k * LENS.tagHeight) / 2, 0), k)
    // Button row under the tag, as wide as its column: "Leave my height here" (nearest the line), then "Summary"; and
    // left of the line, under the side view, "Switch vehicle".
    const underSideView = (this.sideView ? this.sideView.height() : 0) + ROW_UNDER_SIDE_VIEW
    const rowTop = tagTop - k * Math.max(LENS.tagHeight + LENS.summaryButtonGap, underSideView)
    const rowY = rowTop - (k * LENS.summaryButtonHeight) / 2
    this.controls.placeButtonRow(
      new vec3(tagLeft + (k * LENS.leaveButtonWidth) / 2, rowY, 0.5),
      new vec3(tagLeft + k * (LENS.leaveButtonWidth + LENS.buttonRowGap + LENS.summaryButtonWidth / 2), rowY, 0.5),
      k,
      new vec3(lineX - k * (LENS.tagLineGap + LENS.leaveButtonWidth / 2), rowY, 0.5),
    )
    this.rulerX = tagX + (LENS.tagHalfWidth + LENS.tagRulerGap) * k
    this.tagTopY = tagTop
    this.rowBottomY = rowTop - k * LENS.summaryButtonHeight
  }

  /**
   * Where a held edge handle may go (LensDefaults handle limits), in the
   * stand-in's frame: between handleMinHeight above the ground and
   * handleBelowEye under the eye in use, in front of that eye, within
   * handleMaxAhead / handleMaxBehind of the published front, and never closer than handleMinSeparation to the other
   * handle (index 0 is the left end, 1 the right). Returns the nearest allowed point.
   */
  private limitHandle(i: number, p: vec3): vec3 {
    const v = this.vehicle
    if (!v) {
      return p
    }
    const eye = this.worldToLocal(this.eyeInUse())
    const other = this.worldToLocal(this.visuals.getEdgeEnds()[1 - i])
    const l = this.worldToLocal(p)
    const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(Math.max(lo, hi), x))
    const y = clamp(l.y, LENS.handleMinHeight, eye.y - LENS.handleBelowEye)
    const z = clamp(l.z, Math.max(eye.z + LENS.handleMinAheadOfEye, -LENS.handleMaxBehind), LENS.handleMaxAhead)
    let x = clamp(l.x, -LENS.handleMaxLateral, LENS.handleMaxLateral)
    x = i === 0 ? Math.min(x, other.x - LENS.handleMinSeparation) : Math.max(x, other.x + LENS.handleMinSeparation)
    return this.localToWorld(new vec3(x, y, z))
  }

  /** Stand-in placed straight ahead of the wearer (bonnet edge startFrontDistance away), its front facing them, on the ground. */
  private placeAnchor(): void {
    const head = this.headPosition()
    const f = this.flatForward()
    const t = this.vehicleAnchor.getTransform()
    t.setWorldPosition(
      new vec3(head.x + f.x * LENS.startFrontDistance, LENS.groundY, head.z + f.z * LENS.startFrontDistance),
    )
    t.setWorldRotation(yawTowards(f.uniformScale(-1)))
  }

  private localToWorld(p: vec3): vec3 {
    const t = this.vehicleAnchor.getTransform()
    return t.getWorldPosition().add(t.getWorldRotation().multiplyVec3(p))
  }

  private worldToLocal(p: vec3): vec3 {
    const t = this.vehicleAnchor.getTransform()
    return t.getWorldRotation().invert().multiplyVec3(p.sub(t.getWorldPosition()))
  }

  private publishedEyeLocal(v: VehicleSpec): vec3 {
    return new vec3(v.eyeLateral.value, v.driverEyeHeight.value, -v.eyeToEdge.value)
  }

  private publishedEdgeEnds(v: VehicleSpec): vec3[] {
    const half = v.edgeWidth.value / 2
    const h = v.bonnetEdgeHeight.value
    return [this.localToWorld(new vec3(-half, h, 0)), this.localToWorld(new vec3(half, h, 0))]
  }

  private inDriverSeat(head: vec3, v: VehicleSpec): boolean {
    const eye = this.localToWorld(this.publishedEyeLocal(v))
    const dx = head.x - eye.x
    const dz = head.z - eye.z
    return Math.sqrt(dx * dx + dz * dz) <= LENS.seatRadius && Math.abs(head.y - eye.y) <= LENS.seatHeightBand
  }

  /**
   * Eye label. In the seat it floats ahead of the head (the dot is at the head).
   * From in front it sits above the dot, raised on a thin stalk when needed so
   * that, seen from the head, it clears the bonnet-edge label instead of
   * landing on the tag; and, while the bonnet hides the eye (`hidden`), clear
   * above the cab, so nothing stands where the driver would be seen.
   */
  private placeEyeLabel(v: VehicleSpec, eye: vec3, head: vec3, inFront: boolean, hidden: boolean, text: string): void {
    if (head.distance(eye) < LENS.eyeLabelNearDistance) {
      const pos = head
        .add(this.flatForward().uniformScale(LENS.eyeLabelSeatAhead))
        .add(new vec3(0, LENS.eyeLabelSeatRise, 0))
      this.labels.setEyeLabel(pos, text, head)
      this.visuals.setEyeStalk(eye, eye, false)
      return
    }
    let lift = LENS.eyeLabelLift
    const flatEdge = Math.hypot(this.frontPoint.x - head.x, this.frontPoint.z - head.z)
    const flatEye = Math.hypot(eye.x - head.x, eye.z - head.z)
    if (inFront && flatEdge > 1 && flatEye > flatEdge) {
      const edgeLabelScale = this.edgeLabelScale(head)
      const edgeLabelTop = this.frontPoint.y + (LENS.edgeLabelRise + 2 * LENS.edgeLabelHalfHeight) * edgeLabelScale
      const eyeLabelScale = Math.min(LENS.labelMaxScale, Math.max(1, flatEye / LENS.labelReadDistance))
      // Both labels stand on plates, labelBackgroundMargin larger than their texts.
      const edgePlateTop = edgeLabelTop + LENS.labelBackgroundMargin * edgeLabelScale
      const clearY = head.y + ((edgePlateTop + LENS.eyeLabelClearance - head.y) * flatEye) / flatEdge
      lift = Math.max(lift, clearY + (LENS.eyeLabelHalfHeight + LENS.labelBackgroundMargin) * eyeLabelScale - eye.y)
    }
    if (hidden) {
      const scale = Math.min(LENS.labelMaxScale, Math.max(1, flatEye / LENS.labelReadDistance))
      const roof = LENS.groundY + v.bodyHeight.value + LENS.eyeLabelClearance
      lift = Math.max(lift, roof + (LENS.eyeLabelHalfHeight + LENS.labelBackgroundMargin) * scale - eye.y)
    }
    // Left of the eye point as seen from the head: the sight line, seen from the head, runs straight up or
    // down through it, so the label never crosses it. The stalk rises from the top of the driver's head (off the eyes)
    // to the label's bottom (inside the sight line's own path as seen, so it crosses nothing either). Its plate ends
    // clear of the driver's head too.
    const ke = Math.min(LENS.labelMaxScale, Math.max(1, head.distance(eye) / LENS.labelReadDistance))
    const right = this.rightAsSeen(head, eye)
    const driverHalf = this.visuals.figureHeadSize(LENS.driverHeight) / 2
    // (and, while it shows, of the seat marker's ring round the eye point).
    const around = this.seatMarker && this.seatMarker.isShown() ? LENS.seatMarkerHoop / 2 : driverHalf
    const gap = Math.max(LENS.labelLineGap * ke, around + 2 * LENS.labelBackgroundMargin * ke)
    const pos = eye.add(new vec3(0, lift, 0)).sub(right.uniformScale(LENS.eyeLabelHalfWidth * ke + gap))
    this.labels.setEyeLabel(pos, text, head)
    const stalkTop = lift - LENS.eyeLabelHalfHeight * ke
    const crown = head.distance(eye) > LENS.driverHideDistance ? driverHalf : 0
    const ahead = this.vehicleAnchor.getTransform().getWorldRotation().multiplyVec3(vec3.forward())
    const foot = eye.add(new vec3(0, crown, 0)).sub(ahead.uniformScale(crown))
    const raised = lift > LENS.eyeLabelLift + 3 && stalkTop > crown
    this.visuals.setEyeStalk(foot, eye.add(new vec3(0, stalkTop, 0)), raised)
  }

  /** The edge label's size factor: the tag's size law (same apparent size as the tag's numbers), larger cap. */
  private edgeLabelScale(head: vec3): number {
    return Math.min(LENS.labelMaxScale, Math.max(LENS.tagMinScale, head.distance(this.frontPoint) / LENS.tagReadDistance))
  }

  /**
   * Edge label: on the front face just above the edge, ending labelLineGap left
   * of where the sight line crosses the face as the wearer sees it (the side
   * view below it ends the same way), so the line never crosses it; and left of the seat marker's ring while that shows.
   */
  private edgeLabelPosition(head: vec3, eye: vec3): vec3 {
    const kl = this.edgeLabelScale(head)
    let rightEnd = Math.min(this.lineX - LENS.labelLineGap * kl, this.faceEdgeMaxX - LENS.edgeLabelEndClear * kl)
    if (this.seatMarker && this.seatMarker.isShown()) {
      const share = head.distance(this.frontPoint) / Math.max(1, head.distance(eye))
      const ring = (LENS.seatMarkerHoop / 2) * share + 2 * LENS.labelBackgroundMargin * kl
      rightEnd = Math.min(rightEnd, this.eyeX - ring)
    }
    const x = rightEnd - LENS.edgeLabelHalfWidth * kl
    const y = this.frontEdgeHeight + (LENS.edgeLabelRise + LENS.edgeLabelHalfHeight) * kl
    return this.frontFaceToWorld(new vec3(x, y, 0))
  }

  /**
   * The figure, its own plate beside it (its height and its answer from the
   * driver's seat) and, from that seat, the line saying what the seat sees of
   * it: all worked out by SightLine.evaluate with the figure's top as the point
   * tested, from the eye point in use (saved or published) and the edge in use,
   * the same rule as the tag.
   */
  private updateMarker(head: vec3, eye: vec3, ends: vec3[]): void {
    const base = this.markerBase
    if (!base) {
      this.visuals.setMarker(vec3.zero(), 0, false)
      this.labels.setFigurePlate(vec3.zero(), head, 1, false, "", "NO_ANSWER", "")
      this.labels.setSeatLine(vec3.zero(), "", head, false)
      this.labels.setSeeThroughHint(vec3.zero(), head, false)
      this.lastMarkerView = null
      return
    }
    const top = base.add(new vec3(0, this.markerHeight, 0))
    const h = formatHeightM(this.markerHeight)
    const m = this.evaluateFigure(eye, ends)
    const mv = markerView(m)
    this.lastMarkerView = mv
    const visibleTop = mv.visibleTop === null ? 0 : mv.visibleTop // null: no answer (the plate and the seat line say so)
    const allShows = visibleTop >= this.markerHeight - 0.5
    // It faces the vehicle, in its answer's colour. While you stand at it (your eyes inside its head) neither it
    // nor its plate is drawn.
    const away = Math.hypot(head.x - base.x, head.z - base.z) > LENS.markerLabelHideRadius
    const facing = this.vehicleAnchor.getTransform().getWorldRotation().multiplyVec3(new vec3(0, 0, -1))
    this.visuals.setMarker(base, this.markerHeight, true, facing, !away, stateColor(mv.state))
    // Its plate is off in the driver's seat (plates draw over the bonnet, and the figure must be hidden by the solid
    // bonnet alone; the seat line has the answer there), and behind the summary card like the other labels.
    if (away && !this.seatView && !this.summary.isOpen()) {
      const at = this.figurePlatePose(head, eye, top, mv.state)
      const shows = allShows ? "all of it" : `top ${Math.round(visibleTop)} cm`
      this.labels.setFigurePlate(at.pos, head, at.scale, true, `${h} m`, mv.state, shows)
    } else {
      this.labels.setFigurePlate(vec3.zero(), head, 1, false, "", "NO_ANSWER", "")
    }
    if (this.seatSwitching) {
      // Switched in the seat: the other driver's eyes are higher or lower than the wearer's, by this much.
      const way = eye.y < head.y ? LENS.seatSwitchLowerText : LENS.seatSwitchHigherText
      const togo = `${way}\n${Math.round(Math.abs(eye.y - head.y))} cm to go.`
      this.labels.setSeatLine(this.besideMarker(head, toVec3(m.edgePoint), top, -1, LENS.seatLineHalfHeight), togo, head, true)
      this.labels.setSeeThroughHint(vec3.zero(), head, false)
      return
    }
    if (!this.seatView) {
      this.labels.setSeatLine(vec3.zero(), "", head, false)
      this.labels.setSeeThroughHint(vec3.zero(), head, false)
      return
    }
    const first = mv.hidden
      ? `Your ${h} m figure is hidden\nbehind the bonnet.`
      : allShows
        ? `You can see all of\nyour ${h} m figure.`
        : `You can see the top ${Math.round(visibleTop)} cm\nof your ${h} m figure.`
    // Past an end (or not in front of a dragged edge) the calculation says nothing about the body's sides.
    const text = m.beyondEnds
      ? `Your ${h} m figure is past\nthe bonnet's end: the sides\nare not modelled.`
      : m.perpDistance <= 0
        ? `Your ${h} m figure is not\nin front of the bonnet edge.`
        : `${first}\nIt stands ${formatDistanceM(mv.beyondEdge)} m beyond the edge.`
    const edgePoint = toVec3(m.edgePoint)
    this.labels.setSeatLine(this.besideMarker(head, edgePoint, top, -1, LENS.seatLineHalfHeight), text, head, true)
    this.labels.setSeeThroughHint(
      this.besideMarker(head, edgePoint, top, 1, LENS.seeThroughHintHalfHeight),
      head,
      this.seeThrough,
    )
  }

  /**
   * The hidden ground, seen from the driver's seat: only while "Hold to see through the bonnet" is held. The strip and
   * its metre marks as in front, by the same evaluation, out to where a standing two-year-old first shows (the ground
   * of the evaluation raised to that height); where a two-year-old is never fully hidden, the ground's own strip. A line
   * across its end with the distance on it, and what the tint means over "Not what the driver sees".
   */
  private updateSeatStrip(v: VehicleSpec, head: vec3, eye: vec3, ends: vec3[]): void {
    if (!this.seeThrough) {
      this.visuals.setStripEnd(eye, eye, "", 0, head)
      this.labels.setStripCaption(vec3.zero(), "", head, false)
      return
    }
    const child = CHILD_AGE_2.value
    const [childOut, groundOut] = summarize(toP3(eye), toP3(ends[0]), toP3(ends[1]), LENS.groundY, [child, 0])
    const ground = childOut === null
    const out = (ground ? groundOut : childOut) as number
    const e = evaluate(toP3(eye), toP3(ends[0]), toP3(ends[1]), toP3(head), LENS.groundY + (ground ? 0 : child), {
      zoneDepth: LENS.zoneDepth,
      lateralMargin: LENS.lateralMargin,
      maxLineLength: LENS.maxLineLength,
    })
    const corners = e.stripCorners.map((c) => new vec3(c.x, LENS.groundY, c.z))
    this.visuals.setHiddenStrip(corners)
    // The labels stand left of the middle as the driver sees it, or right while the figure stands there.
    const figure = this.evaluateFigure(eye, ends)
    const inTheWay = figure.lateral > e.lateral + LENS.seatStripLabelSide - LENS.seatStripLabelClear
    const side = inTheWay ? -LENS.seatStripLabelSide : LENS.seatStripLabelSide
    const along = Math.max(0, Math.min(e.edgeLength, e.lateral + side))
    this.visuals.setStripMarks(corners[0], corners[1], toVec3(e.forward), along, head, out)
    const lands = isFinite(out)
    const far = `${formatDistanceM(out)} m`
    this.visuals.setMyHeightMark(eye, vec3.forward(), lands)
    this.visuals.setStripEnd(corners[3], corners[2], !lands ? "" : `${ground ? "ground" : "first"} shows\n${far}`, along, head)
    const edgePoint = toVec3(figure.edgePoint)
    const top = (this.markerBase as vec3).add(new vec3(0, this.markerHeight, 0))
    const over =
      2 * (LENS.seeThroughHintHalfHeight + LENS.labelBackgroundMargin) + LENS.seatStripCaptionGap + LENS.seatStripCaptionHalfHeight
    const caption = !lands
      ? `Tinted: where a two-year-old\nis hidden, at any distance\n(the bonnet edge is above the eye)`
      : ground
        ? `Tinted: the ground is hidden\nout to ${far} (${this.lineSources(v)});\na two-year-old is never\nfully hidden here`
        : `Tinted: where a two-year-old\nis hidden, out to ${far}\n(${this.lineSources(v)})`
    this.labels.setStripCaption(this.besideMarker(head, edgePoint, top, 1, over), caption, head, true)
  }

  /**
   * Where the figure's plate goes (the middle of its top edge) and its size
   * factor: its top a little below the top of the figure's head, beside the figure
   * (clear of it all the way down), right or left as you see it and, if need be,
   * lower down beside the head, or beside the body: where it covers least of the tag, the side view, the button row,
   * the two labels and the line, and stays nearest the line (the middle of what you look at).
   */
  private figurePlatePose(head: vec3, eye: vec3, top: vec3, state: SightState): {pos: vec3; scale: number} {
    const scale = Math.min(LENS.labelMaxScale, Math.max(1, head.distance(top) / LENS.labelReadDistance))
    const right = this.rightAsSeen(head, top)
    const ahead = vec3.up().cross(right)
    const half = LENS.figurePlateHalfWidth * scale
    const height = this.labels.figurePlateHeight(state) * scale
    const low = new vec3(0, -height, 0)
    /** Six places: right, left, the same two lower down, and lower still. */
    const lower = [0, LENS.figurePlateLower, LENS.figurePlateLowest]
    const lowerCost = [0, LENS.figurePlateLowerCost, LENS.figurePlateLowestCost]
    const at = (place: number): vec3 => {
      const lowered = this.visuals.figureHeadSize(this.markerHeight) * lower[Math.floor(place / 2)]
      const drop = LENS.figurePlateDrop * scale + lowered
      const out = this.visuals.figureHalfWidth(this.markerHeight, drop + height) + LENS.markerLabelGap + half
      return top.add(right.uniformScale((place % 2 === 0 ? 1 : -1) * out)).add(new vec3(0, -drop, 0))
    }
    // A box as you see it (degrees; across from the figure's bearing, up from level): left, right, bottom, top.
    const seen = (points: vec3[]): number[] => {
      const a = points.map((p) => {
        const v = p.sub(head)
        return Math.atan2(v.dot(right), v.dot(ahead)) * MathUtils.RadToDeg
      })
      const u = points.map((p) => Math.atan2(p.y - head.y, Math.hypot(p.x - head.x, p.z - head.z)) * MathUtils.RadToDeg)
      return [Math.min(...a), Math.max(...a), Math.min(...u), Math.max(...u)]
    }
    const box = (o: SceneObject, x0: number, x1: number, y0: number, y1: number): number[] => {
      const t = o.getTransform().getWorldTransform()
      return seen([x0, x1].map((x) => [y0, y1].map((y) => t.multiplyPoint(new vec3(x, y, 0)))).reduce((a, b) => a.concat(b)))
    }
    const covered: {box: number[]; cost: number}[] = []
    const line = seen([eye, eye])
    if (this.last && this.last.inFront) {
      const tag = this.labels.stateTag
      const m = LENS.tagPlateMargin
      const T = LENS.tagHeight / 2
      const row = T + LENS.summaryButtonGap + LENS.summaryButtonHeight
      covered.push({box: box(tag, -LENS.tagHalfWidth - m, LENS.tagHalfWidth + m, -row, T), cost: LENS.figurePlateTagCost})
      const sx = -(LENS.tagHalfWidth + 2 * LENS.tagLineGap)
      const sy = T - (this.sideView ? this.sideView.height() : LENS.sideViewHeight)
      // (the child's answer stands in it)
      covered.push({box: box(tag, sx - LENS.sideViewWidth - m, sx + m, sy, T + m), cost: LENS.figurePlateTagCost})
      // "Switch vehicle" under it.
      covered.push({box: box(tag, sx - LENS.leaveButtonWidth, sx, -row, -T - LENS.summaryButtonGap), cost: LENS.figurePlateTagCost})
      covered.push({box: [line[0] - 0.5, line[1] + 0.5, -90, line[3]], cost: 1})
    }
    for (const [text, hw, hh] of [
      [this.labels.eyeLabel, LENS.eyeLabelHalfWidth, LENS.eyeLabelHalfHeight],
      [this.labels.edgeLabel, LENS.edgeLabelHalfWidth, LENS.edgeLabelHalfHeight],
    ] as [Text, number, number][]) {
      if (text.getSceneObject().enabled) {
        covered.push({box: box(text.getSceneObject(), -hw, hw, -hh, hh), cost: 1})
      }
    }
    const seatLabel = this.seatMarker ? this.seatMarker.shownLabel() : null
    if (seatLabel) {
      const [hw, hh] = [LENS.seatMarkerLabelHalfWidth, LENS.seatMarkerLabelHalfHeight]
      covered.push({box: box(seatLabel, -hw, hw, -hh, hh), cost: 1})
    }
    if (this.seatSwitching) {
      const [hw, hh] = [SWITCH_SEAT_HALF_WIDTH, SWITCH_SEAT_HALF_HEIGHT]
      covered.push({box: box(this.controls.switchSeatButton, -hw, hw, -hh, hh), cost: LENS.figurePlateTagCost})
    }
    const cost = (place: number): number => {
      const c = at(place)
      const r = right.uniformScale(half)
      const p = seen([c.add(r), c.sub(r), c.add(r).add(low), c.sub(r).add(low)])
      let sum = Math.abs((p[0] + p[1]) / 2 - line[0]) + lowerCost[Math.floor(place / 2)]
      for (const o of covered) {
        const w = Math.min(p[1], o.box[1]) - Math.max(p[0], o.box[0])
        const u = Math.min(p[3], o.box[3]) - Math.max(p[2], o.box[2])
        sum += w > 0 && u > 0 ? w * u * o.cost : 0
      }
      return sum
    }
    const costs = [0, 1, 2, 3, 4, 5].map(cost)
    const best = costs.indexOf(Math.min(...costs))
    if (costs[best] + LENS.figurePlateKeep < costs[this.figurePlatePlace]) {
      this.figurePlatePlace = best
    }
    return {pos: at(this.figurePlatePlace), scale: scale}
  }

  /**
   * The seat line (side -1) and "Not what the driver sees" (side 1), seen from
   * the head: just above the bonnet edge where the line to the figure crosses
   * it, or just above the figure's top where that shows over the edge, and a
   * little left / right of that bearing, so neither covers the figure.
   */
  private besideMarker(head: vec3, edgePoint: vec3, top: vec3, side: number, halfHeight: number): vec3 {
    const dir = edgePoint.sub(head).normalize()
    const right = this.rightAsSeen(head, edgePoint)
    const D = LENS.seatLineDistance
    const up = (p: vec3) => (Math.atan2(p.y - head.y, Math.hypot(p.x - head.x, p.z - head.z)) * 180) / Math.PI
    const riseDegrees = Math.max(LENS.seatLineRiseDegrees, up(top) - up(edgePoint) + LENS.seatLineTopClearDegrees)
    const rise = D * Math.tan((riseDegrees * Math.PI) / 180) + halfHeight
    return head
      .add(dir.uniformScale(D))
      .add(new vec3(0, rise, 0))
      .add(right.uniformScale(side * (LENS.seatLineHalfWidth + LENS.seatLineGap)))
  }

  /** Horizontal unit vector to the right, looking from `from` towards `to`. */
  private rightAsSeen(from: vec3, to: vec3): vec3 {
    const flat = new vec3(to.x - from.x, 0, to.z - from.z)
    return flat.length > 1e-3 ? flat.normalize().cross(vec3.up()) : vec3.right()
  }

  /** Ruler on the bonnet front, just right of the tag column (see layoutFront). */
  private placeRuler(): void {
    const base = this.frontFaceToWorld(new vec3(this.rulerX, 0, 2))
    const facing = this.frontFace.getTransform().getWorldRotation().multiplyVec3(vec3.forward())
    // The age label keeps at most its authored size. It sits left of the bar (inside the view)
    // unless the tag reaches down to its height; then it goes on the bar's outer side.
    const labelScale = Math.min(1, this.frontScale)
    const labelBottom = CHILD_AGE_2.value + 1
    const labelTop = labelBottom + 2 * 2.6 * labelScale // the label rect is 5.2 cm tall at scale 1 (see OverlayVisuals.setRuler)
    // (the button row under the tag counts too). Taken above the tick: try just below it, inside.
    const taken = (lo: number, hi: number) => lo < this.tagTopY && hi > this.rowBottomY
    const aboveTaken = taken(labelBottom, labelTop)
    const belowTaken = taken(CHILD_AGE_2.value - 1 - 2 * 2.6 * labelScale, CHILD_AGE_2.value - 1)
    // The tick stops short of the tag and its buttons when they are at its height (1.5 cm margin).
    const tickInner = taken(CHILD_AGE_2.value - 1.5, CHILD_AGE_2.value + 1.5)
      ? Math.max(0.5, (LENS.tagRulerGap - LENS.tagPlateMargin) * this.frontScale - 0.8)
      : LENS.ageTickLength / 2
    this.visuals.setRuler(base, facing, CHILD_AGE_2.value, labelScale, aboveTaken && belowTaken, aboveTaken, tickInner)
  }

  /** A point in the front-face group's frame (x across, y = height above the ground, z out of the face) in world space. */
  private frontFaceToWorld(p: vec3): vec3 {
    return this.frontFace.getTransform().getWorldTransform().multiplyPoint(p)
  }

  /**
   * Range of the hidden distance for something `height` tall across the
   * published eye heights (VehicleConfig low and high), with the edge height and
   * eye-to-edge distance in use. Null when the eye is the wearer's own (then no
   * published eye height applies) or when it is never fully hidden.
   */
  private eyeRange(v: VehicleSpec, edgeHeight: number, eyeToEdge: number, height: number): DistanceRange | null {
    if (this.eyeSaved) {
      return null
    }
    const r = hiddenRange([v.driverEyeHeightLow.value, v.driverEyeHeightHigh.value], edgeHeight, eyeToEdge, height)
    return r && isFinite(r.near) ? r : null
  }

  /** "2.1 to 4.7 m across published eye heights, Source 6". */
  private rangeNote(v: VehicleSpec, r: DistanceRange): string {
    return `${formatRangeM(r)} across published eye heights, ${v.driverEyeHeightLow.source}`
  }

  /** Sources behind the sight-line numbers, e.g. "Source 1, 5, 6" or "Source 1 · eye set by you". */
  private lineSources(v: VehicleSpec): string {
    const published: string[] = []
    const own: string[] = []
    if (this.edgeSetByYou) {
      own.push("edge")
    } else {
      published.push(v.bonnetEdgeHeight.source)
    }
    if (this.eyeSaved) {
      own.push("eye")
    } else {
      published.push(v.driverEyeHeight.source)
      published.push(v.eyeToEdge.source)
    }
    const nums: number[] = []
    for (const s of published) {
      const m = s.match(/\d+/g)
      if (m) {
        for (const n of m) {
          const k = parseInt(n, 10)
          if (nums.indexOf(k) < 0) {
            nums.push(k)
          }
        }
      }
    }
    nums.sort((a, b) => a - b)
    const merged = nums.length > 0 ? `Source ${nums.join(", ")}` : ""
    if (own.length === 0) {
      return merged
    }
    const mine = own.length === 2 ? SET_BY_YOU : `${own[0]} ${SET_BY_YOU}`
    return merged ? `${merged} · ${mine}` : `(${mine})`
  }

  // ---------------- read-only state (used by the LEAF scenarios) ----------------

  getVehicleId(): string | null {
    return this.vehicle ? this.vehicle.id : null
  }

  /** Opacity of the first line (1 at launch, 0 once it has faded). */
  getIntroAlpha(): number {
    return this.introAlpha
  }

  /** The marker left at your height (floor point and height), or null. */
  getMarker(): {base: vec3; height: number} | null {
    return this.markerBase ? {base: this.markerBase, height: this.markerHeight} : null
  }

  /** Switched in the driver's seat, not yet at the other driver's eye height (read by the LEAF scenarios). */
  isSeatSwitching(): boolean {
    return this.seatSwitching
  }

  /** In the driver's seat with a marker left (the bonnet is solid then). */
  isSeatView(): boolean {
    return this.seatView
  }

  /** "See through the bonnet" is held (the body is clear, read by the LEAF scenarios). */
  isSeeThrough(): boolean {
    return this.seeThrough
  }

  /** What the driver's seat sees of the figure (worked out every frame, wherever the wearer is). */
  getLastMarkerView(): MarkerView | null {
    return this.lastMarkerView
  }

  getLastEvaluation(): SightEvaluation | null {
    return this.last
  }

  isEyeSaved(): boolean {
    return this.eyeSaved
  }

  isEdgeSetByYou(): boolean {
    return this.edgeSetByYou
  }

  getSummaryRows(): string[] {
    return this.lastSummaryRows
  }

  getGroundY(): number {
    return LENS.groundY
  }
}
