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
import {BonnetLabelsUI} from "./BonnetLabelsUI"
import {LENS} from "./LensDefaults"
import {OverlayVisuals} from "./OverlayVisuals"
import {toP3, toVec3, yawTowards} from "./SceneUtil"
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
    this.labels.setAgeLabel(`age 2 · ${Math.round(CHILD_AGE_2.value)} cm ${CHILD_AGE_2.source}`)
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
    this.chooserPending = true
  }

  /** From the summary card: show the vehicle buttons again; the stand-in stays where it is. */
  switchVehicle(): void {
    this.summary.hide()
    this.placeChooser()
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
    this.frontFace
      .getTransform()
      .setLocalPosition(new vec3(0, v.bonnetEdgeHeight.value - LENS.tagTopGap - LENS.tagHeight / 2, 1))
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
    const v = this.vehicle
    const pos = this.localToWorld(
      new vec3(-(v.edgeWidth.value / 2 + LENS.summaryCardSideGap), LENS.summaryCardHeight, LENS.summaryCardAhead),
    )
    const head = this.headPosition()
    this.refreshSummary()
    this.summary.showAt(pos, yawTowards(head.sub(pos)))
  }

  // ---------------- per frame ----------------

  private onUpdate(): void {
    if (!this.ready) {
      return
    }
    if (this.chooserPending && !this.vehicle) {
      this.placeChooser()
      this.chooserPending = false
    }
    const v = this.vehicle
    if (!v) {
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

    const e = evaluate(toP3(eye), toP3(ends[0]), toP3(ends[1]), toP3(head), LENS.groundY, {
      zoneDepth: LENS.zoneDepth,
      lateralMargin: LENS.lateralMargin,
      maxLineLength: LENS.maxLineLength,
    })
    this.last = e
    const s = straightAhead(toP3(eye), toP3(ends[0]), toP3(ends[1]), LENS.groundY)

    const eyeSrc = this.eyeSaved ? `(${SET_BY_YOU})` : v.driverEyeHeight.source
    const edgeSrc = this.edgeSetByYou ? `(${SET_BY_YOU})` : v.bonnetEdgeHeight.source
    this.labels.setEyeLabel(eye.add(new vec3(0, 5, 0)), `driver's eye ${formatTenthCm(s.eyeHeight)} cm ${eyeSrc}`, head)
    const mid = ends[0].add(ends[1]).uniformScale(0.5)
    this.labels.setEdgeLabel(
      mid.add(new vec3(0, 7, 0)),
      `bonnet edge ${formatTenthCm(s.edgeHeight)} cm ${edgeSrc}`,
      head,
    )

    const show = e.inFront
    this.visuals.setOverlaysVisible(show)
    this.labels.setTagVisible(show)
    if (show) {
      const srcs = this.lineSources(v)
      this.visuals.setSightLine(toVec3(e.lineStart), toVec3(e.lineEnd))
      this.visuals.setHiddenStrip(e.stripCorners.map((c) => toVec3(c)))
      const rayDir = new vec3(head.x - eye.x, 0, head.z - eye.z)
      const markVisible = !e.beyondEnds
      const mark = toVec3(e.myHeightPoint)
      this.visuals.setMyHeightMark(mark, rayDir, markVisible)
      const markText =
        e.headHeight >= s.edgeHeight
          ? `your height now: never fully hidden\n(taller than the edge)`
          : `your height now first shows here\n${formatWholeCm(e.myHeightDistance)} cm from the edge ${srcs}`
      this.labels.setMyHeightLabel(mark.add(new vec3(0, 9, 0)), markText, head, markVisible)
      this.placeRuler(ends, e)
      const second = e.beyondEnds
        ? `past the end of the bonnet edge: nothing here is hidden`
        : `nothing below ${formatTenthCm(e.lineHeightAtHead)} cm shows here ${srcs}`
      this.labels.setTag(e.hidden, `your head ${formatTenthCm(e.headHeight)} cm\n${second}`)
    } else {
      this.labels.setMyHeightLabel(vec3.zero(), "", head, false)
    }

    this.controls.setSaveEyeVisible(!this.eyeSaved && this.inDriverSeat(head, v))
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
      const label = r.heightSource ? `${r.label} (${formatTenthCm(r.height)} cm ${r.heightSource})` : r.label
      const value = values[i]
      if (value === null) {
        rows.push(`${label}: never fully hidden (taller than the ${formatTenthCm(s.edgeHeight)} cm edge ${edgeSrc})`)
      } else {
        rows.push(`${label}: ${formatWholeCm(value)} cm ${srcs}`)
      }
    }
    rows.push("")
    rows.push("Worked out from the eye point and the two edge ends.")
    rows.push("Geometry only: it does not replace looking.")
    this.lastSummaryRows = rows
    this.summary.setContent(`${v.label}: how far in front of the bonnet edge stays hidden`, rows)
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

  /** Ruler at the bonnet front corner on the wearer's right (seen from the front). */
  private placeRuler(ends: vec3[], e: SightEvaluation): void {
    const f = toVec3(e.forward)
    const right = f.uniformScale(-1).cross(vec3.up())
    const mid = ends[0].add(ends[1]).uniformScale(0.5)
    const corner = ends[0].sub(mid).dot(right) > ends[1].sub(mid).dot(right) ? ends[0] : ends[1]
    const out = new vec3(corner.x - mid.x, 0, corner.z - mid.z)
    const outDir = out.length > 1e-3 ? out.normalize() : right
    const base = new vec3(corner.x, LENS.groundY, corner.z).add(outDir.uniformScale(LENS.rulerSideGap)).add(f.uniformScale(2))
    this.visuals.setRuler(base, f, CHILD_AGE_2.value)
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
