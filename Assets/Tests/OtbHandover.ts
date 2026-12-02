import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {LeafHandInteractor} from "Leaf.lspkg/Interactors/interactor/LeafTwoHandInteractor"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {LENS} from "../Scripts/LensDefaults"
import {HATCHBACK, TALL_PICKUP, VehicleSpec} from "../Scripts/VehicleConfig"
import {
  bonnetFace,
  enabled,
  figureBounds,
  freshStart,
  groundY,
  idleHandAway,
  inFrontOfEdge,
  lineThroughBox,
  main,
  OtbInteractor,
  setHead,
  standIns,
  switchVehicle,
  tagWord,
  text,
} from "./OtbLeafHelpers"

/** (on the tag it is broken after the colon) */
const NEXT = "Next:\npinch Leave my height here."
const LEFT_HERE = "Left here. Step back to see it."
/** (on the tag it is broken after the colon) */
const TO_SEAT = "Now go to the driver's seat:\nthe yellow ring."

/**
 * The handover from child to driver. With no figure left there is no seat marker; in front, while the tag reads HIDDEN,
 * the line under it says "Next: pinch Leave my height here." (not while it reads SEEN). Leaving a 0.87 m figure 1 m in front
 * says "Left here. Step back to see it." until the head is 0.6 m from it; then (latched) the tag sends the wearer to
 * the driver's seat and the seat marker shows: its ring on the ground under the eye point, 60 cm across, its upper ring
 * round the eye point with its middle at the eye height, a post between them, and its one line of text. The rings and
 * the post are depth tested and write no depth, drawn between the solid bonnet and the box behind it. From a standing
 * head in front nothing of the upper ring is behind the bonnet, and no plate covers it. In the driver's seat the marker and the line are off,
 * the wheel's middle is straight ahead of the eye and the dashboard face is there; while "Hold to see through the
 * bonnet" is held only the body goes see-through: the face, the strip and the wheel stay solid and are drawn after the
 * figure, which is drawn as before. The marker follows a saved
 * eye and the other vehicle; leaving another figure starts over; Start again turns everything off.
 */
@component
export class OtbHandover extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    this.off("first launch")
    // Standing in front: SEEN, no line. Crouched: HIDDEN, and the line says what to do next.
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    expect(tagWord()).toBe("SEEN")
    this.off("in front, SEEN, no figure left")
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")
    this.says(NEXT, false, "in front, HIDDEN, no figure left")

    await ix.pinch("LeaveHeightButton")
    expect(main().getMarker()!.height).toBeCloseTo(87.1, 1)
    this.says(LEFT_HERE, false, "left, standing at it")
    await setHead(inFrontOfEdge(0, 87.1, 155), bonnetFace())
    this.says(LEFT_HERE, false, "0.55 m from it")

    // One metre back: sent to the seat, marker on.
    await setHead(inFrontOfEdge(0, 87.1, 200), bonnetFace())
    this.says(TO_SEAT, true, "1 m from it")
    this.markerAt("large pickup", TALL_PICKUP.driverEyeHeight.value, "Pickup_Bonnet")
    await setHead(inFrontOfEdge(0, 87.1, 110), bonnetFace())
    this.says(TO_SEAT, true, "back at it")

    // Standing, two steps back: the upper ring is in sight over the bonnet; beside the vehicle everything is.
    const standing = inFrontOfEdge(60, 150, 300)
    await setHead(standing, bonnetFace())
    this.says(TO_SEAT, true, "standing, 3 m in front")
    this.markerAt("large pickup, standing", TALL_PICKUP.driverEyeHeight.value, "Pickup_Bonnet")
    const hoop = this.rim("SeatMarkerHoop")
    const ring = this.rim("SeatMarkerRing")
    const behind = (points: vec3[]) => points.filter((p) => lineThroughBox("Pickup_Bonnet", standing, p)).length
    print(`[otb-handover] from a standing head 3 m in front the bonnet is in front of ${behind(hoop)} of ${hoop.length} points of the upper ring and ${behind(ring)} of ${ring.length} of the ground ring`)
    expect(behind(hoop)).toBe(0)
    this.ringClear(standing, "3 m in front, 0.6 m to the right")
    for (const [x, y, z] of [
      [0, 150, 205],
      [105, 150, 355],
      [-60, 130, 240],
      [0, 150, 480],
    ]) {
      const from = inFrontOfEdge(x, y, z)
      await setHead(from, bonnetFace())
      await sleep(100)
      this.ringClear(from, `${z / 100} m in front, ${x} cm to the right, head ${y} cm`)
    }
    await setHead(inFrontOfEdge(350, 150, -200), inFrontOfEdge(0, 90, -240))
    expect(enabled("SeatMarker") && enabled("SeatMarkerRing") && enabled("SeatMarkerPost") && enabled("SeatMarkerHoop") && enabled("SeatMarkerLabel")).toBe(true)
    expect(standIns().isSolidBonnet()).toBe(false)

    // The driver's seat: marker and line off; the wheel straight ahead; the dashboard face.
    await this.sit(TALL_PICKUP)
    expect(main().isSeatView()).toBe(true)
    this.off("in the seat")
    this.seat("large pickup")

    // Held: the body goes see-through, the face, the strip and the wheel stay solid in front of the figure, drawn as before.
    const before = figureBounds()
    const color = this.visual("FigureHead").mainMaterial.mainPass.baseColor
    await idleHandAway()
    const button = findInteractablesByName("SeeThroughButton", undefined, true)[0]
    const pressing = LeafHandInteractor.get("right")
      .drag(button, vec3.zero(), 3000)
      .catch((e) => print(`[otb-handover] press ended: ${e}`))
    await this.until(() => main().isSeeThrough())
    expect(main().isSeeThrough()).toBe(true)
    await sleep(300)
    const held = this.visual("SeatFace").mainMaterial.mainPass.baseColor
    const now = this.visual("FigureHead").mainMaterial.mainPass.baseColor
    const orders = ["SeatFace", "SeatDash", "SeatWheel"].map((n) => this.visual(n).getRenderOrder())
    print(
      `[otb-handover] held: face alpha ${held.w.toFixed(2)}, strip alpha ${this.visual("SeatDash").mainMaterial.mainPass.baseColor.w.toFixed(2)}, ` +
        `wheel alpha ${this.visual("SeatWheel").mainMaterial.mainPass.baseColor.w.toFixed(2)}; orders face, strip, wheel ${orders.join(", ")}, figure ${this.visual("FigureHead").getRenderOrder()}; ` +
        `solid body ${standIns().isSolidBody()}, figure ${figureBounds().drawn} of ${figureBounds().parts} parts drawn`,
    )
    for (const n of ["SeatFace", "SeatDash", "SeatWheel"]) {
      expect(this.visual(n).mainMaterial.mainPass.baseColor.w).toBeCloseTo(1, 3)
      expect(this.visual(n).mainMaterial.mainPass.depthTest).toBe(false)
    }
    expect(Math.min(...orders)).toBeGreaterThan(this.visual("FigureHead").getRenderOrder())
    expect(standIns().isSolidBody()).toBe(false)
    expect(figureBounds().drawn).toBe(before.parts)
    expect(before.drawn).toBe(before.parts)
    expect(now.sub(color).length < 1e-3).toBe(true)
    await pressing
    await this.until(() => !main().isSeeThrough())
    expect(this.visual("SeatFace").mainMaterial.mainPass.baseColor.w).toBeCloseTo(1, 3)
    expect(standIns().isSolidBody()).toBe(true)

    // Out in front again: both are back. A saved eye, 8 cm higher and 10 cm to a side: the marker is there.
    await setHead(inFrontOfEdge(0, 150, 250), bonnetFace())
    this.says(TO_SEAT, true, "out in front again")
    const saved = inFrontOfEdge(-10, TALL_PICKUP.driverEyeHeight.value + 8, -TALL_PICKUP.eyeToEdge.value)
    await setHead(saved, inFrontOfEdge(0, 90, 100))
    main().saveEye()
    await setHead(inFrontOfEdge(0, 150, 250), bonnetFace())
    this.says(TO_SEAT, true, "with a saved eye")
    this.markerAt("large pickup, saved eye", TALL_PICKUP.driverEyeHeight.value + 8, "Pickup_Bonnet")
    expect(findSceneObjectByName("SeatMarkerHoop").getTransform().getWorldPosition().distance(saved) < 0.1).toBe(true)

    // The other vehicle: the same figure, its own eye point.
    await switchVehicle(ix)
    expect(main().getVehicleId()).toBe(HATCHBACK.id)
    await setHead(inFrontOfEdge(0, 150, 250), bonnetFace())
    this.says(TO_SEAT, true, "hatchback")
    this.markerAt("hatchback", HATCHBACK.driverEyeHeight.value, "Hatch_Bonnet")
    await this.sit(HATCHBACK)
    this.off("in the hatchback's seat")
    this.seat("hatchback")

    // Another figure starts over.
    await setHead(inFrontOfEdge(40, 120, 150), bonnetFace())
    await sleep(200)
    await ix.pinch("LeaveHeightButton")
    this.says(LEFT_HERE, false, "left another")
    await setHead(inFrontOfEdge(40, 120, 250), bonnetFace())
    this.says(TO_SEAT, true, "1 m from the other")

    // Start again: the figure and the marker are gone; crouched in front, HIDDEN, the line says what to do next again.
    main().startAgain()
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(main().getMarker() === null).toBe(true)
    this.says(NEXT, false, "Start again")
  }

  /** The tag's added line reads this, and the seat marker is on or off. */
  private says(line: string, marker: boolean, when: string): void {
    print(`[otb-handover] ${when}: "${text("StateTagNext")}", seat marker ${enabled("SeatMarker") ? "on" : "off"}`)
    expect(enabled("StateTagNext")).toBe(true)
    expect(text("StateTagNext")).toBe(line)
    expect(enabled("SeatMarker")).toBe(marker)
  }

  /** Neither the line nor the marker. */
  private off(when: string): void {
    print(`[otb-handover] ${when}: line ${enabled("StateTagNext") ? "on" : "off"}, seat marker ${enabled("SeatMarker") ? "on" : "off"}`)
    expect(enabled("StateTagNext")).toBe(false)
    expect(enabled("SeatMarker")).toBe(false)
  }

  /** The marker stands at the eye point the calculation uses, `height` above the ground, drawn as it should be. */
  private markerAt(what: string, height: number, bonnet: string): void {
    const eye = main().getLastEvaluation()!.lineStart
    const at = (name: string) => findSceneObjectByName(name).getTransform()
    const ring = at("SeatMarkerRing").getWorldPosition()
    const hoop = at("SeatMarkerHoop").getWorldPosition()
    const across = (name: string) => 2 * at(name).getWorldScale().x
    print(
      `[otb-handover] ${what}: eye ${(eye.y - groundY()).toFixed(2)} cm; ground ring ${across("SeatMarkerRing").toFixed(1)} cm across, ` +
        `${Math.hypot(ring.x - eye.x, ring.z - eye.z).toFixed(3)} cm off it, ${(ring.y - groundY()).toFixed(2)} cm above the ground; upper ring's middle ${(hoop.y - groundY()).toFixed(2)} cm`,
    )
    expect(Math.abs(eye.y - groundY() - height) < 0.1).toBe(true)
    expect(Math.hypot(ring.x - eye.x, ring.z - eye.z) < 0.01).toBe(true)
    expect(Math.abs(ring.y - groundY()) < 1).toBe(true)
    expect(across("SeatMarkerRing")).toBeCloseTo(60, 1)
    expect(Math.hypot(hoop.x - eye.x, hoop.z - eye.z) < 0.01 && Math.abs(hoop.y - eye.y) < 0.01).toBe(true)
    // The ring lies flat; the post stands between the two.
    const flat = this.rim("SeatMarkerRing").map((p) => p.y)
    expect(Math.max(...flat) - Math.min(...flat) < 0.01).toBe(true)
    const post = at("SeatMarkerPost")
    const half = post.getWorldScale().y / 2
    expect(Math.abs(post.getWorldPosition().y - half - ring.y) < 0.1).toBe(true)
    expect(Math.abs(post.getWorldPosition().y + half - (hoop.y - across("SeatMarkerHoop") / 2)) < 0.1).toBe(true)
    expect(text("SeatMarkerLabel")).toBe("driver's seat: look from here")
    expect(enabled("SeatMarkerLabel")).toBe(true)
    for (const name of ["SeatMarkerRing", "SeatMarkerPost", "SeatMarkerHoop"]) {
      const v = this.visual(name)
      expect(enabled(name)).toBe(true)
      expect(v.mainMaterial.mainPass.depthTest).toBe(true)
      expect(v.mainMaterial.mainPass.depthWrite).toBe(false)
      expect(v.getRenderOrder()).toBeGreaterThan(this.visual(bonnet).getRenderOrder())
      expect(this.visual(bonnet + "Back").getRenderOrder()).toBeGreaterThan(v.getRenderOrder())
    }
  }

  /** As seen from a head in front that has the driver's eyes in sight, no plate covers the ring round them: the eye and edge plates end left of it, the seat plate's bottom is over it. */
  private ringClear(head: vec3, where: string): void {
    const eye = findSceneObjectByName("EyeMarker").getTransform().getWorldPosition()
    const flat = new vec3(eye.x - head.x, 0, eye.z - head.z).normalize()
    const right = flat.cross(vec3.up())
    const across = (p: vec3) => (Math.atan2(p.sub(head).dot(right), p.sub(head).dot(flat)) * 180) / Math.PI
    const up = (p: vec3) => (Math.atan2(p.y - head.y, Math.hypot(p.x - head.x, p.z - head.z)) * 180) / Math.PI
    const corner = (name: string, x: number, y: number) =>
      findSceneObjectByName(name).getTransform().getWorldTransform().multiplyPoint(new vec3(x, y, 0))
    const m = LENS.labelBackgroundMargin
    const hoop = this.rim("SeatMarkerHoop")
    const left = Math.min(...hoop.map(across))
    const top = Math.max(...hoop.map(up))
    const ends = [
      across(corner("EyeLabel", LENS.eyeLabelHalfWidth + m, 0)),
      across(corner("EdgeLabel", LENS.edgeLabelHalfWidth + m, 0)),
    ]
    const bottom = up(corner("SeatMarkerLabel", 0, -LENS.seatMarkerLabelHalfHeight - m))
    print(`[otb-handover] ${where}: ring from ${left.toFixed(2)} degrees and up to ${top.toFixed(2)}; eye plate ends at ${ends[0].toFixed(2)}, edge plate at ${ends[1].toFixed(2)}; seat plate from ${bottom.toFixed(2)} up`)
    expect(enabled("EyeLabel") && enabled("EdgeLabel") && enabled("SeatMarkerLabel")).toBe(true)
    expect(ends[0] < left && ends[1] < left).toBe(true)
    expect(bottom).toBeGreaterThan(top)
  }

  /** In the seat: the wheel's middle on the eye's left-right position, the face on and whole. */
  private seat(what: string): void {
    expect(enabled("SeatWheel") && enabled("SeatFace") && enabled("SeatDash")).toBe(true)
    const eye = findSceneObjectByName("EyeMarker").getTransform().getWorldPosition()
    const wheel = findSceneObjectByName("SeatWheel").getTransform().getWorldPosition()
    const right = inFrontOfEdge(1, 0, 0).sub(inFrontOfEdge(0, 0, 0))
    const side = wheel.sub(eye).dot(right)
    const ahead = wheel.sub(eye).dot(inFrontOfEdge(0, 0, 1).sub(inFrontOfEdge(0, 0, 0)))
    print(`[otb-handover] seat, ${what}: wheel's middle ${side.toFixed(3)} cm to the side of the eye, ${ahead.toFixed(1)} cm ahead, ${(wheel.y - eye.y).toFixed(1)} cm above it; face alpha ${this.visual("SeatFace").mainMaterial.mainPass.baseColor.w.toFixed(2)}`)
    expect(Math.abs(side) < 0.01).toBe(true)
    expect(ahead > 30 && wheel.y < eye.y - 10).toBe(true)
    expect(this.visual("SeatFace").mainMaterial.mainPass.baseColor.w).toBeCloseTo(1, 3)
  }

  /** Points round a ring's outside (its mesh has outside radius 1). */
  private rim(name: string): vec3[] {
    const m = findSceneObjectByName(name).getTransform().getWorldTransform()
    const points: vec3[] = []
    for (let i = 0; i < 16; i++) {
      points.push(m.multiplyPoint(new vec3(Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8), 0)))
    }
    return points
  }

  private visual(name: string): RenderMeshVisual {
    return findSceneObjectByName(name).getComponent("Component.RenderMeshVisual") as RenderMeshVisual
  }

  private async sit(v: VehicleSpec): Promise<void> {
    await setHead(inFrontOfEdge(0, v.driverEyeHeight.value, -v.eyeToEdge.value), inFrontOfEdge(0, 90, 100))
    await sleep(300)
  }

  private async until(done: () => boolean): Promise<void> {
    for (let i = 0; i < 80 && !done(); i++) {
      await sleep(100)
    }
  }
}
