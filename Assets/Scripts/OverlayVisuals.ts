/**
 * OverlayVisuals — the drawn geometry of Over the Bonnet (no text).
 *
 * Owns: the driver's eye marker (and the thin stalk up to its label), the driver
 * (a plain head and shoulders with a pair of eyes at that eye point's height), the
 * bonnet-edge line and its two grab handles
 * (SIK Interactable + InteractableManipulation, created here on the authored
 * handle objects), the sight line, the tinted hidden strip (a runtime quad),
 * the my-height mark on the ground, the metre marks on the hidden strip (a
 * tick and a small "N m" label every metre), the slim upright ruler with the
 * two-year-old mark, and the marker left at your height (a plain standing
 * figure, drawn after the stand-in so a solid bonnet really hides it).
 * Expects @inputs: eyeMarker, eyeStalk, edgeLine, handleA, handleB, sightLine,
 * sightLineFar (the sight line is drawn in two pieces, with a gap at the head; its
 * stretch from the eye to the edge is SightLineBack, found by name like Driver,
 * drawn with the driver and the eye dot, so a solid bonnet hides it by depth),
 * hiddenStrip, myHeightMark, ageRuler, stripMarks (all authored in the scene;
 * stripMarks holds StripTick1..N and StripTickLabel1..N; heightMarker holds
 * MarkerFigure: FigureHead, a unit sphere, and FigureBody, whose parts stand 1
 * tall, feet at 0, neck at 1, widths in the same units).
 * Emits: onHandleGrabbed when either handle is grabbed or moved by hand.
 * All points are world space, centimetres.
 */
import {Interactable} from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {InteractableManipulation} from "SpectaclesInteractionKit.lspkg/Components/Interaction/InteractableManipulation/InteractableManipulation"
import {Interactor, TargetingMode} from "SpectaclesInteractionKit.lspkg/Core/Interactor/Interactor"
import Event from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {OneEuroFilterVec3} from "SpectaclesInteractionKit.lspkg/Utils/OneEuroFilter"
import {LENS} from "./LensDefaults"
import {actingHand, findDescendant, handTracked, yawTowards} from "./SceneUtil"

/** A handle being held: what holds it, whether at the fingertip or how far along its ray, the handle from there, and its smoothing. */
interface Grip {
  interactor: Interactor
  direct: boolean
  reach: number
  offset: vec3
  filter: OneEuroFilterVec3
  last: vec3
}

/** Render orders of the hidden strip and of its marks (as authored), and the strip's in the seat view (its marks one less: they write depth, so it goes round them). */
const STRIP_ORDER = 0
const STRIP_MARK_ORDER = -50
const STRIP_ORDER_SEAT = 6
/**
 * The strip's labels and the figure (as authored), and theirs in the seat view while the strip is shown: after the strip,
 * and before the dashboard face (9), the dashboard strip and the wheel (11), which are nearer the eye (SeatDressing).
 */
const STRIP_LABEL_ORDER = 20
const STRIP_LABEL_ORDER_SEAT = 7
const FIGURE_ORDER = 10
const FIGURE_ORDER_SEAT = 8

@component
export class OverlayVisuals extends BaseScriptComponent {
  @input
  eyeMarker: SceneObject

  @input
  eyeStalk: SceneObject

  @input
  edgeLine: SceneObject

  @input
  handleA: SceneObject

  @input
  handleB: SceneObject

  @input
  sightLine: SceneObject

  @input
  sightLineFar: SceneObject

  @input
  hiddenStrip: SceneObject

  @input
  myHeightMark: SceneObject

  @input
  ageRuler: SceneObject

  @input
  stripMarks: SceneObject

  @input
  heightMarker: SceneObject

  /** Fires when a handle is grabbed or dragged by the wearer. */
  public onHandleGrabbed: Event<void> = new Event<void>()

  private handles: SceneObject[] = []
  private interactables: Interactable[] = []
  private manipulations: InteractableManipulation[] = []
  private stripBuilder: MeshBuilder | null = null
  /** The strip and its marks are drawn over the clear body (the seat view). */
  private stripOver = false
  private figure: SceneObject | null = null
  private figureVisuals: RenderMeshVisual[] = []
  private figureMaterial: Material | null = null
  private driver: SceneObject | null = null
  private sightLineBack: SceneObject | null = null
  private limiter: ((index: number, p: vec3) => vec3) | null = null
  /** Last position of each handle while a tracked hand held it (kept if the hand is lost mid-drag). */
  private lastHeld: vec3[] = []
  private grips: (Grip | null)[] = [null, null]

  onAwake() {
    if (!this.checkInputs()) {
      return
    }
    this.handles = [this.handleA, this.handleB]
    for (const h of this.handles) {
      // Collider first, then the Interactable, then the manipulation (the SIK order).
      const collider = h.createComponent("Physics.ColliderComponent") as ColliderComponent
      const sphere = Shape.createSphereShape()
      sphere.radius = LENS.handleGrabDiameter / 2
      collider.shape = sphere
      collider.fitVisual = false
      const interactable = h.createComponent(Interactable.getTypeName()) as Interactable
      const manipulation = h.createComponent(InteractableManipulation.getTypeName()) as InteractableManipulation
      manipulation.setCanRotate(false)
      manipulation.setCanScale(false)
      this.interactables.push(interactable)
      this.manipulations.push(manipulation)
      const visual = h.getChildrenCount() > 0 ? h.getChild(0) : null
      if (visual) {
        visual.getTransform().setLocalScale(vec3.one().uniformScale(LENS.handleDiameter))
      }
    }
    this.eyeMarker.getTransform().setLocalScale(vec3.one().uniformScale(LENS.eyeMarkerDiameter))
    this.buildFigure()
    this.buildDriver()
    this.sightLineBack = findDescendant(this.getSceneObject(), "SightLineBack")
    this.buildStripMesh()
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private onStart(): void {
    for (let i = 0; i < this.handles.length; i++) {
      const visual = this.handles[i].getChildrenCount() > 0 ? this.handles[i].getChild(0) : null
      const interactable = this.interactables[i]
      const manipulation = this.manipulations[i]
      interactable.onHoverEnter.add(() => this.setHandleHover(visual, true))
      interactable.onHoverExit.add(() => this.setHandleHover(visual, false))
      manipulation.onManipulationStart.add((e) => {
        this.grips[i] = this.gripOn(this.handles[i].getTransform().getWorldPosition(), e.interactors[0])
        this.onHandleGrabbed.invoke()
      })
      manipulation.onManipulationUpdate.add((e) => {
        this.followHand(i, e.interactors[0])
        this.limitHandle(i)
        this.onHandleGrabbed.invoke()
      })
      manipulation.onManipulationEnd.add(() => {
        this.keepIfHandLost(i)
        this.limitHandle(i)
      })
      this.lastHeld.push(this.handles[i].getTransform().getWorldPosition())
    }
    // Late in the frame as well, in case the drag moved a held handle after its update event.
    this.createEvent("LateUpdateEvent").bind(() => {
      for (let i = 0; i < this.manipulations.length; i++) {
        if (this.manipulations[i].isManipulating()) {
          this.keepIfHandLost(i)
          this.limitHandle(i)
        }
      }
    })
    // Metre-mark labels stand on the ground: grey background, like the other floating text.
    const c = LENS.labelBackground
    const names = ["StripEndLabel"]
    for (let k = 1; k <= LENS.stripMarkCount; k++) {
      names.push("StripTickLabel" + k)
    }
    for (const name of names) {
      const o = findDescendant(this.stripMarks, name)
      const t = o ? (o.getComponent("Component.Text") as Text) : null
      if (t) {
        const bg = t.backgroundSettings
        bg.enabled = true
        bg.fill.color = new vec4(c[0], c[1], c[2], c[3])
        const m = LENS.labelBackgroundMargin
        bg.margins = Rect.create(m, m, m, m)
        bg.cornerRadius = m
      }
    }
  }

  /** Where the thing holding a handle has it now: at the fingertip, or `reach` along its ray. Null when it cannot say. */
  private gripPoint(g: {interactor: Interactor; direct: boolean; reach: number}): vec3 | null {
    const from = g.direct ? g.interactor.endPoint : g.interactor.startPoint
    const dir = g.interactor.direction
    if (!from || (!g.direct && !dir)) {
      return null
    }
    return g.direct ? from : from.add(dir.uniformScale(g.reach))
  }

  private gripOn(handle: vec3, interactor: Interactor): Grip | null {
    if (!interactor) {
      return null
    }
    const by = {
      interactor: interactor,
      direct: interactor.activeTargetingMode === TargetingMode.Direct,
      reach: interactor.startPoint ? interactor.startPoint.distance(handle) : 0,
    }
    const at = this.gripPoint(by)
    const filter = new OneEuroFilterVec3({frequency: 60, minCutoff: 2, beta: 0.015, dcutoff: 1})
    return at ? {...by, offset: handle.sub(at), filter: filter, last: handle} : null
  }

  /**
   * A held handle goes exactly where the hand takes it: the point at the hand's
   * reach along its ray (or at the fingertip), moved as the hand moves, with
   * SIK's own smoothing. InteractableManipulation's position is not used: its
   * depth stretch is smoothed by the frame time, unclamped, so in a slow preview
   * (over 1/15 s a frame) the handle swings along the ray with the hand still.
   */
  private followHand(i: number, interactor: Interactor): void {
    let g = this.grips[i]
    if (interactor && g && g.interactor !== interactor) {
      // The other hand took over: from where the handle was.
      g = this.gripOn(g.last, interactor)
      this.grips[i] = g
    }
    if (!g) {
      return
    }
    const at = this.gripPoint(g)
    if (at) {
      g.last = g.filter.filter(at.add(g.offset), getTime())
    }
    this.handles[i].getTransform().setWorldPosition(g.last)
  }

  /**
   * Lost hand mid-drag: while the hand holding handle i is tracked, remember
   * where it is; once that hand is no longer tracked, put the handle back there
   * (it stays where it was last validly held, it does not jump with stale data).
   */
  private keepIfHandLost(i: number): void {
    const t = this.handles[i].getTransform()
    const hand = actingHand(this.interactables[i])
    if (hand === null) {
      this.lastHeld[i] = t.getWorldPosition()
      return
    }
    if (handTracked(hand)) {
      this.lastHeld[i] = t.getWorldPosition()
    } else if (t.getWorldPosition().distance(this.lastHeld[i]) > 1e-3) {
      t.setWorldPosition(this.lastHeld[i])
    }
  }

  /** The hand (if any) holding either handle now. */
  handleHand(): "left" | "right" | null {
    for (const it of this.interactables) {
      const h = actingHand(it)
      if (h) {
        return h
      }
    }
    return null
  }

  /**
   * Where a held handle may go: given the handle index (0 = handleA) and the
   * world point the hand put it at, returns the nearest allowed point (set by
   * the main controller, which knows the stand-in and the eye).
   */
  setHandleLimiter(fn: (index: number, p: vec3) => vec3): void {
    this.limiter = fn
  }

  private limitHandle(i: number): void {
    if (!this.limiter) {
      return
    }
    const t = this.handles[i].getTransform()
    const p = t.getWorldPosition()
    const q = this.limiter(i, p)
    if (q.distance(p) > 1e-3) {
      t.setWorldPosition(q)
    }
  }

  private checkInputs(): boolean {
    const missing: string[] = []
    if (isNull(this.eyeMarker)) missing.push("eyeMarker")
    if (isNull(this.eyeStalk)) missing.push("eyeStalk")
    if (isNull(this.edgeLine)) missing.push("edgeLine")
    if (isNull(this.handleA)) missing.push("handleA")
    if (isNull(this.handleB)) missing.push("handleB")
    if (isNull(this.sightLine)) missing.push("sightLine")
    if (isNull(this.sightLineFar)) missing.push("sightLineFar")
    if (isNull(this.hiddenStrip)) missing.push("hiddenStrip")
    if (isNull(this.myHeightMark)) missing.push("myHeightMark")
    if (isNull(this.ageRuler)) missing.push("ageRuler")
    if (isNull(this.stripMarks)) missing.push("stripMarks")
    if (isNull(this.heightMarker)) missing.push("heightMarker")
    if (missing.length > 0) {
      print("[OverTheBonnet] OverlayVisuals: inputs not wired: " + missing.join(", "))
      return false
    }
    return true
  }

  private setHandleHover(visual: SceneObject | null, on: boolean): void {
    if (!visual) {
      return
    }
    const s = LENS.handleDiameter * (on ? LENS.handleHoverScale : 1)
    visual.getTransform().setLocalScale(vec3.one().uniformScale(s))
  }

  private buildStripMesh(): void {
    const mb = new MeshBuilder([
      {name: "position", components: 3},
      {name: "normal", components: 3},
      {name: "texture0", components: 2},
    ])
    mb.topology = MeshTopology.Triangles
    mb.indexType = MeshIndexType.UInt16
    // prettier-ignore
    mb.appendVerticesInterleaved([
      0, 0, 0, 0, 1, 0, 0, 0,
      1, 0, 0, 0, 1, 0, 1, 0,
      1, 0, 1, 0, 1, 0, 1, 1,
      0, 0, 1, 0, 1, 0, 0, 1,
    ])
    mb.appendIndices([0, 1, 2, 0, 2, 3])
    mb.updateMesh()
    this.stripBuilder = mb
    const rmv = this.hiddenStrip.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    if (rmv) {
      rmv.mesh = mb.getMesh()
    }
  }

  // ---- vehicle markers (shown once a vehicle is chosen) ----

  setVehicleMarkersVisible(on: boolean): void {
    this.eyeMarker.enabled = on
    if (!on) {
      this.eyeStalk.enabled = false
    }
    this.edgeLine.enabled = on
    this.handleA.enabled = on
    this.handleB.enabled = on
  }

  setEye(p: vec3): void {
    this.eyeMarker.getTransform().setWorldPosition(p)
  }

  /**
   * The eye dot is drawn only while the driver, whose eyes stand in for it, is not (the head within driverHideDistance);
   * it shrinks as the head comes near it, to nothing at eyeMarkerFadeTo (the dot stays where it is).
   */
  fadeEyeNear(head: vec3): void {
    const t = this.eyeMarker.getTransform()
    const d = head.distance(t.getWorldPosition())
    const near = Math.max(0, Math.min(1, (d - LENS.eyeMarkerFadeTo) / (LENS.eyeMarkerFadeFrom - LENS.eyeMarkerFadeTo)))
    const k = d <= LENS.driverHideDistance ? near : 0
    const visual = this.eyeMarker.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    if (visual && visual.enabled !== k > 0) {
      visual.enabled = k > 0
    }
    if (k > 0) {
      t.setLocalScale(vec3.one().uniformScale(LENS.eyeMarkerDiameter * k))
    }
  }

  /**
   * The driver's parts: a person driverHeight tall, the eye point on the front of the head; their own copy of the eye
   * dot's material, dimmer. The two eyes and their pupils sit on the front of the head, their middles exactly at the
   * eye point's height (driver-local y 0), so they cross the bonnet's edge as the sight line does.
   */
  private buildDriver(): void {
    const driver = findDescendant(this.getSceneObject(), "Driver")
    const head = driver ? findDescendant(driver, "DriverHead") : null
    const body = driver ? findDescendant(driver, "DriverBody") : null
    const eye = this.eyeMarker.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    if (!head || !body || !eye) {
      print("[OverTheBonnet] OverlayVisuals: no Driver with its DriverHead and DriverBody")
      return
    }
    this.driver = driver
    const m = eye.mainMaterial.clone()
    const c = m.mainPass.baseColor
    m.mainPass.baseColor = new vec4(c.x * LENS.driverTint, c.y * LENS.driverTint, c.z * LENS.driverTint, c.w)
    const parts = [head]
    for (let i = 0; i < body.getChildrenCount(); i++) {
      parts.push(body.getChild(i))
    }
    for (const o of parts) {
      const rmv = o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
      if (rmv) {
        rmv.mainMaterial = m
      }
    }
    // Driver-local: the eye point at the origin, +Z the way they look. The head's middle is at eye level.
    const size = this.figureHeadSize(LENS.driverHeight)
    const back = -size / 2
    head.getTransform().setLocalPosition(new vec3(0, 0, back))
    head.getTransform().setLocalScale(vec3.one().uniformScale(size))
    const width = LENS.figureBodyBase + LENS.figureBodyShare * LENS.driverHeight
    body.getTransform().setLocalPosition(new vec3(0, size / 2 - LENS.driverHeight, back))
    body.getTransform().setLocalScale(new vec3(width, LENS.driverHeight - size, width))
    const paint = (color: number[]): Material => {
      const copy = eye.mainMaterial.clone()
      copy.mainPass.baseColor = new vec4(color[0], color[1], color[2], color[3])
      return copy
    }
    const white = paint(LENS.driverEyeColor)
    const pupil = paint(LENS.driverPupilColor)
    const [w, h, deep] = LENS.driverEyeSize
    const across = LENS.driverEyeSpacing / 2
    const turn = Math.asin(Math.min(1, across / (size / 2)))
    for (const [name, side] of [["L", -1], ["R", 1]] as [string, number][]) {
      // On the head's surface, facing out of it; the pupil a little further out, looking ahead.
      const at = new vec3(side * across, 0, back + (size / 2) * Math.cos(turn))
      const rot = quat.angleAxis(side * turn, vec3.up())
      const out = rot.multiplyVec3(vec3.forward())
      for (const [part, material, scale, off] of [
        ["DriverRim" + name, pupil, new vec3(w + 2 * LENS.driverEyeRim, h + 2 * LENS.driverEyeRim, deep / 2), 0],
        ["DriverEye" + name, white, new vec3(w, h, deep), 0],
        ["DriverPupil" + name, pupil, new vec3(LENS.driverPupilSize, LENS.driverPupilSize, deep / 2), deep / 2 - 0.2],
      ] as [string, Material, vec3, number][]) {
        const o = findDescendant(driver, part)
        const rmv = o ? (o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
        if (!o || !rmv) {
          print("[OverTheBonnet] OverlayVisuals: missing part " + part)
          continue
        }
        rmv.mainMaterial = material
        const t = o.getTransform()
        t.setLocalPosition(at.add(out.uniformScale(off)))
        t.setLocalRotation(rot)
        t.setLocalScale(scale)
      }
    }
  }

  /** The driver at the eye point in use, looking along `facing` (horizontal, out of the vehicle's front). */
  setDriver(eye: vec3, facing: vec3, visible: boolean): void {
    if (!this.driver) {
      return
    }
    if (this.driver.enabled !== visible) {
      this.driver.enabled = visible
    }
    if (visible) {
      const t = this.driver.getTransform()
      t.setWorldPosition(eye)
      t.setWorldRotation(yawTowards(facing))
    }
  }

  /** Thin upright stalk from the eye marker to its raised label (hidden when the label sits just above the dot). */
  setEyeStalk(from: vec3, to: vec3, visible: boolean): void {
    this.eyeStalk.enabled = visible
    if (visible) {
      this.drawSegment(this.eyeStalk, from, to, LENS.stalkThickness)
    }
  }

  /** World positions of the two edge ends (the handles). */
  getEdgeEnds(): vec3[] {
    return [this.handleA.getTransform().getWorldPosition(), this.handleB.getTransform().getWorldPosition()]
  }

  /** Put the handles back on given points (published positions). */
  setEdgeEnds(a: vec3, b: vec3): void {
    this.handleA.getTransform().setWorldPosition(a)
    this.handleB.getTransform().setWorldPosition(b)
    this.drawEdge(a, b)
  }

  isHandleHeld(): boolean {
    for (const m of this.manipulations) {
      if (m.isManipulating()) {
        return true
      }
    }
    return false
  }

  drawEdge(a: vec3, b: vec3): void {
    this.drawSegment(this.edgeLine, a, b, LENS.edgeThickness)
  }

  // ---- in-front overlays ----

  /** `strip`: the hidden strip with its marks and its mark on the ground (the seat view shows those alone). */
  setOverlaysVisible(on: boolean, strip: boolean = on): void {
    this.setBackVisible(on)
    this.sightLine.enabled = on
    this.sightLineFar.enabled = on
    this.hiddenStrip.enabled = strip
    this.myHeightMark.enabled = strip
    this.ageRuler.enabled = on
    this.stripMarks.enabled = strip
    this.setStripOver(strip && !on)
  }

  /**
   * From the seat the strip and its marks are drawn after the clear body, then their labels and the figure; the
   * dashboard and the wheel come after all of them (they are nearer the eye and stand in front of them).
   */
  private setStripOver(on: boolean): void {
    if (this.stripOver === on) {
      return
    }
    this.stripOver = on
    const order = (o: SceneObject | null, front: number, seat: number): void => {
      const v = o ? (o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
      if (v) {
        v.setRenderOrder(on ? seat : front)
      }
    }
    order(this.hiddenStrip, STRIP_ORDER, STRIP_ORDER_SEAT)
    order(this.myHeightMark, STRIP_MARK_ORDER, STRIP_ORDER_SEAT - 1)
    for (let i = 1; i <= LENS.stripMarkCount; i++) {
      order(findDescendant(this.stripMarks, "StripTick" + i), STRIP_MARK_ORDER, STRIP_ORDER_SEAT - 1)
    }
    const labels: string[] = ["StripEndLabel"]
    for (let i = 1; i <= LENS.stripMarkCount; i++) {
      labels.push("StripTickLabel" + i)
    }
    for (const name of labels) {
      const o = findDescendant(this.stripMarks, name)
      const t = o ? (o.getComponent("Component.Text") as Text) : null
      if (t) {
        t.setRenderOrder(on ? STRIP_LABEL_ORDER_SEAT : STRIP_LABEL_ORDER)
      }
    }
    for (const v of this.figureVisuals) {
      v.setRenderOrder(on ? FIGURE_ORDER_SEAT : FIGURE_ORDER)
    }
  }

  /** The figure's head, cm across, for a figure this tall. */
  figureHeadSize(height: number): number {
    return Math.min(LENS.figureHeadBase + LENS.figureHeadShare * height, LENS.figureHeadMax * height)
  }

  /** Half the figure's width (cm) at its widest within `depth` cm of the top of its head, for a figure this tall. */
  figureHalfWidth(height: number, depth: number): number {
    const headSize = this.figureHeadSize(height)
    const [shoulder, shoulderY] = LENS.figureShoulder
    const [hand, handY] = LENS.figureHand
    const y = 1 - (depth - headSize) / Math.max(1, height - headSize)
    const k = Math.max(0, Math.min(1, (shoulderY - y) / (shoulderY - handY)))
    const body = (shoulder + (hand - shoulder) * k) * (LENS.figureBodyBase + LENS.figureBodyShare * height)
    return Math.max(headSize / 2, body)
  }

  /**
   * The figure's parts take their own copy of their authored material (coloured by setMarker). It is hidden by
   * what is in front of it (depth test: the solid bonnet) but writes no depth itself, so the tag's plates, texts
   * and buttons, drawn after it, stay readable when the wearer stands behind it.
   */
  private buildFigure(): void {
    const figure = findDescendant(this.heightMarker, "MarkerFigure")
    if (!figure) {
      print("[OverTheBonnet] OverlayVisuals: no MarkerFigure under the marker")
      return
    }
    this.figure = figure
    const c = LENS.figureColor
    let shared: Material | null = null
    const paint = (o: SceneObject): void => {
      const rmv = o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
      if (rmv) {
        if (!shared) {
          shared = rmv.mainMaterial.clone()
          shared.mainPass.baseColor = new vec4(c[0], c[1], c[2], c[3])
          shared.mainPass.depthWrite = false
          this.figureMaterial = shared
        }
        rmv.mainMaterial = shared
        this.figureVisuals.push(rmv)
      }
      for (let i = 0; i < o.getChildrenCount(); i++) {
        paint(o.getChild(i))
      }
    }
    paint(figure)
  }

  /**
   * The marker: a plain standing figure on the floor point `base`, facing `facing` (horizontal), the top of
   * its head at `height` cm (so nothing of it shows above a line it is under). The head grows less than the
   * height (figureHeadBase + figureHeadShare), so a low marker is a toddler and a tall one simply taller.
   * `near`: the wearer stands at it (their head is inside it), so it is not drawn until they step away.
   * `color`: its answer's colour, the bar of its plate.
   */
  setMarker(
    base: vec3,
    height: number,
    visible: boolean,
    facing: vec3 = vec3.forward(),
    near: boolean = false,
    color: vec4 | null = null,
  ): void {
    if (this.heightMarker.enabled !== visible) {
      this.heightMarker.enabled = visible
    }
    if (!visible || !this.figure) {
      return
    }
    if (color && this.figureMaterial) {
      this.figureMaterial.mainPass.baseColor = color
    }
    for (const rmv of this.figureVisuals) {
      if (rmv.enabled === near) {
        rmv.enabled = !near
      }
    }
    const t = this.figure.getTransform()
    t.setWorldPosition(base)
    t.setWorldRotation(yawTowards(facing))
    t.setWorldScale(vec3.one())
    const headSize = this.figureHeadSize(height)
    const head = findDescendant(this.figure, "FigureHead")
    if (head) {
      head.getTransform().setLocalPosition(new vec3(0, height - headSize / 2, 0))
      head.getTransform().setLocalScale(vec3.one().uniformScale(headSize))
    }
    const body = findDescendant(this.figure, "FigureBody")
    if (body) {
      const width = LENS.figureBodyBase + LENS.figureBodyShare * height
      body.getTransform().setLocalPosition(vec3.zero())
      body.getTransform().setLocalScale(new vec3(width, Math.max(0.1, height - headSize), width))
    }
  }

  /**
   * Metre marks on the hidden strip: a tick across the strip every
   * stripMarkSpacing cm in front of the edge (from the edge foot nearA -> nearB,
   * out along `forward`), and an upright "N m" label at `labelAlong` cm along
   * the edge from nearA, facing the wearer and growing with distance like the
   * other floating labels. `upTo`: only the marks on a strip this long (and no label close to its end).
   */
  setStripMarks(
    nearA: vec3,
    nearB: vec3,
    forward: vec3,
    labelAlong: number,
    camera: vec3,
    upTo: number = Infinity,
  ): void {
    const ab = nearB.sub(nearA)
    const along = ab.length > 1e-3 ? ab.normalize() : vec3.right()
    const lift = new vec3(0, LENS.groundLift + 0.2, 0)
    for (let i = 1; i <= LENS.stripMarkCount; i++) {
      const far = i * LENS.stripMarkSpacing
      const out = forward.uniformScale(far)
      const tick = findDescendant(this.stripMarks, "StripTick" + i)
      if (tick) {
        this.enable(tick, far < upTo)
        this.drawSegment(tick, nearA.add(out).add(lift), nearB.add(out).add(lift), LENS.stripTickThickness)
      }
      const label = findDescendant(this.stripMarks, "StripTickLabel" + i)
      if (label) {
        this.enable(label, far <= upTo - LENS.seatStripEndClear || !isFinite(upTo))
        this.standOnGround(label, nearA.add(along.uniformScale(labelAlong)).add(out), camera)
      }
    }
  }

  /**
   * The far end of the strip as the driver's seat shows it: a line across it on the ground, where that thing first
   * shows, and a label of its own on that line, `labelAlong` cm along it. Empty text: no line and no label.
   */
  setStripEnd(farA: vec3, farB: vec3, text: string, labelAlong: number, camera: vec3): void {
    const label = findDescendant(this.stripMarks, "StripEndLabel")
    const on = text.length > 0
    if (label) {
      this.enable(label, on)
      const t = label.getComponent("Component.Text") as Text
      if (on && t.text !== text) {
        t.text = text
      }
    }
    if (!on) {
      return
    }
    const lift = new vec3(0, LENS.groundLift + 0.2, 0)
    this.drawSegment(this.myHeightMark, farA.add(lift), farB.add(lift), LENS.seatStripEndThickness)
    const ab = farB.sub(farA)
    const along = ab.length > 1e-3 ? ab.normalize() : vec3.right()
    if (label) {
      this.standOnGround(label, farA.add(along.uniformScale(labelAlong)), camera)
    }
  }

  /** A strip label stands on the ground just clear of its mark, facing the wearer, growing with distance. */
  private standOnGround(label: SceneObject, foot: vec3, camera: vec3): void {
    const k = Math.min(LENS.labelMaxScale, Math.max(1, camera.distance(foot) / LENS.labelReadDistance))
    const pos = foot.add(new vec3(0, LENS.groundLift + LENS.stripLabelLift + LENS.stripLabelHalfHeight * k, 0))
    const t = label.getTransform()
    t.setWorldPosition(pos)
    const dir = new vec3(camera.x - pos.x, 0, camera.z - pos.z)
    if (dir.length > 1e-3) {
      t.setWorldRotation(quat.angleAxis(Math.atan2(dir.x, dir.z), vec3.up()))
    }
    t.setWorldScale(vec3.one().uniformScale(k))
  }

  private enable(o: SceneObject, on: boolean): void {
    if (o.enabled !== on) {
      o.enabled = on
    }
  }

  /**
   * Sight line from `from` (the eye) to `to` (where it meets the ground). It is
   * drawn in two pieces with a gap of `gap` cm (horizontal) either side of the
   * head, so a line passing right by the head does not fill the view with its
   * own thickness. gap = 0 draws it whole. Its stretch from the eye to `edge`
   * (the point on the bonnet edge it passes over) is SightLineBack, drawn before
   * the rest so that a solid bonnet can hide it; it starts lineEyeGap in front of
   * the driver's eyes, so it never lies over them.
   */
  setSightLine(
    from: vec3,
    to: vec3,
    head: vec3,
    gap: number,
    edge: vec3 | null = null,
    thickness: number = LENS.lineThickness,
  ): void {
    const d = to.sub(from)
    const len = Math.hypot(d.x, d.z)
    const at = (p: number): vec3 => from.add(d.uniformScale(p / len))
    const whole = gap <= 0 || len < 1e-3
    const t = whole ? 0 : ((head.x - from.x) * d.x + (head.z - from.z) * d.z) / len
    const nearEnd = whole ? len : Math.min(len, t - gap)
    const farStart = whole ? len : Math.max(0, t + gap)
    // How far along (horizontally) the edge is: the back stretch ends there.
    const split = !edge || len < 1e-3 ? 0 : Math.max(0, ((edge.x - from.x) * d.x + (edge.z - from.z) * d.z) / len)
    const backEnd = Math.min(split, nearEnd)
    const backStart = LENS.lineEyeGap
    this.setBackVisible(backEnd > backStart)
    if (backEnd > backStart && this.sightLineBack) {
      this.drawSegment(this.sightLineBack, at(backStart), at(backEnd), thickness)
    }
    if (whole && split === 0) {
      this.drawSegment(this.sightLine, from, to, thickness)
      this.sightLineFar.enabled = false
      return
    }
    this.sightLine.enabled = nearEnd > split
    if (nearEnd > split) {
      this.drawSegment(this.sightLine, at(split), at(nearEnd), thickness)
    }
    this.sightLineFar.enabled = farStart < len
    if (farStart < len) {
      this.drawSegment(this.sightLineFar, at(farStart), to, thickness)
    }
  }

  /** No line: past an end of the edge the Lens has no answer (setOverlaysVisible puts it back). */
  hideSightLine(): void {
    this.setBackVisible(false)
    this.sightLine.enabled = false
    this.sightLineFar.enabled = false
  }

  private setBackVisible(on: boolean): void {
    if (this.sightLineBack && this.sightLineBack.enabled !== on) {
      this.sightLineBack.enabled = on
    }
  }

  /** corners: near A, near B, far B, far A (world, on the ground). */
  setHiddenStrip(corners: vec3[]): void {
    if (!this.stripBuilder || corners.length !== 4) {
      return
    }
    const uv = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]
    for (let i = 0; i < 4; i++) {
      const c = corners[i]
      this.stripBuilder.setVertexInterleaved(i, [c.x, c.y + LENS.groundLift, c.z, 0, 1, 0, uv[i][0], uv[i][1]])
    }
    this.stripBuilder.updateMesh()
  }

  /** Short line on the ground across the sight direction. */
  setMyHeightMark(p: vec3, sightDir: vec3, visible: boolean): void {
    this.myHeightMark.enabled = visible
    if (!visible) {
      return
    }
    const flat = new vec3(sightDir.x, 0, sightDir.z)
    const t = this.myHeightMark.getTransform()
    t.setWorldPosition(new vec3(p.x, p.y + LENS.groundLift, p.z))
    t.setWorldRotation(flat.length > 1e-4 ? quat.rotationFromTo(vec3.forward(), flat.normalize()) : quat.quatIdentity())
    t.setWorldScale(new vec3(LENS.markLength, 0.8, LENS.markDepth))
  }

  /**
   * Slim upright ruler on the bonnet front, beside the state tag. `base` is the
   * ground point, `facing` the horizontal direction the ruler faces (out of the
   * vehicle). Heights stay true; only the age label grows by `labelScale`.
   */
  setRuler(
    base: vec3,
    facing: vec3,
    ageHeight: number,
    labelScale: number,
    labelOutside: boolean = false,
    labelBelow: boolean = false,
    tickInner: number = LENS.ageTickLength / 2,
  ): void {
    const t = this.ageRuler.getTransform()
    t.setWorldPosition(base)
    const flat = new vec3(facing.x, 0, facing.z)
    t.setWorldRotation(flat.length > 1e-4 ? quat.rotationFromTo(vec3.forward(), flat.normalize()) : quat.quatIdentity())
    this.placeLocal("AgeRulerBar", new vec3(0, LENS.rulerHeight / 2, 0), new vec3(0.8, LENS.rulerHeight, 0.8))
    this.placeLocal("AgeRulerTick50", new vec3(LENS.rulerTickLength / 2, 50, 0), new vec3(LENS.rulerTickLength, 0.4, 0.4))
    this.placeLocal("AgeRulerTick100", new vec3(LENS.rulerTickLength / 2, 100, 0), new vec3(LENS.rulerTickLength, 0.4, 0.4))
    const tick150 = findDescendant(this.ageRuler, "AgeRulerTick150")
    if (tick150) {
      tick150.enabled = LENS.rulerHeight >= 150
    }
    this.placeLocal("AgeRulerTick150", new vec3(LENS.rulerTickLength / 2, 150, 0), new vec3(LENS.rulerTickLength, 0.4, 0.4))
    // The age tick reaches tickInner towards the tag (short when the tag or its buttons are at that height) and
    // half its length outwards.
    const outer = LENS.ageTickLength / 2
    this.placeLocal("AgeMarkTick", new vec3((outer - tickInner) / 2, ageHeight, 0), new vec3(outer + tickInner, 1, 1))
    const label = findDescendant(this.ageRuler, "AgeMarkLabel")
    if (label) {
      const lt = label.getTransform()
      // Left of the bar (towards the tag, inside the view), just above the tick, or just below it
      // when the tag or its buttons reach that height; on the outer side only when both are taken.
      const side = labelOutside ? 1 : -1
      const dy = (1 + 2.6 * labelScale) * (labelBelow && !labelOutside ? -1 : 1)
      // Its plate (labelBackgroundMargin wider than the text) stands 0.5 cm clear of the 0.8 cm bar.
      const x = (LENS.ageLabelHalfWidth + LENS.labelBackgroundMargin) * labelScale + 0.9
      lt.setLocalPosition(new vec3(side * x, ageHeight + dy, 0))
      lt.setLocalRotation(quat.quatIdentity())
      lt.setLocalScale(vec3.one().uniformScale(labelScale))
    }
  }

  private placeLocal(name: string, pos: vec3, scale: vec3): void {
    const o = findDescendant(this.ageRuler, name)
    if (!o) {
      return
    }
    const t = o.getTransform()
    t.setLocalPosition(pos)
    t.setLocalScale(scale)
    t.setLocalRotation(quat.quatIdentity())
  }

  /** Draw a unit box stretched from a to b. */
  private drawSegment(obj: SceneObject, a: vec3, b: vec3, thickness: number): void {
    const d = b.sub(a)
    const len = d.length
    const t = obj.getTransform()
    t.setWorldPosition(a.add(b).uniformScale(0.5))
    t.setWorldRotation(len > 1e-4 ? quat.rotationFromTo(vec3.forward(), d.normalize()) : quat.quatIdentity())
    t.setWorldScale(new vec3(thickness, thickness, Math.max(len, 0.01)))
  }
}
