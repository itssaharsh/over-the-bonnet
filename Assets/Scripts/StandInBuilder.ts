/**
 * StandInBuilder — shapes the two plain stand-in vehicle bodies from VehicleConfig.
 *
 * Owns: the transforms of the authored body parts under TallPickupStandIn and
 * HatchbackStandIn (unit boxes and cylinders), which stand-in is visible, and
 * whether the bonnet and body are drawn clear or solid.
 *
 * From the driver's seat the whole LowerBody box is solid (setSolidBody).
 * Solid = solidBodyMaterial, which writes depth: drawn before the marker
 * (render order 0 against the marker's 10), it really hides what is behind it,
 * and setSolidEdge puts its front top edge on the edge in use, so the picture
 * from the seat and the sentence (worked out from that edge) agree.
 *
 * From in front (setSolidBonnet) the bonnet and nose are solid: the Bonnet box in
 * the Nose group, from the edge in use back to the base of the windscreen, the
 * full width of the edge, level with it. By the depth buffer alone it hides the
 * driver, their eye and the sight line's stretch behind the edge from a head that
 * is under the line. Draw order then: Bonnet (-60), the driver, eye dot and that
 * stretch (-58), the rest of the stand-in (PARTS_ORDER), BonnetBack (-54: the far
 * faces of a box BACK_MARGIN larger, no colour, written only where the depth there
 * is nearer, which is where the bonnet is drawn: so the tag, ruler and buttons,
 * drawn later, are not cut by the bonnet where they reach behind its face), then
 * everything else as ever.
 *
 * Dressing, no part of the sight line: in the Nose group a front face (-59),
 * grille bars, headlights and a bumper (-55; they follow the edge in use and show
 * with the solid bonnet), in the Trim group a windscreen frame and door mirrors
 * (-55). It writes no depth, so it never cuts what is drawn later, in front of it.
 * Expects @inputs: pickupRoot, hatchbackRoot (authored SceneObjects whose
 * children are named Pickup_* / Hatch_*), solidBodyMaterial. Vehicle frame: origin on the ground
 * under the centre of the bonnet's front edge, +Z out of the front, +Y up.
 * Every size comes from VehicleConfig.ts; nothing here is a vehicle number.
 */
import {LENS} from "./LensDefaults"
import {HATCHBACK, TALL_PICKUP, VehicleSpec} from "./VehicleConfig"
import {findDescendant} from "./SceneUtil"

/** Render order of the clear parts while the bonnet is solid from the front (0 otherwise). */
const PARTS_ORDER = -56
/** How far the box that puts the depth behind the bonnet again reaches past it, at its sides, top, bottom and back (cm). */
const BACK_MARGIN = 60

@component
export class StandInBuilder extends BaseScriptComponent {
  @input
  pickupRoot: SceneObject

  @input
  hatchbackRoot: SceneObject

  /** The bonnet and body when they must hide the marker for real (light, mostly opaque, writes depth). */
  @input
  solidBodyMaterial: Material

  private built = false
  private solid = false
  /** The solid body stands on a dragged edge (setSolidEdge), not the published one. */
  private edgeMoved = false
  /** Each LowerBody's own (clear) material, kept to switch back. */
  private clearMaterials: Material[] = []
  /** The bonnet is solid (seen from in front); its nose stands on a dragged edge. */
  private bonnet = false
  private noseMoved = false
  private trim = true

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.ensureBuilt())
  }

  /** Builds both bodies once (safe to call early from the main controller). */
  ensureBuilt(): void {
    if (this.built) {
      return
    }
    if (isNull(this.pickupRoot) || isNull(this.hatchbackRoot)) {
      print("[OverTheBonnet] StandInBuilder: stand-in roots are not wired")
      return
    }
    this.shape(TALL_PICKUP, this.pickupRoot, "Pickup_")
    this.shape(HATCHBACK, this.hatchbackRoot, "Hatch_")
    this.dress(TALL_PICKUP, this.pickupRoot, "Pickup_")
    this.dress(HATCHBACK, this.hatchbackRoot, "Hatch_")
    this.built = true
  }

  /** Bonnet and body solid (hiding what is behind them for real) or clear (the usual look). */
  setSolidBody(on: boolean): void {
    if (on === this.solid || isNull(this.solidBodyMaterial)) {
      return
    }
    const bodies = [findDescendant(this.pickupRoot, "Pickup_LowerBody"), findDescendant(this.hatchbackRoot, "Hatch_LowerBody")]
    for (let i = 0; i < bodies.length; i++) {
      const part = bodies[i]
      const rmv = part ? (part.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
      if (!rmv) {
        continue
      }
      if (!this.clearMaterials[i]) {
        this.clearMaterials[i] = rmv.mainMaterial
      }
      rmv.mainMaterial = on ? this.solidBodyMaterial : this.clearMaterials[i]
    }
    this.solid = on
  }

  /**
   * The solid body's front top edge on the two ends of the bonnet edge in use
   * (vehicle frame; the box runs straight back from that edge, level across it),
   * or back on the published edge (null).
   */
  setSolidEdge(v: VehicleSpec, ends: vec3[] | null): void {
    if (!ends && !this.edgeMoved) {
      return
    }
    this.placeLowerBody(TALL_PICKUP, this.pickupRoot, "Pickup_")
    this.placeLowerBody(HATCHBACK, this.hatchbackRoot, "Hatch_")
    this.edgeMoved = ends !== null
    if (!ends) {
      return
    }
    const pickup = v.id === TALL_PICKUP.id
    const f = this.edgeFrame(ends)
    const size = this.lowerBodySize(v)
    const center = f.mid.sub(f.y.uniformScale(size.y / 2)).sub(f.z.uniformScale(size.z / 2))
    this.place(
      pickup ? this.pickupRoot : this.hatchbackRoot,
      (pickup ? "Pickup_" : "Hatch_") + "LowerBody",
      center,
      new vec3(f.width, size.y, size.z),
      quat.lookAt(f.z, f.y),
    )
  }

  isSolidBody(): boolean {
    return this.solid
  }

  /**
   * The bonnet and nose solid (seen from in front of the vehicle) or not; its
   * front top edge on the two ends of the edge in use (vehicle frame), or on the
   * published edge (null). The clear LowerBody then starts at the windscreen's
   * base, behind it.
   */
  setSolidBonnet(on: boolean, v: VehicleSpec, ends: vec3[] | null): void {
    this.ensureBuilt()
    if (on !== this.bonnet) {
      this.bonnet = on
      this.dressBonnet(TALL_PICKUP, this.pickupRoot, "Pickup_")
      this.dressBonnet(HATCHBACK, this.hatchbackRoot, "Hatch_")
    }
    const moved = on && ends !== null
    if (!moved && !this.noseMoved) {
      return
    }
    this.placeNose(TALL_PICKUP, this.pickupRoot, "Pickup_", v.id === TALL_PICKUP.id && moved ? ends : null)
    this.placeNose(HATCHBACK, this.hatchbackRoot, "Hatch_", v.id === HATCHBACK.id && moved ? ends : null)
    this.noseMoved = moved
  }

  isSolidBonnet(): boolean {
    return this.bonnet
  }

  /** The windscreen frame and the mirrors (off near the driver's seat). */
  setTrim(on: boolean): void {
    if (on === this.trim) {
      return
    }
    this.trim = on
    for (const o of [findDescendant(this.pickupRoot, "Pickup_Trim"), findDescendant(this.hatchbackRoot, "Hatch_Trim")]) {
      if (o) {
        o.enabled = on
      }
    }
  }

  /** The bonnet box and the front details on or off, the clear body short or full, and the clear parts' draw order. */
  private dressBonnet(v: VehicleSpec, root: SceneObject, prefix: string): void {
    const nose = findDescendant(root, prefix + "Nose")
    if (nose) {
      nose.enabled = this.bonnet
    }
    for (let i = 0; i < root.getChildrenCount(); i++) {
      const rmv = root.getChild(i).getComponent("Component.RenderMeshVisual") as RenderMeshVisual
      if (rmv) {
        rmv.setRenderOrder(this.bonnet ? PARTS_ORDER : 0)
      }
    }
    this.placeLowerBody(v, root, prefix)
  }

  /** The Nose group on the edge in use (its origin the middle of the edge, as wide as it), and the bonnet's two boxes in it. */
  private placeNose(v: VehicleSpec, root: SceneObject, prefix: string, ends: vec3[] | null): void {
    const nose = findDescendant(root, prefix + "Nose")
    if (!nose) {
      print("[OverTheBonnet] StandInBuilder: missing part " + prefix + "Nose")
      return
    }
    const f = ends ? this.edgeFrame(ends) : null
    const mid = f ? f.mid : new vec3(0, v.bonnetEdgeHeight.value, 0)
    nose.getTransform().setLocalPosition(mid)
    nose.getTransform().setLocalRotation(f ? quat.lookAt(f.z, f.y) : quat.quatIdentity())
    nose.getTransform().setLocalScale(new vec3(f ? f.width / v.edgeWidth.value : 1, 1, 1))
    const height = this.lowerBodySize(v).y
    const length = this.bonnetLength(v) + mid.z
    const size = new vec3(v.edgeWidth.value, height, length)
    this.place(root, prefix + "Bonnet", new vec3(0, -height / 2, -length / 2), size)
    const m = BACK_MARGIN
    this.place(
      root,
      prefix + "BonnetBack",
      new vec3(0, -height / 2, -(length + m) / 2),
      size.add(new vec3(2 * m, 2 * m, m)),
    )
  }

  /** The front details (in the Nose group's frame: origin the middle of the edge, y up, z out of the front) and the trim. */
  private dress(v: VehicleSpec, root: SceneObject, prefix: string): void {
    const s = v.shape
    const W = v.edgeWidth.value
    const face = this.lowerBodySize(v).y
    const part = (name: string, center: vec3, size: vec3, color: number[], rot?: quat): void => {
      this.place(root, prefix + name, center, size, rot)
      const o = findDescendant(root, prefix + name)
      const rmv = o ? (o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
      if (rmv) {
        const m = rmv.mainMaterial.clone()
        m.mainPass.baseColor = new vec4(color[0], color[1], color[2], color[3])
        m.mainPass.depthWrite = false
        rmv.mainMaterial = m
      }
    }
    part("Face", new vec3(0, -face / 2, 0.2), new vec3(W, face, 0.2), LENS.faceColor)
    const lampW = W * s.lampWidthOfWidth
    const lampX = W / 2 - lampW / 2 - s.lampDrop / 3
    part("LampL", new vec3(-lampX, -s.lampDrop, 0.5), new vec3(lampW, s.lampHeight, 0.6), LENS.lampColor)
    part("LampR", new vec3(lampX, -s.lampDrop, 0.5), new vec3(lampW, s.lampHeight, 0.6), LENS.lampColor)
    let bars = 0
    while (findDescendant(root, prefix + "Grille" + (bars + 1))) {
      bars++
    }
    // Bars and the gaps between them are as tall as each other; the top one is level with the headlights' tops.
    const bar = (face * s.grilleHeightOfFace) / (2 * bars - 1)
    for (let i = 0; i < bars; i++) {
      const y = -(s.lampDrop - s.lampHeight / 2) - bar * (2 * i + 0.5)
      part("Grille" + (i + 1), new vec3(0, y, 0.5), new vec3(W * s.grilleWidthOfWidth, bar, 0.6), LENS.grilleColor)
    }
    part(
      "Bumper",
      new vec3(0, -face + s.bumperHeight / 2, LENS.bumperOut / 2),
      new vec3(W, s.bumperHeight, LENS.bumperOut),
      LENS.bumperColor,
    )

    // The windscreen's frame, along the pane's two sides and its top; a mirror each side at its foot.
    const B = v.bonnetEdgeHeight.value
    const rise = v.bodyHeight.value - B
    const run = rise * s.windscreenRunOfCabHeight
    const z = -this.bonnetLength(v)
    const half = (W * s.cabWidthOfWidth) / 2
    const k = LENS.frameThickness
    const tilt = quat.angleAxis(-Math.atan2(run, rise), vec3.right())
    const post = new vec3(k, Math.sqrt(rise * rise + run * run), k)
    part("FrameL", new vec3(-half + k / 2, B + rise / 2, z - run / 2), post, LENS.frameColor, tilt)
    part("FrameR", new vec3(half - k / 2, B + rise / 2, z - run / 2), post, LENS.frameColor, tilt)
    part("FrameTop", new vec3(0, B + rise - k / 3, z - run), new vec3(2 * half, k, k), LENS.frameColor)
    const m = s.mirrorSize
    const mirror = new vec3(m * 1.2, m, m / 2)
    part("MirrorL", new vec3(-half - mirror.x / 2, B + m * 0.7, z - m), mirror, LENS.frameColor)
    part("MirrorR", new vec3(half + mirror.x / 2, B + m * 0.7, z - m), mirror, LENS.frameColor)
  }

  /** The edge's middle, its length and its axes (vehicle frame): x along it, z level out of the front, y up across it. */
  private edgeFrame(ends: vec3[]): {mid: vec3; width: number; y: vec3; z: vec3} {
    const along = ends[1].sub(ends[0])
    const x = along.normalize()
    const z = x.cross(vec3.up()).normalize()
    return {mid: ends[0].add(ends[1]).uniformScale(0.5), width: along.length, y: z.cross(x), z: z}
  }

  /** From the published edge back to the base of the windscreen. */
  private bonnetLength(v: VehicleSpec): number {
    return v.eyeToEdge.value * v.shape.windscreenBaseOfEyeToEdge
  }

  /** Show one stand-in ("tallPickup" / "hatchback") or none (null). */
  show(id: string | null): void {
    this.ensureBuilt()
    this.pickupRoot.enabled = id === TALL_PICKUP.id
    this.hatchbackRoot.enabled = id === HATCHBACK.id
  }

  private place(root: SceneObject, name: string, center: vec3, size: vec3, rot?: quat): void {
    const part = findDescendant(root, name)
    if (!part) {
      print("[OverTheBonnet] StandInBuilder: missing part " + name)
      return
    }
    const t = part.getTransform()
    t.setLocalPosition(center)
    t.setLocalScale(size)
    t.setLocalRotation(rot ? rot : quat.quatIdentity())
  }

  private groundClearance(v: VehicleSpec): number {
    return v.bodyHeight.value * v.shape.wheelRadiusOfHeight * v.shape.groundClearanceOfWheelRadius
  }

  private lowerBodySize(v: VehicleSpec): vec3 {
    return new vec3(v.edgeWidth.value, v.bonnetEdgeHeight.value - this.groundClearance(v), v.bodyLength.value)
  }

  /** Lower body: front face is the bonnet's front edge (z = 0), or the windscreen's base while the bonnet is solid; top at the edge height. */
  private placeLowerBody(v: VehicleSpec, root: SceneObject, prefix: string): void {
    const size = this.lowerBodySize(v)
    const front = this.bonnet ? this.bonnetLength(v) : 0
    this.place(
      root,
      prefix + "LowerBody",
      new vec3(0, v.bonnetEdgeHeight.value - size.y / 2, -(front + size.z) / 2),
      new vec3(size.x, size.y, size.z - front),
    )
  }

  private shape(v: VehicleSpec, root: SceneObject, prefix: string): void {
    const L = v.bodyLength.value
    const H = v.bodyHeight.value
    const WB = v.wheelbase.value
    const W = v.edgeWidth.value
    const B = v.bonnetEdgeHeight.value
    const d = v.eyeToEdge.value
    const s = v.shape

    const r = H * s.wheelRadiusOfHeight
    const frontAxle = -(L - WB) * s.frontOverhangShare
    const rearAxle = frontAxle - WB

    this.placeLowerBody(v, root, prefix)
    this.placeNose(v, root, prefix, null)

    // Windscreen: a pane from the windscreen base at the bonnet height, raked back up to the roof.
    const cabFront = -this.bonnetLength(v)
    const cabRear = s.cabRearOfEyeToEdge === null ? -L * 0.98 : -d * s.cabRearOfEyeToEdge
    const rise = H - B
    const run = rise * s.windscreenRunOfCabHeight
    this.place(
      root,
      prefix + "Windscreen",
      new vec3(0, (B + H) / 2, cabFront - run / 2),
      new vec3(W * s.cabWidthOfWidth, Math.sqrt(rise * rise + run * run), 2),
      quat.angleAxis(-Math.atan2(run, rise), vec3.right()),
    )

    // Cab: from the top of the windscreen back past the driver's eye, up to the body height.
    const roofFront = cabFront - run
    const cabLen = Math.max(1, roofFront - cabRear)
    this.place(
      root,
      prefix + "Cab",
      new vec3(0, (B + H) / 2, roofFront - cabLen / 2),
      new vec3(W * s.cabWidthOfWidth, rise, cabLen),
    )

    // Load-bed rim behind the cab (pickup only).
    if (s.bedRimOfHeight > 0 && s.cabRearOfEyeToEdge !== null) {
      const rim = H * s.bedRimOfHeight
      const bedFront = cabRear - 2
      this.place(
        root,
        prefix + "BedWalls",
        new vec3(0, B + rim / 2, (bedFront - L) / 2),
        new vec3(W, rim, bedFront + L),
      )
    }

    // Wheels: unit cylinders (axis +Y) turned so the axle runs along X.
    const ww = W * s.wheelWidthOfWidth
    const wx = W / 2 - ww / 2 + LENS.wheelOut
    const axle = quat.angleAxis(Math.PI / 2, vec3.forward())
    const size = new vec3(2 * r, ww, 2 * r)
    this.place(root, prefix + "WheelFL", new vec3(-wx, r, frontAxle), size, axle)
    this.place(root, prefix + "WheelFR", new vec3(wx, r, frontAxle), size, axle)
    this.place(root, prefix + "WheelRL", new vec3(-wx, r, rearAxle), size, axle)
    this.place(root, prefix + "WheelRR", new vec3(wx, r, rearAxle), size, axle)
  }
}
