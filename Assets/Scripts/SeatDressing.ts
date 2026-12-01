/**
 * SeatDressing — what makes the seat read as a driver's seat: a steering wheel's
 * rim straight ahead of the driver, a dashboard strip just under the line of sight to the
 * bonnet edge with a plain dashboard face under it, and two windscreen pillars at the sides.
 *
 * Owns: the authored parts under SeatDressing (shown only at the driver's eye point) and
 * SeatWheel (always there: from in front it stands before the driver's chest, drawn before the
 * driver and the clear glass and hidden by the solid bonnet like them).
 * Dressing only: no part of the sight-line model. Each part has one fixed place,
 * worked out from the eye point and the edge in use and nothing else, so nothing moves
 * or opens when a figure is left or shows. The strip, the face and the pillars keep clear of every
 * line from that eye to the edge, and stand further from it than the buttons and the seat
 * sentence; at the seat the face and the wheel are drawn after the body and before the figure
 * and the buttons, and neither is cut by depth nor writes it: nothing they stand over is covered.
 * The face covers what the solid body covers as seen from the eye, and no more.
 * Holds no vehicle number: sizes are LensDefaults' angles as seen from the eye.
 */
import {LENS} from "./LensDefaults"
import {findDescendant, flatMesh, ring} from "./SceneUtil"

const DEG = 180 / Math.PI
const tan = (deg: number): number => Math.tan(deg / DEG)
/** The wheel's render order: from the seat (over the body and the face, under the figure and the buttons), and elsewhere (just after the bonnet). */
const WHEEL_ORDER_SEAT = 9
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
  private clear = false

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

  /** "Hold to see through the bonnet" is held: the face goes see-through with the bonnet. */
  setSeeThrough(on: boolean): void {
    const face = this.visual(this.face)
    if (!face || this.clear === on) {
      return
    }
    this.clear = on
    const c = LENS.seatFaceColor
    face.mainMaterial.mainPass.baseColor = new vec4(c[0], c[1], c[2], on ? LENS.seatFaceClearAlpha : c[3])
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
      this.placeFace(this.leftRight())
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
    this.placeDash(a, b)
    this.placeWheel(a, b)
    this.placePillars([a, b])
  }

  /** The strip runs along the edge as the eye sees it, a little lower. */
  private placeDash(a: vec3, b: vec3): void {
    if (!this.dash) {
      return
    }
    const D = LENS.seatDashDistance
    const height = D * tan(LENS.seatDashHeight)
    const drop = new vec3(0, -D * tan(LENS.seatDashClear) - height / 2, 0)
    const [p, q] = this.atDash([a, b])
    this.box(this.dash, p.add(drop), q.add(drop), LENS.seatDashDepth, height)
  }

  /** The edge's two ends brought along their lines of sight to the strip's distance. */
  private atDash([a, b]: vec3[]): vec3[] {
    const k = LENS.seatDashDistance / Math.max(1, (a.add(b).uniformScale(0.5).sub(this.eye)).dot(this.forward))
    return [a, b].map((p) => this.eye.add(p.sub(this.eye).uniformScale(k)))
  }

  /**
   * The dashboard face: from the strip's upper edge (it is drawn under the strip) down and out along the body's own outline as the eye sees it (its
   * top's two sides run straight back from the edge's ends, so they seem to come from the point level ahead of the eye).
   */
  private placeFace(ends: vec3[]): void {
    const visual = this.visual(this.face)
    if (!this.face || !visual) {
      return
    }
    const D = LENS.seatDashDistance
    const [p, q] = this.atDash(ends)
    const drop = new vec3(0, -D * tan(LENS.seatDashClear) - 0.1, 0)
    const top = [p.add(drop), q.add(drop)]
    const x = top[1].sub(top[0]).normalize()
    const out = vec3.up().cross(x).normalize()
    const n = out.dot(this.forward) >= 0 ? out : out.uniformScale(-1)
    const level = this.eye.add(n.uniformScale(D / Math.max(0.2, n.dot(this.forward))))
    const low = [p, q].map((end, i) => {
      const dir = end.sub(level)
      const s = Math.min((D * tan(FACE_BOTTOM)) / Math.max(1, -dir.y), (FACE_MAX_OUT * D) / Math.max(1, dir.length))
      return top[i].add(dir.uniformScale(s))
    })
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

  /** Straight ahead, facing the eye, so its rim is a true circle as seen from it. */
  private placeWheel(a: vec3, b: vec3): void {
    if (!this.wheel) {
      return
    }
    const R = LENS.seatWheelRadius
    let edge = 90
    for (let i = 0; i <= 8; i++) {
      edge = Math.min(edge, this.up(vec3.lerp(a, b, i / 8)))
    }
    const up = Math.min(-LENS.seatWheelTop, edge - LENS.seatDashClear - LENS.seatDashHeight - LENS.seatGapMargin) - R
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
