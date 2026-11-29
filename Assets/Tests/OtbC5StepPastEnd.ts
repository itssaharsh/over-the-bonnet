/** Done criterion 5: staying low and stepping sideways past the end of the bonnet edge, the tag reads SEEN. */
import {TALL_PICKUP} from "../Scripts/VehicleConfig"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {bonnetFace, chooseVehicle, freshStart, inFrontOfEdge, OtbInteractor, setHead, tagNumbers, tagWord} from "./OtbLeafHelpers"

@component
export class OtbC5StepPastEnd extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    await chooseVehicle(ix, "TallPickupButton")
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")

    // Step sideways 5 cm a frame until 1 m past the right end of the edge.
    const pastEnd = TALL_PICKUP.edgeWidth.value / 2 + 100
    for (let x = 0; x <= pastEnd; x += 5) {
      await setHead(inFrontOfEdge(x, 87.1, 100), bonnetFace())
    }
    expect(tagWord()).toBe("SEEN")
    expect(tagNumbers()).toBe("your head 87.1 cm\npast the bonnet's end:\nnothing here is hidden")
  }
}
