import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {TALL_PICKUP} from "../Scripts/VehicleConfig"
import {
  bonnetFace,
  freshStart,
  inFrontOfEdge,
  main,
  OtbInteractor,
  pickupEyePoint,
  setHead,
  standIns,
  text,
} from "./OtbLeafHelpers"

/**
 * From the driver's seat the sentence (worked out from the edge in use) and the
 * picture (the solid body hiding the marker by depth) must say the same thing,
 * also after a bonnet-edge handle was dragged: the solid body has to follow the
 * dragged edge. The picture is read from the drawn body itself: how much of the
 * marker, from its top down, the straight line from the eye reaches without
 * passing through the solid body's box as it stands in the scene.
 */
@component
export class OtbBugSeatAfterDrag extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()

    // Published edge: they agree (the check itself is sound).
    await freshStart()
    await this.check(ix, "published edge, 0.87 m", 87.1, 0)
    await this.check(ix, "published edge, 1.50 m", 150, 0)

    // Right handle up 15 cm: "set by you".
    await this.drag(ix, 15)
    await this.check(ix, "edge up, 0.87 m", 87.1, 0)
    expect(text("SeatLine").includes("is hidden\nbehind the bonnet.")).toBe(true)
    await this.check(ix, "edge up, 1.15 m", 115, 0)
    await this.check(ix, "edge up, 1.50 m", 150, 0)
    await this.check(ix, "edge up, 1.50 m, to the right", 150, 60)

    // Right handle down 30 cm (below the published edge).
    await this.drag(ix, -30)
    await this.check(ix, "edge down, 1.00 m", 100, 0)
    await this.check(ix, "edge down, 1.00 m, to the right", 100, 60)

    // Start again: the solid body is back at the published edge.
    await freshStart()
    await this.check(ix, "after Start again, 1.50 m", 150, 0)
    expect(main().isEdgeSetByYou()).toBe(false)

    // Past the end of the published edge: no claim that it is seen (the body's side is in the way, and is not modelled).
    await this.leaveAndSit(ix, 87.1, TALL_PICKUP.edgeWidth.value / 2 + 60)
    print(`[otb-bug-seat-after-drag] past the end, 0.87 m: picture shows the top ${this.pictureTop().toFixed(1)} cm; "${text("SeatLine").replace(/\n/g, " / ")}"`)
    expect(text("SeatLine").includes("the sides\nare not modelled")).toBe(true)
    expect(/You can see/.test(text("SeatLine"))).toBe(false)
  }

  private async drag(ix: OtbInteractor, dy: number): Promise<void> {
    const halfWidth = TALL_PICKUP.edgeWidth.value / 2
    await setHead(inFrontOfEdge(60, 87.1, 100), inFrontOfEdge(halfWidth, TALL_PICKUP.bonnetEdgeHeight.value, 0))
    await ix.dragBy("EdgeHandleRight", new vec3(0, dy, 0), 800)
    expect(main().isEdgeSetByYou()).toBe(true)
    expect(text("EdgeLabel").includes("(set by you)")).toBe(true)
  }

  private async leaveAndSit(ix: OtbInteractor, height: number, lateral: number): Promise<void> {
    await setHead(inFrontOfEdge(lateral, height, 100), lateral > 100 ? inFrontOfEdge(lateral - 60, 70, 0) : inFrontOfEdge(lateral, 70, 0))
    await sleep(200)
    await ix.pinch("LeaveHeightButton")
    expect(main().getMarker()!.height).toBeCloseTo(height, 1)
    await setHead(pickupEyePoint(), inFrontOfEdge(lateral, 90, 100))
    await sleep(300)
    expect(main().isSeatView()).toBe(true)
    expect(standIns().isSolidBody()).toBe(true)
  }

  /** Leave a marker this tall 1 m in front, sit, and compare the sentence's figure with the picture. */
  private async check(ix: OtbInteractor, what: string, height: number, lateral: number): Promise<void> {
    await this.leaveAndSit(ix, height, lateral)
    const mv = main().getLastMarkerView()!
    const seen = this.pictureTop()
    print(
      `[otb-bug-seat-after-drag] ${what}: sentence ${mv.visibleTop.toFixed(1)} cm (${mv.hidden ? "hidden" : "seen"}), picture ${seen.toFixed(1)} cm; "${text("SeatLine").replace(/\n/g, " / ")}"`,
    )
    expect(Math.abs(seen - mv.visibleTop) <= 1.5).toBe(true)
    expect(text("SeatLine").includes("hidden")).toBe(mv.hidden)
  }

  /** How much of the marker (cm from its top) the eye sees past the solid body as it is drawn. */
  private pictureTop(): number {
    const m = main().getMarker()!
    const eye = pickupEyePoint()
    let y = m.height
    while (y > 0 && !this.blocked(eye, m.base.add(new vec3(0, y, 0)))) {
      y -= 0.5
    }
    return m.height - Math.max(0, y)
  }

  /** Does the segment from a to b pass through the solid body's box? */
  private blocked(a: vec3, b: vec3): boolean {
    const body = findSceneObjectByName("Pickup_LowerBody")
    const rmv = body.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    const lo = rmv.mesh.aabbMin
    const hi = rmv.mesh.aabbMax
    const inv = body.getTransform().getInvertedWorldTransform()
    const p = inv.multiplyPoint(a)
    const d = inv.multiplyPoint(b).sub(p)
    let t0 = 0
    let t1 = 1
    for (const [o, v, l, h] of [
      [p.x, d.x, lo.x, hi.x],
      [p.y, d.y, lo.y, hi.y],
      [p.z, d.z, lo.z, hi.z],
    ]) {
      if (Math.abs(v) < 1e-9) {
        if (o < l || o > h) {
          return false
        }
        continue
      }
      const ta = (l - o) / v
      const tb = (h - o) / v
      t0 = Math.max(t0, Math.min(ta, tb))
      t1 = Math.min(t1, Math.max(ta, tb))
    }
    return t0 <= t1
  }
}
