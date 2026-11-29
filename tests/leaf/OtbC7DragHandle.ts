/** Done criterion 7: dragging a bonnet-edge handle up or down moves the sight line, the hidden strip and the numbers at once, and the edge's source number changes to "set by you". */
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {chooseVehicle, freshStart, inFrontOfEdge, main, OtbInteractor, setHead, tagNumbers, text} from "./OtbLeafHelpers"

@component
export class OtbC7DragHandle extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    await chooseVehicle(ix, "TallPickupButton")
    await setHead(inFrontOfEdge(60, 87.1, 100), inFrontOfEdge(94.7, 115.6, 0))
    const before = main().getLastEvaluation()!
    const numbersBefore = tagNumbers()
    expect(text("EdgeLabel")).toBe("bonnet edge 115.6 cm [1]")
    expect(main().isEdgeSetByYou()).toBe(false)

    await ix.dragBy("EdgeHandleRight", new vec3(0, 10, 0), 600)
    const up = main().getLastEvaluation()!
    expect(main().isEdgeSetByYou()).toBe(true)
    expect(text("EdgeLabel").includes("(set by you)")).toBe(true)
    expect(up.lineHeightAtHead).toBeGreaterThan(before.lineHeightAtHead) // sight line moved up
    expect(up.stripCorners[2].z !== before.stripCorners[2].z).toBe(true) // strip far corner moved
    expect(tagNumbers() !== numbersBefore).toBe(true) // numbers changed
    expect(tagNumbers().includes("edge set by you")).toBe(true)

    await ix.dragBy("EdgeHandleRight", new vec3(0, -20, 0), 600)
    const down = main().getLastEvaluation()!
    expect(down.lineHeightAtHead < up.lineHeightAtHead).toBe(true)
  }
}
