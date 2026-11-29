import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {HATCHBACK, TALL_PICKUP} from "../Scripts/VehicleConfig"
import {bonnetFace, enabled, figureLabel, freshStart, inFrontOfEdge, OtbInteractor, setHead, switchVehicle, text} from "./OtbLeafHelpers"

/**
 * Done criterion 1 (as approved after the first review): the large pickup is in
 * place at the start with its eye marker and bonnet edge, each labelled with its
 * height and source; one pinch on "Switch vehicle" (the corner button, or the
 * summary card's) swaps to the other stand-in with its own labels.
 */
@component
export class OtbC1ChooseAndSwap extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    expect(enabled("TallPickupStandIn")).toBe(true)
    expect(enabled("HatchbackStandIn")).toBe(false)
    expect(enabled("EyeMarker")).toBe(true)
    expect(enabled("EdgeLine")).toBe(true)
    expect(text("EyeLabel")).toBe(figureLabel("driver's eye", TALL_PICKUP.driverEyeHeight))
    expect(text("EdgeLabel")).toBe(figureLabel("bonnet edge", TALL_PICKUP.bonnetEdgeHeight))
    // Corner button, walking up to the front.
    await switchVehicle(ix)
    expect(enabled("HatchbackStandIn")).toBe(true)
    expect(enabled("TallPickupStandIn")).toBe(false)
    expect(text("EyeLabel")).toBe(figureLabel("driver's eye", HATCHBACK.driverEyeHeight))
    expect(text("EdgeLabel")).toBe(figureLabel("bonnet edge", HATCHBACK.bonnetEdgeHeight))
    // The summary card's button, standing 1 m in front: back to the large pickup, the card stays open.
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    await ix.pinch("SummaryButton")
    expect(enabled("SummaryPanel")).toBe(true)
    await ix.pinch("SwitchVehicleButton")
    expect(enabled("TallPickupStandIn")).toBe(true)
    expect(enabled("HatchbackStandIn")).toBe(false)
    expect(enabled("SummaryPanel")).toBe(true)
    expect(text("SummaryTitle")).toBe("Large pickup: hidden in front of the bonnet edge")
    expect(text("EdgeLabel")).toBe(figureLabel("bonnet edge", TALL_PICKUP.bonnetEdgeHeight))
  }
}
