/**
 * SeatDressing — what makes the seat read as a driver's seat: the top arc
 * of a steering wheel, a dashboard strip just under the line of sight to the
 * bonnet edge, and two windscreen pillars at the sides.
 *
 * Owns: the authored parts under SeatDressing (shown only at the driver's eye point).
 * Dressing only: no part of the sight-line model. Each part has one fixed place,
 * worked out from the eye point and the edge in use and nothing else, so nothing moves
 * or opens when a figure is left or shows. The strip and the pillars keep clear of every
 * line from that eye to the edge, and stand further from it than the buttons and the seat
 * sentence; the wheel is drawn before the buttons and writes no depth: nothing covers them.
 * Holds no vehicle number: sizes are LensDefaults' angles as seen from the eye.
 */
import {LENS} from "./LensDefaults"
import {findDescendant} from "./SceneUtil"

const DEG = 180 / Math.PI
const tan = (deg: number): number => Math.tan(deg / DEG)

export class SeatDressing {
  private root: SceneObject
  private wheel: SceneObject | null
  private dash: SceneObject | null
  private pillars: SceneObject[] = []
  /** The eye point placed from, and the vehicle's horizontal axes there. */
  private eye: vec3 = vec3.zero()
  private forward: vec3 = vec3.forward()
  private right: vec3 = vec3.right()

  constructor(root: SceneObject) {
    this.root = root
    this.wheel = this.part("SeatWheel", LENS.seatWheelColor)
    this.dash = this.part("SeatDash", LENS.seatDashColor)
    for (const n of ["SeatPillarL", "SeatPillarR"]) {
      const o = this.part(n, LENS.seatPillarColor)
      if (o) {
        this.pillars.push(o)
      }
    }
    const rmv = this.wheel ? (this.wheel.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
    if (rmv) {
      rmv.mesh = this.arc()
      rmv.mainMaterial.mainPass.twoSided = true
      rmv.mainMaterial.mainPass.depthWrite = false
    }
  }

  show(on: boolean): void {
    if (this.root.enabled !== on) {
      this.root.enabled = on
    }
  }

  /** Places everything as seen from `eye`, the vehicle facing `forward` (level). `ends`: the bonnet edge's two ends. */
  place(eye: vec3, forward: vec3, ends: vec3[]): void {
    this.eye = eye
    this.forward = forward
    this.right = forward.cross(vec3.up())
    const [a, b] = this.bearing(ends[0]) <= this.bearing(ends[1]) ? ends : [ends[1], ends[0]]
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
    const k = D / Math.max(1, (a.add(b).uniformScale(0.5).sub(this.eye)).dot(this.forward))
    const height = D * tan(LENS.seatDashHeight)
    const drop = new vec3(0, -D * tan(LENS.seatDashClear) - height / 2, 0)
    const at = (p: vec3): vec3 => this.eye.add(p.sub(this.eye).uniformScale(k)).add(drop)
    this.box(this.dash, at(a), at(b), LENS.seatDashDepth, height)
  }

  /** Facing the eye, so its rim is a true arc as seen from it. */
  private placeWheel(a: vec3, b: vec3): void {
    if (!this.wheel) {
      return
    }
    const R = LENS.seatWheelRadius
    let edge = 90
    for (let i = 0; i <= 8; i++) {
      edge = Math.min(edge, this.up(vec3.lerp(a, b, i / 8)))
    }
    const up = Math.min(-LENS.seatWheelTop, edge - LENS.seatDashClear - LENS.seatGapMargin) - R
    const out = R / Math.cos(up / DEG)
    const c = this.point(-LENS.seatWheelSide - out, up, LENS.seatWheelDistance)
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

  private part(name: string, color: number[]): SceneObject | null {
    const o = findDescendant(this.root, name)
    const rmv = o ? (o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
    if (!rmv) {
      print("[OverTheBonnet] SeatDressing: missing part " + name)
      return null
    }
    const m = rmv.mainMaterial.clone()
    m.mainPass.baseColor = new vec4(color[0], color[1], color[2], color[3])
    rmv.mainMaterial = m
    return o
  }

  /** The upper part of a ring, outside radius 1, flat: its top half and 30 degrees more each side, so it runs out of view. */
  private arc(): RenderMesh {
    const inner = 1 - LENS.seatWheelRim / LENS.seatWheelRadius
    const steps = 40
    const verts: number[] = []
    const idx: number[] = []
    for (let i = 0; i <= steps; i++) {
      const a = (Math.PI * (8 * i)) / (6 * steps) - Math.PI / 6
      const [c, s] = [Math.cos(a), Math.sin(a)]
      verts.push(c, s, 0, 0, 0, 1, 0, 0, inner * c, inner * s, 0, 0, 0, 1, 0, 0)
      if (i > 0) {
        const n = 2 * i
        idx.push(n - 2, n, n - 1, n - 1, n, n + 1)
      }
    }
    const mb = new MeshBuilder([
      {name: "position", components: 3},
      {name: "normal", components: 3},
      {name: "texture0", components: 2},
    ])
    mb.topology = MeshTopology.Triangles
    mb.indexType = MeshIndexType.UInt16
    mb.appendVerticesInterleaved(verts)
    mb.appendIndices(idx)
    mb.updateMesh()
    return mb.getMesh()
  }
}
