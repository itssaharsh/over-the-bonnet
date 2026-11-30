/**
 * StandInBuilder — shapes the two plain stand-in vehicle bodies from VehicleConfig.
 *
 * Owns: the transforms of the authored body parts under TallPickupStandIn and
 * HatchbackStandIn (unit boxes and cylinders), which stand-in is visible, and
 * whether the bonnet and body (the LowerBody box) are drawn clear or solid.
 * Solid = solidBodyMaterial, which writes depth: drawn before the marker
 * (render order 0 against the marker's 10), it really hides what is behind it,
 * and setSolidEdge puts its front top edge on the edge in use, so the picture
 * from the seat and the sentence (worked out from that edge) agree.
 * Expects @inputs: pickupRoot, hatchbackRoot (authored SceneObjects whose
 * children are named Pickup_* / Hatch_*), solidBodyMaterial. Vehicle frame: origin on the ground
 * under the centre of the bonnet's front edge, +Z out of the front, +Y up.
 * Every size comes from VehicleConfig.ts; nothing here is a vehicle number.
 */
import {HATCHBACK, TALL_PICKUP, VehicleSpec} from "./VehicleConfig"
import {findDescendant} from "./SceneUtil"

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
    const along = ends[1].sub(ends[0])
    const x = along.normalize()
    const z = x.cross(vec3.up()).normalize()
    const y = z.cross(x)
    const size = this.lowerBodySize(v)
    const center = ends[0]
      .add(ends[1])
      .uniformScale(0.5)
      .sub(y.uniformScale(size.y / 2))
      .sub(z.uniformScale(size.z / 2))
    this.place(
      pickup ? this.pickupRoot : this.hatchbackRoot,
      (pickup ? "Pickup_" : "Hatch_") + "LowerBody",
      center,
      new vec3(along.length, size.y, size.z),
      quat.lookAt(z, y),
    )
  }

  isSolidBody(): boolean {
    return this.solid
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

  /** Lower body: front face is the bonnet's front edge (z = 0), top at the edge height. */
  private placeLowerBody(v: VehicleSpec, root: SceneObject, prefix: string): void {
    const size = this.lowerBodySize(v)
    this.place(root, prefix + "LowerBody", new vec3(0, v.bonnetEdgeHeight.value - size.y / 2, -size.z / 2), size)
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

    // Windscreen: a pane from the windscreen base at the bonnet height, raked back up to the roof.
    const cabFront = -d * s.windscreenBaseOfEyeToEdge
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
    const wx = W / 2 - ww / 2
    const axle = quat.angleAxis(Math.PI / 2, vec3.forward())
    const size = new vec3(2 * r, ww, 2 * r)
    this.place(root, prefix + "WheelFL", new vec3(-wx, r, frontAxle), size, axle)
    this.place(root, prefix + "WheelFR", new vec3(wx, r, frontAxle), size, axle)
    this.place(root, prefix + "WheelRL", new vec3(-wx, r, rearAxle), size, axle)
    this.place(root, prefix + "WheelRR", new vec3(wx, r, rearAxle), size, axle)
  }
}
