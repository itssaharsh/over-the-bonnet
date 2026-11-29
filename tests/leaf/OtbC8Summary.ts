/** Done criterion 8: pinching Summary shows the hidden distances for the chosen vehicle, worked out from the current points: 1,146, 848, 650 and 282 cm (tall pickup); 432, 259, 144 cm and "never fully hidden" (hatchback). */
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {chooseVehicle, enabled, freshStart, OtbInteractor, text} from "./OtbLeafHelpers"

@component
export class OtbC8Summary extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    await chooseVehicle(ix, "TallPickupButton")
    await ix.pinch("SummaryButton")
    expect(enabled("SummaryPanel")).toBe(true)
    const pickup = text("SummaryRows")
    expect(pickup.includes("the ground: 1,146 cm [1, 5, 6]")).toBe(true)
    expect(pickup.includes("a 30 cm thing: 848 cm [1, 5, 6]")).toBe(true)
    expect(pickup.includes("a 50 cm thing: 650 cm [1, 5, 6]")).toBe(true)
    expect(pickup.includes("a standing two-year-old (87.1 cm [8]): 282 cm [1, 5, 6]")).toBe(true)

    await ix.pinch("SummaryButton") // pinching again hides it
    expect(enabled("SummaryPanel")).toBe(false)

    await ix.pinch("SummaryButton")
    await ix.pinch("SwitchVehicleButton")
    await ix.pinch("HatchbackButton")
    await ix.pinch("SummaryButton")
    const hatch = text("SummaryRows")
    expect(hatch.includes("the ground: 432 cm [5, 6, 7]")).toBe(true)
    expect(hatch.includes("a 30 cm thing: 259 cm [5, 6, 7]")).toBe(true)
    expect(hatch.includes("a 50 cm thing: 144 cm [5, 6, 7]")).toBe(true)
    expect(hatch.includes("never fully hidden")).toBe(true)

    await ix.pinch("StartAgainButton") // start again hides the card
    expect(enabled("SummaryPanel")).toBe(false)
    expect(enabled("ChooserPanel")).toBe(true)
  }
}
