/** Reachability: an inverse-kinematics arm pinches the vehicle buttons the way a standing wearer would (a failed reach is a layout finding). */
import {createIKInteractor} from "Leaf.lspkg/Interactors/interactor/ik/visualizer/BitmojiAvatar"
import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {enabled, freshStart} from "./OtbLeafHelpers"

@component
export class OtbReachIK extends Scenario {
  async run(): Promise<void> {
    await freshStart()
    const ik = createIKInteractor()
    await ik.trigger(findInteractableByName("TallPickupButton"))
    await sleep(500)
    expect(enabled("TallPickupStandIn")).toBe(true)
  }
}
