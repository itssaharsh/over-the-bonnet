import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {createIKInteractor} from "Leaf.lspkg/Interactors/interactor/ik/visualizer/BitmojiAvatar"
import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {bonnetFace, freshStart, inFrontOfEdge, main, setHead} from "./OtbLeafHelpers"

/**
 * Reachability: an inverse-kinematics arm and head pinch "Leave my height here"
 * the way a crouching wearer 1 m in front of the large pickup would (a failed
 * reach is a layout finding). The marker is then left.
 */
@component
export class OtbReachIK extends Scenario {
  async run(): Promise<void> {
    await freshStart()
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    await sleep(300)
    // Look at the button, as a wearer does before pinching it.
    const button = findSceneObjectByName("LeaveHeightButton").getTransform().getWorldPosition()
    await setHead(inFrontOfEdge(0, 87.1, 100), button)
    await sleep(300)
    expect(main().getMarker() === null).toBe(true)
    const ik = createIKInteractor()
    await ik.trigger(findInteractableByName("LeaveHeightButton"))
    await sleep(500)
    expect(main().getMarker() !== null).toBe(true)
  }
}
