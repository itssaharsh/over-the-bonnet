/** Done criterion 2: Tall pickup, sitting in the driver's seat, pinching Save my eye moves the eye marker to my head and shows its height above the ground. */
import {TALL_PICKUP} from "../Scripts/VehicleConfig"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {chooseVehicle, enabled, freshStart, inFrontOfEdge, main, OtbInteractor, setHead, text} from "./OtbLeafHelpers"

@component
export class OtbC2SaveEye extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    await chooseVehicle(ix, "TallPickupButton")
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
    expect(text("EyeLabel")).toBe("driver's eye 132.0 cm (set by you)")
    expect(enabled("SaveEyeButton")).toBe(false)
  }
}
