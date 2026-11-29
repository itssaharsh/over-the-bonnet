/** Done criterion 1: pinching Tall pickup or Hatchback shows that vehicle with its eye marker and bonnet edge, each labelled with its height and source number; pinching the other swaps it. */
import {HATCHBACK, TALL_PICKUP} from "../Scripts/VehicleConfig"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {chooseVehicle, enabled, figureLabel, freshStart, OtbInteractor, text} from "./OtbLeafHelpers"

@component
export class OtbC1ChooseAndSwap extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    expect(enabled("ChooserPanel")).toBe(true)
    expect(enabled("TallPickupStandIn")).toBe(false)

    await chooseVehicle(ix, "TallPickupButton")
    expect(enabled("TallPickupStandIn")).toBe(true)
    expect(enabled("HatchbackStandIn")).toBe(false)
    expect(enabled("EyeMarker")).toBe(true)
    expect(enabled("EdgeLine")).toBe(true)
    expect(text("EyeLabel")).toBe(figureLabel("driver's eye", TALL_PICKUP.driverEyeHeight))
    expect(text("EdgeLabel")).toBe(figureLabel("bonnet edge", TALL_PICKUP.bonnetEdgeHeight))
    expect(enabled("ChooserPanel")).toBe(false)

    // Vehicle buttons come back from the summary card.
    await ix.pinch("SummaryButton")
    expect(enabled("SummaryPanel")).toBe(true)
    await ix.pinch("SwitchVehicleButton")
    expect(enabled("ChooserPanel")).toBe(true)
    await ix.pinch("HatchbackButton")
    expect(enabled("HatchbackStandIn")).toBe(true)
    expect(enabled("TallPickupStandIn")).toBe(false)
    expect(text("EyeLabel")).toBe(figureLabel("driver's eye", HATCHBACK.driverEyeHeight))
    expect(text("EdgeLabel")).toBe(figureLabel("bonnet edge", HATCHBACK.bonnetEdgeHeight))
  }
}
