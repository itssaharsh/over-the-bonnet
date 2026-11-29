/** Done criterion 4: Tall pickup, staying at the two-year-old mark and backing away, the tag flips from HIDDEN to SEEN at the my-height mark on the ground, 282 cm from the bonnet edge with the published points, not before. */
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {bonnetFace, chooseVehicle, freshStart, inFrontOfEdge, OtbInteractor, setHead, tagWord, text} from "./OtbLeafHelpers"

@component
export class OtbC4BackAway extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    await chooseVehicle(ix, "TallPickupButton")
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")

    // The my-height mark sits 282 cm in front of the edge.
    expect(text("MyHeightLabel")).toBe("your height now first shows here\n282 cm from the edge [1, 5, 6]")
    const mark = findSceneObjectByName("MyHeightMark").getTransform().getWorldPosition()
    const edgeFoot = inFrontOfEdge(0, 0, 0)
    const markDist = Math.sqrt((mark.x - edgeFoot.x) ** 2 + (mark.z - edgeFoot.z) ** 2)
    expect(markDist).toBeCloseTo(282.45, 0)

    // Back away 1 cm a frame and record where the tag first reads SEEN.
    let seenAt = -1
    for (let d = 100; d <= 300; d += 1) {
      await setHead(inFrontOfEdge(0, 87.1, d), bonnetFace())
      if (tagWord() === "SEEN") {
        seenAt = d
        break
      }
    }
    expect(seenAt).toBe(283) // still HIDDEN at 282 cm, SEEN once past the 282.45 cm mark
  }
}
