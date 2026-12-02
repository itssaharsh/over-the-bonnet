/**
 * SeatDressing — what makes the seat read as a driver's seat: a steering wheel's
 * rim straight ahead of the driver, a dashboard strip well under the line of sight to the
 * bonnet edge (a deep band of bonnet between the two) with a plain dashboard face under it,
 * and two windscreen pillars at the sides.
 *
 * Owns: the authored parts under SeatDressing (shown only at the driver's eye point) and
 * SeatWheel (always there: from in front it stands before the driver's chest, drawn before the
 * driver and the clear glass and hidden by the solid bonnet like them).
 * Dressing only: no part of the sight-line model. Each part has one fixed place,
 * worked out from the eye point and the edge in use and nothing else, so nothing moves
 * or opens when a figure is left or shows. The strip, the face and the pillars keep clear of every
 * line from that eye to the edge, and stand further from it than the buttons and the seat
 * sentence. At the seat the face, the strip and the wheel are solid, also while "Hold to see through the
 * bonnet" is held (only the bonnet goes see-through), and are drawn after the body, the hidden strip, its
 * labels and the figure (they are nearer the eye than all of those) and before the buttons; none of them is
 * cut by depth nor writes it. The face covers what the solid body covers as seen from the eye, and no more.
 * Holds no vehicle number: sizes are LensDefaults' angles as seen from the eye.
 */
import {LENS} from "./LensDefaults"
import {findDescendant, flatMesh, ring} from "./SceneUtil"

const DEG = 180 / Math.PI
const tan = (deg: number): number => Math.tan(deg / DEG)
/**
 * Render orders at the seat: the face, then the strip and the wheel (which never overlap: the wheel's top is
 * seatGapMargin under the strip's bottom); after the hidden strip (6), its labels (7) and the figure (8 while the strip
 * shows, else 10: then the solid body hides it wherever the face is) and before the buttons (12). The wheel elsewhere:
 * just after the bonnet.
 */
const FACE_ORDER = 9
const DASH_ORDER = 11
const WHEEL_ORDER_SEAT = 11
const WHEEL_ORDER_OUTSIDE = -59
/** The face reaches this far under level (degrees, as seen from the eye), and its lower corners never further out than this (times the distance). */
const FACE_BOTTOM = 65
const FACE_MAX_OUT = 20

export class SeatDressing {
  private root: SceneObject
  private wheel: SceneObject | null
  private dash: SceneObject | null
  private face: SceneObject | null
  private pillars: SceneObject[] = []
  /** The eye point placed from, and the vehicle's horizontal axes there. */
  private eye: vec3 = vec3.zero()
  private forward: vec3 = vec3.forward()
  private right: vec3 = vec3.right()
  /** What the parts stand for now (nothing is placed again until it changes). */
  private ends: vec3[] = []
  private faceStale = false
  private atSeat: boolean | null = null
  /** The dashboard's top, degrees under level straight ahead, and the body's outline there and at the face's bottom. */
  private dashTop: number = LENS.seatDashTop
  private outlineTop: vec3[] = []
  private outlineLow: vec3[] = []

  constructor(root: SceneObject) {
    this.root = root
    this.wheel = this.part("SeatWheel", LENS.seatWheelColor, root.getParent())
    this.dash = this.part("SeatDash", LENS.seatDashColor)
    this.face = this.part("SeatFace", LENS.seatFaceColor)
    for (const n of ["SeatPillarL", "SeatPillarR"]) {
      const o = this.part(n, LENS.seatPillarColor)
      if (o) {
        this.pillars.push(o)
      }
    }
    const rim = this.visual(this.wheel)
    if (rim) {
      rim.mesh = ring(1 - LENS.seatWheelRim / LENS.seatWheelRadius)
      rim.mainMaterial.mainPass.twoSided = true
    }
    const face = this.visual(this.face)
    if (face) {
      face.mainMaterial.mainPass.twoSided = true
      face.mainMaterial.mainPass.depthTest = false
      face.mainMaterial.mainPass.depthWrite = false
      face.setRenderOrder(FACE_ORDER)
    }
    // (the strip stands inside the solid body where the bonnet is high: it is not cut by its depth)
    const dash = this.visual(this.dash)
    if (dash) {
      dash.mainMaterial.mainPass.depthTest = false
      dash.mainMaterial.mainPass.depthWrite = false
      dash.setRenderOrder(DASH_ORDER)
    }
    this.show(false)
  }

  /** At the seat: everything; elsewhere the wheel alone, as it stands in the vehicle (depth tested, hiding the driver's chest behind it). */
  show(on: boolean): void {
    if (this.atSeat === on) {
      return
    }
    this.atSeat = on
    this.root.enabled = on
    const rim = this.visual(this.wheel)
    if (rim) {
      rim.mainMaterial.mainPass.depthTest = !on
      rim.mainMaterial.mainPass.depthWrite = !on
      rim.setRenderOrder(on ? WHEEL_ORDER_SEAT : WHEEL_ORDER_OUTSIDE)
    }
  }

  /** The wheel is off while the wearer, switched in the seat, is on the way to the other driver's eye height (it would be up against their face). */
  setWheel(on: boolean): void {
    if (this.wheel && this.wheel.enabled !== on) {
      this.wheel.enabled = on
    }
  }

  /** Places everything as seen from `eye`, the vehicle facing `forward` (level). `ends`: the bonnet edge's two ends. */
  place(eye: vec3, forward: vec3, ends: vec3[]): void {
    const was = [this.eye, this.forward].concat(this.ends)
    const moved = [eye, forward].concat(ends).some((p, i) => i >= was.length || p.distance(was[i]) > 1e-4)
    if (moved) {
      this.ends = ends
      this.faceStale = true
      this.placeParts(eye, forward, ends)
    }
    if (this.faceStale && this.atSeat) {
      this.faceStale = false
      this.placeFace()
    }
  }

  /** The edge's two ends, the left one first. */
  private leftRight(): vec3[] {
    const [a, b] = this.ends
    return this.bearing(a) <= this.bearing(b) ? [a, b] : [b, a]
  }

  private placeParts(eye: vec3, forward: vec3, ends: vec3[]): void {
    this.eye = eye
    this.forward = forward
    this.right = forward.cross(vec3.up())
    const [a, b] = this.leftRight()
    let edge = 90
    for (let i = 0; i <= 8; i++) {
      edge = Math.min(edge, this.up(vec3.lerp(a, b, i / 8)))
    }
    this.dashTop = Math.max(LENS.seatDashTop, LENS.seatDashClear - edge)
    this.placeOutline()
    this.placeDash()
    this.placeWheel()
    this.placePillars([a, b])
  }

  /** The strip, level, along the outline's top: its far top edge there, so its top is dashTop under level straight ahead. */
  private placeDash(): void {
    if (!this.dash) {
      return
    }
    const [p, q] = this.outlineTop
    const tall = LENS.seatDashDistance * tan(LENS.seatDashHeight)
    const deep = LENS.seatDashDepth
    const out = vec3.up().cross(q.sub(p).normalize()).normalize()
    const toEye = out.dot(this.forward) >= 0 ? out.uniformScale(-1) : out
    const shift = toEye.uniformScale(deep / 2).add(new vec3(0, -tall / 2, 0))
    this.box(this.dash, p.add(shift), q.add(shift), deep, tall)
  }

  /** The edge's two ends brought along their lines of sight to the strip's distance. */
  private atDash([a, b]: vec3[]): vec3[] {
    const k = LENS.seatDashDistance / Math.max(1, (a.add(b).uniformScale(0.5).sub(this.eye)).dot(this.forward))
    return [a, b].map((p) => this.eye.add(p.sub(this.eye).uniformScale(k)))
  }

  /**
   * The body's outline as the eye sees it, at the dashboard's top and at the face's bottom: its two sides run straight
   * back from the edge's ends, so they seem to come from the point level ahead of the eye (seatDashDistance ahead).
   */
  private placeOutline(): void {
    const D = LENS.seatDashDistance
    const [p, q] = this.atDash(this.leftRight())
    const out = vec3.up().cross(q.sub(p).normalize()).normalize()
    const n = out.dot(this.forward) >= 0 ? out : out.uniformScale(-1)
    const level = this.eye.add(n.uniformScale(D / Math.max(0.2, n.dot(this.forward))))
    const at = (end: vec3, drop: number): vec3 => {
      const dir = end.sub(level)
      const s = Math.min(drop / Math.max(1e-3, -dir.y), (FACE_MAX_OUT * D) / Math.max(1, dir.length))
      const o = level.add(dir.uniformScale(s))
      return new vec3(o.x, this.eye.y - drop, o.z)
    }
    this.outlineTop = [p, q].map((end) => at(end, D * tan(this.dashTop)))
    this.outlineLow = [p, q].map((end) => at(end, D * tan(FACE_BOTTOM)))
  }

  /** The dashboard face: from just under the strip's top (it is drawn under the strip) down and out along the body's outline. */
  private placeFace(): void {
    const visual = this.visual(this.face)
    if (!this.face || !visual || this.outlineTop.length !== 2) {
      return
    }
    const top = this.outlineTop.map((p) => p.add(new vec3(0, -0.1, 0)))
    const low = this.outlineLow
    const x = top[1].sub(top[0]).normalize()
    // In the face's own frame: along the strip, up across it, out of it; its middle under the strip's.
    const z = x.cross(vec3.up()).normalize()
    const y = z.cross(x)
    const mid = top[0].add(top[1]).uniformScale(0.5)
    const verts: number[] = []
    for (const v of [top[0], top[1], low[1], low[0]]) {
      const d = v.sub(mid)
      verts.push(d.dot(x), d.dot(y), d.dot(z), 0, 0, 1, 0, 0)
    }
    visual.mesh = flatMesh(verts, [0, 1, 2, 0, 2, 3])
    const t = this.face.getTransform()
    t.setWorldPosition(mid)
    t.setWorldRotation(quat.lookAt(z, y))
    t.setWorldScale(vec3.one())
  }

  /** Straight ahead, facing the eye, so its rim is a true circle as seen from it; its top under the strip's bottom. */
  private placeWheel(): void {
    if (!this.wheel) {
      return
    }
    const R = LENS.seatWheelRadius
    const up = Math.min(-LENS.seatWheelTop, -(this.dashTop + LENS.seatDashHeight + LENS.seatGapMargin)) - R
    const c = this.point(0, Math.max(up, -80), LENS.seatWheelDistance)
    const t = this.wheel.getTransform()
    t.setWorldPosition(c)
    t.setWorldRotation(quat.lookAt(this.eye.sub(c).normalize(), vec3.up()))
    t.setWorldScale(vec3.one().uniformScale(c.distance(this.eye) * tan(R)))
  }

  /** Both as far out as the wider needs: past each end of the edge, at that end's own height, where the pillar has leant in. */
  private placePillars(clearOf: vec3[]): void {
    const lean = (p: vec3): number =>
      (LENS.seatPillarLean * (this.up(p) - LENS.seatPillarFrom)) / (LENS.seatPillarTo - LENS.seatPillarFrom)
    const past = clearOf.map((p) => Math.abs(this.bearing(p)) + LENS.seatPillarEndClear + lean(p))
    const foot = Math.max(LENS.seatPillarBearing, ...past)
    for (let i = 0; i < this.pillars.length; i++) {
      const side = i === 0 ? -1 : 1
      const D = LENS.seatPillarDistance
      const p = this.point(side * foot, LENS.seatPillarFrom, D)
      const q = this.point(side * (foot - LENS.seatPillarLean), LENS.seatPillarTo, D)
      this.box(this.pillars[i], p, q, LENS.seatPillarThickness, LENS.seatPillarThickness)
    }
  }

  /** Degrees to the right of the vehicle's forward, as seen from the eye. */
  private bearing(p: vec3): number {
    const v = p.sub(this.eye)
    return Math.atan2(v.dot(this.right), v.dot(this.forward)) * DEG
  }

  /** Level distance from the eye. */
  private level(p: vec3): number {
    return Math.hypot(p.x - this.eye.x, p.z - this.eye.z)
  }

  /** Degrees above level, as seen from the eye. */
  private up(p: vec3): number {
    return Math.atan2(p.y - this.eye.y, this.level(p)) * DEG
  }

  /** The point at this bearing and height (degrees from the eye), `distance` away measured level. */
  private point(bearing: number, up: number, distance: number): vec3 {
    const dir = this.forward
      .uniformScale(Math.cos(bearing / DEG))
      .add(this.right.uniformScale(Math.sin(bearing / DEG)))
    return this.eye.add(dir.uniformScale(distance)).add(new vec3(0, distance * tan(up), 0))
  }

  /** A unit box stretched from a to b, `deep` thick away from the eye and `tall` across. */
  private box(o: SceneObject, a: vec3, b: vec3, deep: number, tall: number): void {
    const d = b.sub(a)
    const t = o.getTransform()
    t.setWorldPosition(a.add(b).uniformScale(0.5))
    t.setWorldRotation(d.length > 1e-4 ? quat.lookAt(d.normalize(), vec3.up()) : quat.quatIdentity())
    t.setWorldScale(new vec3(deep, tall, Math.max(d.length, 0.01)))
  }

  private visual(o: SceneObject | null): RenderMeshVisual | null {
    return o ? (o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
  }

  private part(name: string, color: number[], under: SceneObject = this.root): SceneObject | null {
    const o = findDescendant(under, name)
    const rmv = this.visual(o)
    if (!rmv) {
      print("[OverTheBonnet] SeatDressing: missing part " + name)
      return null
    }
    const m = rmv.mainMaterial.clone()
    m.mainPass.baseColor = new vec4(color[0], color[1], color[2], color[3])
    rmv.mainMaterial = m
    return o
  }
}
