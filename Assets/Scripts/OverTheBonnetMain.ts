/**
 * OverTheBonnetMain — the orchestrator of Over the Bonnet.
 *
 * Owns: the flow (choose a vehicle -> optional Save my eye in the seat ->
 * stand in front and crouch -> summary), where the stand-in is placed, the
 * per-frame sight-line evaluation (via SightLine.ts) from the three points and
 * the wearer's head, and which numbers carry "set by you".
 * Expects @inputs: cameraObject, vehicleAnchor, frontFace, and the typed
 * modules standIns, visuals, labels, controls, chooser, summary.
 * Reads vehicle figures only from VehicleConfig.ts; holds no vehicle number.
 * No text or UI Kit here: labels and buttons are driven through the *UI modules.
 * Size reason: one readable flow table plus its small placement helpers; the
 * maths is in SightLine.ts and all drawing in OverlayVisuals.ts / *UI.ts.
 */
import {BonnetControlsUI} from "./BonnetControlsUI"
import {BonnetLabelsUI, HIDDEN_COLOR, SEEN_COLOR} from "./BonnetLabelsUI"
import {LENS} from "./LensDefaults"
import {OverlayVisuals} from "./OverlayVisuals"
import {findDescendant, toP3, toVec3, yawTowards} from "./SceneUtil"
import {SideViewDiagram} from "./SideViewDiagram"
import {evaluate, formatTenthCm, formatWholeCm, SightEvaluation, straightAhead, summarize} from "./SightLine"
import {StandInBuilder} from "./StandInBuilder"
import {SummaryCardUI} from "./SummaryCardUI"
import {CHILD_AGE_2, SET_BY_YOU, SUMMARY_ROWS, vehicleById, VehicleSpec} from "./VehicleConfig"
import {VehicleChooserUI} from "./VehicleChooserUI"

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
  chooser: VehicleChooserUI

  @input
  summary: SummaryCardUI

  private ready = false
  private vehicle: VehicleSpec | null = null
  private anchorPlaced = false
  private chooserPending = true
  private eyeSaved = false
  private savedEye: vec3 = vec3.zero()
  private edgeSetByYou = false
  private last: SightEvaluation | null = null
  private lastSummaryRows: string[] = []
  /** Frames since the Lens started (the chooser is re-placed every frame while the head pose settles). */
  private chooserFrames = 0
  /** Where the front-face group sits: world point on the edge in line with the wearer, and its size factor. */
  private frontPoint: vec3 = vec3.zero()
  private frontEdgeHeight = 0
  private frontScale = 1
  /** Ruler's place across the front face (face-local x), just right of the tag column. */
  private rulerX = 0
  /** The tag's height band on the front face (cm above the ground), so the ruler's age label can keep clear of it. */
  private tagTopY = 0
  private tagBottomY = 0
  /** Small live side view beside the tag (authored under StateTag as "SideView"). */
  private sideView: SideViewDiagram | null = null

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
    if (!this.chooser) missing.push("chooser")
    if (!this.summary) missing.push("summary")
    if (missing.length > 0) {
      print("[OverTheBonnet] Main: inputs not wired: " + missing.join(", "))
      return
    }
    this.chooser.onChoose.add((id) => this.chooseVehicle(id))
    this.controls.onSaveEye.add(() => this.saveEye())
    this.controls.onSummary.add(() => this.toggleSummary())
    this.summary.onSwitchVehicle.add(() => this.switchVehicle())
    this.summary.onStartAgain.add(() => this.startAgain())
    this.labels.setAgeLabel(`age 2\n${Math.round(CHILD_AGE_2.value)} cm ${CHILD_AGE_2.source}`)
    const sideViewRoot = findDescendant(this.frontFace, "SideView")
    if (sideViewRoot) {
      this.sideView = new SideViewDiagram(sideViewRoot)
    } else {
      print("[OverTheBonnet] Main: no SideView under the front face")
    }
    this.ready = true
    this.startAgain()
    print("[OverTheBonnet] ready")
  }

  // ---------------- flow ----------------

  /** Back to the start: no vehicle, published points, vehicle buttons in front of the wearer. */
  startAgain(): void {
    this.vehicle = null
    this.anchorPlaced = false
    this.eyeSaved = false
    this.edgeSetByYou = false
    this.last = null
    this.standIns.show(null)
    this.visuals.setVehicleMarkersVisible(false)
    this.visuals.setOverlaysVisible(false)
    this.labels.setVehicleLabelsVisible(false)
    this.labels.setTagVisible(false)
    this.labels.setMyHeightLabel(vec3.zero(), "", vec3.zero(), false)
    this.controls.setSaveEyeVisible(false)
    this.controls.setSummaryVisible(false)
    this.summary.hide()
    this.chooser.hide()
    // Placed once on the next frame. (The per-frame settle window only runs at Lens
    // start, while the head pose settles; after Start again the pose is good, and a
    // chooser that followed the head would move away from a reaching hand.)
    this.chooserPending = true
  }

  /** From the summary card: show the vehicle buttons again; the stand-in stays where it is. */
  switchVehicle(): void {
    this.summary.hide()
    this.placeChooser()
    this.chooserFrames = LENS.chooserSettleFrames
  }

  chooseVehicle(id: string): void {
    const v = vehicleById(id)
    if (!v) {
      return
    }
    if (!this.anchorPlaced) {
      this.placeAnchor()
    }
    this.vehicle = v
    this.eyeSaved = false
    this.edgeSetByYou = false
    this.standIns.show(v.id)
    const ends = this.publishedEdgeEnds(v)
    this.visuals.setEdgeEnds(ends[0], ends[1])
    this.visuals.setVehicleMarkersVisible(true)
    this.labels.setVehicleLabelsVisible(true)
    this.controls.setSummaryVisible(true)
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
    this.chooser.hide()
    this.summary.hide()
    this.chooserPending = false
    print(`[OverTheBonnet] vehicle: ${v.label}`)
    this.onUpdate()
  }

  saveEye(): void {
    if (!this.vehicle) {
      return
    }
    this.savedEye = this.headPosition()
    this.eyeSaved = true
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
      this.keepChooserInView()
      return
    }
    const head = this.headPosition()
    const eye = this.eyeSaved ? this.savedEye : this.localToWorld(this.publishedEyeLocal(v))
    const ends = this.visuals.getEdgeEnds()
    if (!this.edgeSetByYou) {
      const pub = this.publishedEdgeEnds(v)
      if (ends[0].distance(pub[0]) > 0.5 || ends[1].distance(pub[1]) > 0.5) {
        this.edgeSetByYou = true
        print("[OverTheBonnet] edge set by you")
      }
    }
    this.visuals.setEye(eye)
    this.visuals.drawEdge(ends[0], ends[1])
    this.layoutFront(ends, head, eye)

    const e = evaluate(toP3(eye), toP3(ends[0]), toP3(ends[1]), toP3(head), LENS.groundY, {
      zoneDepth: LENS.zoneDepth,
      lateralMargin: LENS.lateralMargin,
      maxLineLength: LENS.maxLineLength,
    })
    this.last = e
    const s = straightAhead(toP3(eye), toP3(ends[0]), toP3(ends[1]), LENS.groundY)

    const eyeSrc = this.eyeSaved ? `(${SET_BY_YOU})` : v.driverEyeHeight.source
    const edgeSrc = this.edgeSetByYou ? `(${SET_BY_YOU})` : v.bonnetEdgeHeight.source
    this.placeEyeLabel(eye, head, e.inFront, `driver's eye ${formatTenthCm(s.eyeHeight)} cm ${eyeSrc}`)
    this.labels.setEdgeLabel(
      this.frontFaceToWorld(new vec3(LENS.tagOffsetX * this.frontScale, this.frontEdgeHeight + 6 * this.frontScale, 0)),
      `bonnet edge ${formatTenthCm(s.edgeHeight)} cm ${edgeSrc}`,
      head,
    )

    // While the summary card is open, the floating labels and the tag step back
    // (they draw on top of everything and would land on the card).
    const cardOpen = this.summary.isOpen()
    this.labels.setVehicleLabelsVisible(!cardOpen)
    this.labels.setAgeLabelVisible(!cardOpen)
    const show = e.inFront
    this.visuals.setOverlaysVisible(show)
    this.labels.setTagVisible(show && !cardOpen)
    if (show) {
      const srcs = this.lineSources(v)
      // Gap round the head: up to lineGapMax cm each side when the line passes within lineGapBand cm of the head.
      const miss = Math.abs(e.lineHeightAtHead - e.headHeight)
      // Always split at the head (lineGapMin): the piece in front of the wearer then sorts
      // behind the tag text instead of drawing over it.
      const gap = Math.max(LENS.lineGapMin, LENS.lineGapMax * Math.max(0, Math.min(1, 1 - miss / LENS.lineGapBand)))
      this.visuals.setSightLine(toVec3(e.lineStart), toVec3(e.lineEnd), head, gap)
      this.visuals.setHiddenStrip(e.stripCorners.map((c) => toVec3(c)))
      const rayDir = new vec3(head.x - eye.x, 0, head.z - eye.z)
      const markVisible = !e.beyondEnds
      const mark = toVec3(e.myHeightPoint)
      this.visuals.setMyHeightMark(mark, rayDir, markVisible)
      const markText =
        e.headHeight >= s.edgeHeight
          ? `your height now: never fully hidden\n(taller than the edge)`
          : `your height now first shows here\n${formatWholeCm(e.myHeightDistance)} cm from the edge ${srcs}`
      this.labels.setMyHeightLabel(mark.add(new vec3(0, 9, 0)), markText, head, markVisible && !cardOpen)
      this.placeRuler()
      const numbers = e.beyondEnds
        ? `your head ${formatTenthCm(e.headHeight)} cm\npast the bonnet's end:\nnothing here is hidden`
        : `your head ${formatTenthCm(e.headHeight)} cm\nhidden below ${formatTenthCm(e.lineHeightAtHead)} cm here\n${srcs}`
      this.labels.setTag(e.hidden, numbers)
      if (this.sideView) {
        this.sideView.draw(e, LENS.groundY, CHILD_AGE_2.value, e.hidden ? HIDDEN_COLOR : SEEN_COLOR)
      }
    } else {
      this.labels.setMyHeightLabel(vec3.zero(), "", head, false)
    }

    // Save my eye: appears in front of the head when you sit in the seat (placed once, then it stays put).
    const wantSave = !this.eyeSaved && this.inDriverSeat(head, v)
    if (wantSave && !this.controls.isSaveEyeVisible()) {
      const f = this.flatForward()
      this.controls.placeSaveEye(
        head.add(f.uniformScale(LENS.saveButtonAhead)).add(new vec3(0, -LENS.saveButtonDrop, 0)),
        yawTowards(f.uniformScale(-1)),
      )
    }
    this.controls.setSaveEyeVisible(wantSave)
    if (this.summary.isOpen()) {
      this.refreshSummary()
    }
  }

  private refreshSummary(): void {
    const v = this.vehicle
    if (!v) {
      return
    }
    const eye = this.eyeSaved ? this.savedEye : this.localToWorld(this.publishedEyeLocal(v))
    const ends = this.visuals.getEdgeEnds()
    const heights = SUMMARY_ROWS.map((r) => r.height)
    const values = summarize(toP3(eye), toP3(ends[0]), toP3(ends[1]), LENS.groundY, heights)
    const s = straightAhead(toP3(eye), toP3(ends[0]), toP3(ends[1]), LENS.groundY)
    const srcs = this.lineSources(v)
    const edgeSrc = this.edgeSetByYou ? `(${SET_BY_YOU})` : v.bonnetEdgeHeight.source
    const rows: string[] = []
    for (let i = 0; i < SUMMARY_ROWS.length; i++) {
      const r = SUMMARY_ROWS[i]
      const label = r.heightSource ? `${r.label} ${r.heightSource}` : r.label
      const value = values[i]
      if (value === null) {
        rows.push(`${label}: never fully hidden`)
        rows.push(`    (taller than the ${formatTenthCm(s.edgeHeight)} cm edge ${edgeSrc})`)
      } else {
        rows.push(`${label}: ${formatWholeCm(value)} cm ${srcs}`)
      }
    }
    rows.push("")
    rows.push("Worked out live from the eye and edge points.")
    rows.push("Geometry only: it does not replace looking.")
    this.lastSummaryRows = rows
    this.summary.setContent(`${v.label}: hidden in front of the bonnet edge`, rows)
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

  private placeChooser(): void {
    const head = this.headPosition()
    const f = this.flatForward()
    const pos = head.add(f.uniformScale(LENS.chooserDistance)).add(new vec3(0, -LENS.chooserDrop, 0))
    this.chooser.showAt(pos, yawTowards(f.uniformScale(-1)))
    this.chooserPending = false
  }

  /**
   * Start state: the vehicle buttons sit straight ahead. They are re-placed
   * every frame while the head pose settles at start, and again if they end up
   * off the centre of the view (or out of reach), so they never start cut off.
   */
  private keepChooserInView(): void {
    if (this.chooserPending || this.chooserFrames < LENS.chooserSettleFrames) {
      this.placeChooser()
      this.chooserFrames++
      return
    }
    if (!this.chooser.isShown()) {
      return
    }
    const head = this.headPosition()
    const p = this.chooser.getSceneObject().getTransform().getWorldPosition()
    const to = new vec3(p.x - head.x, 0, p.z - head.z)
    const d = to.length
    const f = this.flatForward()
    const cos = d > 1e-3 ? to.uniformScale(1 / d).dot(f) : -1
    const off = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI
    if (off > LENS.chooserRecenterDegrees || d < 60 || d > 160) {
      this.placeChooser()
    }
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
    lineX = Math.max(-LENS.lineCrossLimit, Math.min(LENS.lineCrossLimit, lineX))
    const tagLeft = lineX + LENS.tagLineGap * k
    const tagX = tagLeft + LENS.tagHalfWidth * k
    const tagTop = edgeH - LENS.tagTopGap
    this.labels.placeTag(new vec3(tagX, tagTop - (k * LENS.tagHeight) / 2, 0), k)
    this.controls.placeSummary(
      new vec3(
        tagLeft + LENS.summaryButtonHalfWidth,
        tagTop - k * LENS.tagHeight - LENS.summaryButtonGap - LENS.summaryButtonHeight / 2,
        0.5,
      ),
    )
    this.rulerX = tagX + (LENS.tagHalfWidth + LENS.tagRulerGap) * k
    this.tagTopY = tagTop
    this.tagBottomY = tagTop - k * LENS.tagHeight
  }

  /** Stand-in placed ahead of the wearer, its front facing them, on the ground. */
  private placeAnchor(): void {
    const head = this.headPosition()
    const f = this.flatForward()
    const t = this.vehicleAnchor.getTransform()
    t.setWorldPosition(
      new vec3(head.x + f.x * LENS.vehicleFrontDistance, LENS.groundY, head.z + f.z * LENS.vehicleFrontDistance),
    )
    t.setWorldRotation(yawTowards(f.uniformScale(-1)))
    this.anchorPlaced = true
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
   * landing on the tag (the dot shows through the clear stand-in body).
   */
  private placeEyeLabel(eye: vec3, head: vec3, inFront: boolean, text: string): void {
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
      const edgeLabelScale = Math.min(LENS.labelMaxScale, Math.max(1, flatEdge / LENS.labelReadDistance))
      const edgeLabelTop = this.frontPoint.y + 6 * this.frontScale + LENS.edgeLabelHalfHeight * edgeLabelScale
      const eyeLabelScale = Math.min(LENS.labelMaxScale, Math.max(1, flatEye / LENS.labelReadDistance))
      const clearY = head.y + ((edgeLabelTop + LENS.eyeLabelClearance - head.y) * flatEye) / flatEdge
      lift = Math.max(lift, clearY + LENS.eyeLabelHalfHeight * eyeLabelScale - eye.y)
    }
    const pos = eye.add(new vec3(0, lift, 0))
    this.labels.setEyeLabel(pos, text, head)
    const raised = lift > LENS.eyeLabelLift + 3
    this.visuals.setEyeStalk(eye, pos.add(new vec3(0, -LENS.eyeLabelHalfHeight, 0)), raised)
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
    const outside = labelBottom < this.tagTopY && labelTop > this.tagBottomY
    this.visuals.setRuler(base, facing, CHILD_AGE_2.value, labelScale, outside)
  }

  /** A point in the front-face group's frame (x across, y = height above the ground, z out of the face) in world space. */
  private frontFaceToWorld(p: vec3): vec3 {
    return this.frontFace.getTransform().getWorldTransform().multiplyPoint(p)
  }

  /** Source numbers behind the sight-line numbers, e.g. "[1, 5, 6]" or "[1] · eye set by you". */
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
    const merged = nums.length > 0 ? `[${nums.join(", ")}]` : ""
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
