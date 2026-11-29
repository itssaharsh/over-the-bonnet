/** Done criterion 3: Tall pickup, 1 m in front at full height reads SEEN; sinking to the two-year-old mark flips it to HIDDEN as the head goes under the sight line, with the line drawn over the head; rising flips it back. */
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {
  bonnetFace,
  chooseVehicle,
  enabled,
  freshStart,
  inFrontOfEdge,
  main,
  moveHeadHeight,
  OtbInteractor,
  setHead,
  tagNumbers,
  tagWord,
} from "./OtbLeafHelpers"

@component
export class OtbC3CrouchFlip extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    await chooseVehicle(ix, "TallPickupButton")

    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    expect(enabled("StateTag")).toBe(true)
    expect(tagWord()).toBe("SEEN")
    expect(tagNumbers()).toBe("your head 150.0 cm\nnothing below 105.5 cm shows here [1, 5, 6]")

    // Hold Q: sink 1 cm a frame to the two-year-old mark (87.1 cm), noting where the tag flips.
    let flippedAt = -1
    await moveHeadHeight(0, 100, 150, 87.1, (h) => {
      if (flippedAt < 0 && tagWord() === "HIDDEN") {
        flippedAt = h
      }
    })
    expect(tagWord()).toBe("HIDDEN")
    expect(flippedAt).toBeGreaterThan(104.4) // flips as the head passes under 105.5 cm
    expect(flippedAt < 105.6).toBe(true)
    const e = main().getLastEvaluation()!
    expect(e.hidden).toBe(true)
    expect(e.lineHeightAtHead).toBeGreaterThan(e.headHeight) // the line passes over the head
    expect(enabled("SightLine")).toBe(true)

    // Hold E: rise again.
    await moveHeadHeight(0, 100, 87.1, 120, () => {})
    expect(tagWord()).toBe("SEEN")
  }
}
