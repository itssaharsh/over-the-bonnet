/** Done criterion 6: mid-size hatchback, 1 m in front with the head at the two-year-old mark reads SEEN; it flips to HIDDEN only below the sight line, 57.6 cm at that spot with the published points. */
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {bonnetFace, freshStart, inFrontOfEdge, moveHeadHeight, OtbInteractor, setHead, switchVehicle, tagNumbers, tagWord} from "./OtbLeafHelpers"

@component
export class OtbC6Hatchback extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    await switchVehicle(ix) // one pinch on the corner Switch vehicle: the mid-size hatchback
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("SEEN")
    expect(tagNumbers()).toBe("your head 0.87 m\nhidden below 0.58 m here\nSource 5, 6, 7") // 57.6 cm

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
