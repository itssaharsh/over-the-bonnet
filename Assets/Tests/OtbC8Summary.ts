import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {bonnetFace, enabled, freshStart, inFrontOfEdge, OtbInteractor, setHead, text} from "./OtbLeafHelpers"

/**
 * Done criterion 8: pinching Summary shows the hidden distances for the vehicle
 * in place, worked out from the current points, in metres with the range across
 * published eye heights: 11.5, 8.5, 6.5 and 2.8 m (large pickup; 1,146 / 848 /
 * 650 / 282 cm); 4.3, 2.6, 1.4 m and "never fully hidden" (mid-size hatchback;
 * 432 / 259 / 144 cm). Start again closes the card and puts the large pickup back.
 */
@component
export class OtbC8Summary extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace()) // Summary shows with the tag, in front
    await ix.pinch("SummaryButton")
    expect(enabled("SummaryPanel")).toBe(true)
    const pickup = text("SummaryRows")
    expect(pickup.includes("Worked out live from the points: Source 1, 5, 6")).toBe(true)
    expect(pickup.includes("the ground: 11.5 m\n    (8.7 to 18.9 m across published eye heights, Source 6)")).toBe(true)
    expect(pickup.includes("something 0.30 m tall: 8.5 m")).toBe(true)
    expect(pickup.includes("something 0.50 m tall: 6.5 m")).toBe(true)
    expect(
      pickup.includes("a standing two-year-old (0.87 m, Source 8): 2.8 m\n    (2.1 to 4.7 m across published eye heights, Source 6)"),
    ).toBe(true)
    await ix.pinch("SummaryButton") // pinching again hides it
    expect(enabled("SummaryPanel")).toBe(false)
    await ix.pinch("SummaryButton")
    await ix.pinch("SwitchVehicleButton") // one pinch: the other vehicle, the card stays open
    expect(enabled("HatchbackStandIn")).toBe(true)
    const hatch = text("SummaryRows")
    expect(text("SummaryTitle")).toBe("Mid-size hatchback: hidden in front of the bonnet edge")
    expect(hatch.includes("Worked out live from the points: Source 5, 6, 7")).toBe(true)
    expect(hatch.includes("the ground: 4.3 m\n    (4.2 to 5.3 m across published eye heights, Source 6)")).toBe(true)
    expect(hatch.includes("something 0.30 m tall: 2.6 m")).toBe(true)
    expect(hatch.includes("something 0.50 m tall: 1.4 m")).toBe(true)
    expect(hatch.includes("a standing two-year-old (0.87 m, Source 8): never fully hidden")).toBe(true)
    await ix.pinch("StartAgainButton") // start again hides the card and puts the large pickup back
    expect(enabled("SummaryPanel")).toBe(false)
    expect(enabled("TallPickupStandIn")).toBe(true)
    expect(enabled("HatchbackStandIn")).toBe(false)
  }
}
