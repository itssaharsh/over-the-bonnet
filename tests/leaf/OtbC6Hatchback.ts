/** Done criterion 6: Hatchback, 1 m in front with the head at the two-year-old mark reads SEEN; it flips to HIDDEN only below the sight line, 57.6 cm at that spot with the published points. */
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {bonnetFace, chooseVehicle, freshStart, inFrontOfEdge, moveHeadHeight, OtbInteractor, setHead, tagNumbers, tagWord} from "./OtbLeafHelpers"

@component
export class OtbC6Hatchback extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    await chooseVehicle(ix, "HatchbackButton")
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("SEEN")
    expect(tagNumbers()).toBe("your head 87.1 cm\nnothing below 57.6 cm shows here [5, 6, 7]")

    let hiddenAbove = false
    await moveHeadHeight(0, 100, 87.1, 57.7, () => {
      if (tagWord() === "HIDDEN") {
        hiddenAbove = true
      }
    })
    expect(hiddenAbove).toBe(false) // never HIDDEN while above the line
    expect(tagWord()).toBe("SEEN")
    await setHead(inFrontOfEdge(0, 57.5, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")
  }
}
