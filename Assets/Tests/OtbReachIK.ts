import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {createIKInteractor} from "Leaf.lspkg/Interactors/interactor/ik/visualizer/BitmojiAvatar"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {bonnetFace, enabled, freshStart, inFrontOfEdge, main, setHead} from "./OtbLeafHelpers"

/**
 * Reachability: an inverse-kinematics arm and head pinch the row under the tag
 * the way a wearer 1 m in front of the large pickup would (a failed reach is a
 * layout finding): "Leave my height here" crouched at the two-year-old mark
 * (the marker is left), then "Summary" standing at full height (the card opens).
 *
 * The IK body is created first, as in LEAF's own template, and given time to
 * load before the first reach. Created just before a reach, the first trigger
 * of a new IK body fails on any button, including ones it reaches when it has
 * loaded (build-report-5, step 1); that is the avatar loading, not the layout.
 */
@component
export class OtbReachIK extends Scenario {
  async run(): Promise<void> {
    const ik = createIKInteractor()
    await freshStart()
    await sleep(1000)
    const lookAtButton = async (head: vec3, name: string) => {
      await setHead(head, bonnetFace())
      await sleep(300)
      await setHead(head, findSceneObjectByName(name).getTransform().getWorldPosition())
      await sleep(300)
    }
    const button = (name: string) => {
      const b = findInteractablesByName(name, undefined, true)[0]
      if (!b) {
        throw new Error(`Interactable "${name}" not found or not enabled`)
      }
      return b
    }

    // Crouched at the two-year-old mark, 1 m in front: Leave my height here.
    await lookAtButton(inFrontOfEdge(0, 87.1, 100), "LeaveHeightButton")
    expect(main().getMarker() === null).toBe(true)
    await ik.trigger(button("LeaveHeightButton"))
    await sleep(500)
    expect(main().getMarker() !== null).toBe(true)

    // Standing at full height, 1 m in front: Summary.
    await lookAtButton(inFrontOfEdge(0, 150, 100), "SummaryButton")
    expect(enabled("SummaryPanel")).toBe(false)
    await ik.trigger(button("SummaryButton"))
    await sleep(500)
    expect(enabled("SummaryPanel")).toBe(true)
  }
}
