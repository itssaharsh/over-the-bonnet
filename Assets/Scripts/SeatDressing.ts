/**
 * SeatDressing — what makes the seat view read as a driver's seat: the top arc
 * of a steering wheel, a dashboard strip just under the line of sight to the
 * bonnet edge, and two windscreen pillars at the sides.
 *
 * Owns: the authored parts under SeatDressing (shown only in the seat view).
 * Dressing only: no part of the sight-line model, and placed (from the eye point
 * and the edge in use) clear of every line from that eye to the edge, to the
 * figure where it shows, to the two buttons and to the seat sentence.
 * Holds no vehicle number: sizes are LensDefaults' angles as seen from the eye.
 */
import {LENS} from "./LensDefaults"
import {findDescendant} from "./SceneUtil"

const DEG = 180 / Math.PI
const tan = (deg: number): number => Math.tan(deg / DEG)

export class SeatDressing {
  private root: SceneObject
  private wheel: SceneObject | null
  private dash: SceneObject[] = []
  private pillars: SceneObject[] = []
  /** The eye point placed from, and the vehicle's horizontal axes there. */
  private eye: vec3 = vec3.zero()
  private forward: vec3 = vec3.forward()
  private right: vec3 = vec3.right()

  constructor(root: SceneObject) {
    this.root = root
    this.wheel = this.part("SeatWheel", LENS.seatWheelColor)
    for (const n of ["SeatDash1", "SeatDash2", "SeatDash3"]) {
      const o = this.part(n, LENS.seatDashColor)
      if (o) {
        this.dash.push(o)
      }
    }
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
    }
  }

  show(on: boolean): void {
    if (this.root.enabled !== on) {
      this.root.enabled = on
    }
  }

  /**
   * Places everything as seen from `eye`, the vehicle facing `forward` (level).
   * `ends`: the bonnet edge's two ends. `figureTop` and `figureHalfWidth` (cm):
   * the figure left. `buttons`: the two seat buttons' middles (they face the eye).
   * `signs`: the corners, four each, of the seat sentence's plate and of "Not what the driver sees".
   */
  place(
    eye: vec3,
    forward: vec3,
    ends: vec3[],
    figureTop: vec3,
    figureHalfWidth: number,
    buttons: vec3[],
    signs: vec3[] = [],
  ): void {
    this.eye = eye
    this.forward = forward
    this.right = forward.cross(vec3.up())
    const bearing = this.bearing(figureTop)
    const half = Math.atan(figureHalfWidth / Math.max(1, this.level(figureTop))) * DEG + LENS.seatGapMargin
    const [a, b] = this.bearing(ends[0]) <= this.bearing(ends[1]) ? ends : [ends[1], ends[0]]
    const inTheWay: vec3[][] = []
    for (let i = 0; i < buttons.length; i++) {
      const out = new vec3(buttons[i].x - eye.x, 0, buttons[i].z - eye.z).normalize()
      const side = out.cross(vec3.up()).uniformScale(LENS.seatButtonHalfWidth)
      const tall = new vec3(0, LENS.seatButtonHalfHeights[i], 0)
      inTheWay.push([1, -1].map((x) => [1, -1].map((y) => buttons[i].add(side.uniformScale(x)).add(tall.uniformScale(y)))).reduce((p, q) => p.concat(q)))
    }
    for (let i = 0; i + 3 < signs.length; i += 4) {
      inTheWay.push(signs.slice(i, i + 4))
    }
    this.placeDash(a, b, bearing, half, this.up(figureTop), inTheWay)
    this.placeWheel(a, b, bearing, half)
    this.placePillars([a, b, ...signs])
  }

  /** The strip runs along the edge as the eye sees it, a little lower, cut where a figure, a button or a text's plate is in its way. */
  private placeDash(a: vec3, b: vec3, bearing: number, half: number, figureUp: number, inTheWay: vec3[][]): void {
    const D = LENS.seatDashDistance
    const k = D / Math.max(1, (a.add(b).uniformScale(0.5).sub(this.eye)).dot(this.forward))
    const height = D * tan(LENS.seatDashHeight)
    const drop = new vec3(0, -D * tan(LENS.seatDashClear) - height / 2, 0)
    const from = this.eye.add(a.sub(this.eye).uniformScale(k)).add(drop)
    const along = this.eye.add(b.sub(this.eye).uniformScale(k)).add(drop).sub(from)
    // Where along the strip (0 to 1) a bearing is.
    const at = (deg: number): number => {
      const v = from.sub(this.eye)
      const t =
        (tan(deg) * v.dot(this.forward) - v.dot(this.right)) /
        (along.dot(this.right) - tan(deg) * along.dot(this.forward))
      return Math.max(0, Math.min(1, t))
    }
    const upAt = (deg: number): number => this.up(from.add(along.uniformScale(at(deg))))
    const h = LENS.seatDashHeight / 2
    const gaps: number[][] = []
    if (figureUp > upAt(bearing) - h - LENS.seatGapMargin) {
      gaps.push([bearing - half, bearing + half])
    }
    for (const corners of inTheWay) {
      const across = corners.map((p) => this.bearing(p))
      const ups = corners.map((p) => this.up(p))
      const [lo, hi] = [Math.min(...across), Math.max(...across)]
      const low = Math.min(...ups) - LENS.seatGapMargin / 2
      const high = Math.max(...ups) + LENS.seatGapMargin / 2
      const steps = 20
      const met: number[] = []
      for (let i = 0; i <= steps; i++) {
        const deg = lo + ((hi - lo) * i) / steps
        if (upAt(deg) - h < high && upAt(deg) + h > low) {
          met.push(deg)
        }
      }
      if (met.length > 0) {
        const step = (hi - lo) / steps
        gaps.push([met[0] - step - LENS.seatGapMargin, met[met.length - 1] + step + LENS.seatGapMargin])
      }
    }
    gaps.sort((x, y) => x[0] - y[0])
    const pieces: number[][] = []
    let t = 0
    for (const [lo, hi] of gaps) {
      if (at(lo) > t) {
        pieces.push([t, at(lo)])
      }
      t = Math.max(t, at(hi))
    }
    if (t < 1) {
      pieces.push([t, 1])
    }
    for (let i = 0; i < this.dash.length; i++) {
      const p = pieces[i]
      this.dash[i].enabled = p !== undefined
      if (p) {
        this.box(this.dash[i], from.add(along.uniformScale(p[0])), from.add(along.uniformScale(p[1])), LENS.seatDashDepth, height)
      }
    }
  }

  /** Facing the eye, so its rim is a true arc as seen from it. */
  private placeWheel(a: vec3, b: vec3, bearing: number, half: number): void {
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
    const c = this.point(bearing - Math.max(LENS.seatWheelSide, half) - out, up, LENS.seatWheelDistance)
    const t = this.wheel.getTransform()
    t.setWorldPosition(c)
    t.setWorldRotation(quat.lookAt(this.eye.sub(c).normalize(), vec3.up()))
    t.setWorldScale(vec3.one().uniformScale(c.distance(this.eye) * tan(R)))
  }

  /** Both as far out as the wider needs: past each end of the edge and each corner of the texts, at that point's own height, where the pillar has leant in. */
  private placePillars(clearOf: vec3[]): void {
    const lean = (p: vec3): number =>
      (LENS.seatPillarLean * (this.up(p) - LENS.seatPillarFrom)) / (LENS.seatPillarTo - LENS.seatPillarFrom)
    const past = clearOf.map((p) => Math.abs(this.bearing(p)) + LENS.seatPillarEndClear + lean(p))
    const foot = Math.max(LENS.seatPillarBearing, ...past)
    for (let i = 0; i < this.pillars.length; i++) {
      const side = i === 0 ? -1 : 1
      const D = LENS.seatDashDistance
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
