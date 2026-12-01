/** Done criterion 2: large pickup (in place at the start), sitting in the driver's seat, pinching Save my eye moves the eye marker to my head and shows its height above the ground; the child's answer under the side view is then worked out from it, "set by you". The eye and edge plates, off 1 m in front, are on there just after the save, and off again later. */
import {CHILD_AGE_2, TALL_PICKUP} from "../Scripts/VehicleConfig"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {bonnetFace, enabled, freshStart, inFrontOfEdge, main, OtbInteractor, setHead, text} from "./OtbLeafHelpers"

@component
export class OtbC2SaveEye extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    expect(enabled("SaveEyeButton")).toBe(false) // not in the seat yet

    // Sit in the seat: head near, but not on, the published eye point (8.2 cm lower, 5.8 cm nearer the edge, 6 cm right).
    const seat = inFrontOfEdge(6, TALL_PICKUP.driverEyeHeight.value - 8.2, -(TALL_PICKUP.eyeToEdge.value - 5.8))
    await setHead(seat, inFrontOfEdge(6, 120, 0))
    expect(enabled("SaveEyeButton")).toBe(true)
    expect(main().isEyeSaved()).toBe(false)

    await ix.pinch("SaveEyeButton")
    expect(main().isEyeSaved()).toBe(true)
    const marker = findSceneObjectByName("EyeMarker").getTransform().getWorldPosition()
    expect(marker.distance(seat)).toBeCloseTo(0, 1)
    expect(text("EyeLabel")).toBe("driver's eye 132.0 cm\n(set by you)")
    expect(enabled("SaveEyeButton")).toBe(false)

    // In front: the two-year-old's distance from the saved eye, with no published range.
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    const B = TALL_PICKUP.bonnetEdgeHeight.value
    const d = TALL_PICKUP.eyeToEdge.value - 5.8
    const metres = ((B - CHILD_AGE_2.value) * d) / (TALL_PICKUP.driverEyeHeight.value - 8.2 - B) / 100
    print(`[otb-c2-save-eye] "${text("SV_MoreLabel").replace("\n", " ")}" (worked out: ${metres.toFixed(3)} m), "${text("SV_MoreNote")}"`)
    expect(text("SV_MoreLabel")).toBe(`a two-year-old is hidden\nout to ${metres.toFixed(1)} m`)
    expect(text("SV_MoreNote")).toBe("Source 1 · eye set by you")

    // The plates with the eye just saved, 1 m in front; then, once it is no longer just saved, off.
    const on = () => [enabled("EyeLabel"), enabled("EdgeLabel")]
    const justSaved = on()
    expect(justSaved[0] && justSaved[1]).toBe(true)
    for (let i = 0; i < 150 && (on()[0] || on()[1]); i++) {
      await sleep(100)
    }
    print(`[otb-c2-save-eye] 1 m in front: eye and edge plates ${justSaved} just after the save, ${on()} later`)
    expect(on()[0] || on()[1]).toBe(false)
  }
}
