/**
 * SeatMarker — where to go once a figure is left: the driver's seat, and how high to hold your head there.
 *
 * Owns: the authored parts under SeatMarker: a flat ring on the ground under the driver's eye point, a thin post up
 * from it, a ring round the eye point turned to the wearer (its middle at the eye height) and one line of text on a
 * plate over that ring, from the ring's left edge on, or, while the sight line runs up past the ring as the wearer sees
 * it (their head is under the line), all to the right of its middle. All in the eye dot's yellow. The main controller says when it shows and from which eye point.
 * The rings and the post are depth tested and write no depth: from in front the solid bonnet hides what is behind it,
 * as it hides the driver. They are drawn after the clear glass and body, so those do not pale them, and before the box
 * that puts the depth behind the bonnet back (StandInBuilder). The plate is drawn over everything, like the other
 * labels, so it is lifted clear of the bonnet edge. Holds no vehicle number.
 */
import {LENS} from "./LensDefaults"
import {findDescendant, ring, yawTowards} from "./SceneUtil"

/** Render order of the rings and the post: while the bonnet is solid (seen from in front), and otherwise. */
const ORDER_FRONT = -55
const ORDER_ELSEWHERE = 2

export class SeatMarker {
  private root: SceneObject
  private ground: SceneObject | null
  private post: SceneObject | null
  private hoop: SceneObject | null
  private label: SceneObject | null
  private visuals: RenderMeshVisual[] = []

  constructor(root: SceneObject) {
    this.root = root
    this.ground = this.part("SeatMarkerRing")
    this.post = this.part("SeatMarkerPost")
    this.hoop = this.part("SeatMarkerHoop")
    this.shape(this.ground, LENS.seatMarkerRing, LENS.seatMarkerRingBand)
    this.shape(this.hoop, LENS.seatMarkerHoop, LENS.seatMarkerHoopBand)
    this.label = findDescendant(root, "SeatMarkerLabel")
    const text = this.label ? (this.label.getComponent("Component.Text") as Text) : null
    if (text) {
      const [w, h] = [LENS.seatMarkerLabelHalfWidth, LENS.seatMarkerLabelHalfHeight]
      text.text = LENS.seatMarkerText
      text.layoutRect = Rect.create(-w, w, -h, h)
      const c = LENS.tagPlateColor
      const m = LENS.labelBackgroundMargin
      text.backgroundSettings.enabled = true
      text.backgroundSettings.fill.color = new vec4(c[0], c[1], c[2], c[3])
      text.backgroundSettings.margins = Rect.create(m, m, m, m)
      text.backgroundSettings.cornerRadius = m
    } else {
      print("[OverTheBonnet] SeatMarker: missing part SeatMarkerLabel")
    }
  }

  hide(): void {
    this.enable(this.root, false)
  }

  /**
   * At the eye point `eye`, the plate (if `labelOn`) turned to `head`. `edge`: the point of the bonnet
   * edge in line with the wearer while they are in front of the vehicle (the plate stays over it as they see it), else
   * null. `solidBonnet`: the bonnet is drawn solid. `hoopAt`: where the upper ring stands, if not round the eye point
   * (straight ahead of it at its height, for a wearer who is over or under it already and could not see it there).
   */
  show(eye: vec3, head: vec3, edge: vec3 | null, solidBonnet: boolean, labelOn: boolean, hoopAt: vec3 = eye): void {
    this.enable(this.root, true)
    const order = solidBonnet ? ORDER_FRONT : ORDER_ELSEWHERE
    for (const v of this.visuals) {
      if (v.getRenderOrder() !== order) {
        v.setRenderOrder(order)
      }
    }
    const foot = new vec3(eye.x, LENS.groundY + LENS.groundLift, eye.z)
    const flat = new vec3(head.x - eye.x, 0, head.z - eye.z)
    const facing = flat.length > 1e-3 ? flat.normalize() : vec3.forward()
    if (this.ground) {
      this.ground.getTransform().setWorldPosition(foot)
      this.ground.getTransform().setWorldRotation(quat.angleAxis(-Math.PI / 2, vec3.right()))
    }
    if (this.hoop) {
      const flatHoop = new vec3(head.x - hoopAt.x, 0, head.z - hoopAt.z)
      this.hoop.getTransform().setWorldPosition(hoopAt)
      this.hoop.getTransform().setWorldRotation(yawTowards(flatHoop.length > 1e-3 ? flatHoop.normalize() : facing))
    }
    if (this.post) {
      const height = Math.max(0.1, eye.y - LENS.seatMarkerHoop / 2 - foot.y)
      const t = this.post.getTransform()
      t.setWorldPosition(foot.add(new vec3(0, height / 2, 0)))
      t.setWorldRotation(quat.quatIdentity())
      t.setWorldScale(new vec3(LENS.seatMarkerPost, height, LENS.seatMarkerPost))
    }
    this.placeLabel(eye, head, facing, flat.length, edge, labelOn)
  }

  private placeLabel(eye: vec3, head: vec3, facing: vec3, away: number, edge: vec3 | null, on: boolean): void {
    if (!this.label) {
      return
    }
    this.enable(this.label, on)
    if (!on) {
      return
    }
    const k = Math.min(LENS.labelMaxScale, Math.max(1, head.distance(eye) / LENS.labelReadDistance))
    const halfWidth = (LENS.seatMarkerLabelHalfWidth + LENS.labelBackgroundMargin) * k
    const halfHeight = (LENS.seatMarkerLabelHalfHeight + LENS.labelBackgroundMargin) * k
    const gap = LENS.seatMarkerLabelGap * k
    let lift = LENS.seatMarkerHoop / 2 + gap + halfHeight
    let out = halfWidth - LENS.seatMarkerHoop / 2
    const toEdge = edge ? Math.hypot(edge.x - head.x, edge.z - head.z) : 0
    if (edge && toEdge > 1 && away > toEdge) {
      // The height that shows over the edge, at the eye point's distance.
      const over = (y: number): number => head.y + ((y - head.y) * away) / toEdge
      lift = Math.max(lift, over(edge.y + LENS.seatMarkerEdgeClear) + halfHeight - eye.y)
      if (over(edge.y) > eye.y) {
        out = gap + halfWidth
      }
    }
    // The wearer's right, looking at the eye point.
    const right = facing.uniformScale(-1).cross(vec3.up())
    const t = this.label.getTransform()
    t.setWorldPosition(eye.add(right.uniformScale(out)).add(new vec3(0, lift, 0)))
    t.setWorldRotation(yawTowards(facing))
    t.setWorldScale(vec3.one().uniformScale(k))
  }

  /** The rings show. */
  isShown(): boolean {
    return this.root.enabled
  }

  /** The plate while it shows (null otherwise): so the figure's plate can keep off it. */
  shownLabel(): SceneObject | null {
    return this.label && this.root.enabled && this.label.enabled ? this.label : null
  }

  private enable(o: SceneObject, on: boolean): void {
    if (o.enabled !== on) {
      o.enabled = on
    }
  }

  private shape(o: SceneObject | null, diameter: number, band: number): void {
    const rmv = o ? (o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
    if (o && rmv) {
      rmv.mesh = ring(1 - (2 * band) / diameter)
      o.getTransform().setWorldScale(vec3.one().uniformScale(diameter / 2))
    }
  }

  private part(name: string): SceneObject | null {
    const o = findDescendant(this.root, name)
    const rmv = o ? (o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
    if (!rmv) {
      print("[OverTheBonnet] SeatMarker: missing part " + name)
      return null
    }
    const m = rmv.mainMaterial.clone()
    m.mainPass.depthWrite = false
    m.mainPass.twoSided = true
    rmv.mainMaterial = m
    this.visuals.push(rmv)
    return o
  }
}
