import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {bonnetFace, enabled, inFrontOfEdge, moveHeadHeight, setHead, tagNumbers, tagWord, text} from "./OtbLeafHelpers"

/**
 * Done criterion 10: on first launch, with no pinch at all, walking to 1 m in
 * front of the large pickup and sinking to the two-year-old mark shows HIDDEN.
 * (No freshStart: LEAF has just reset the Lens, and nothing calls Start again.)
 */
@component
export class OtbC10FirstLaunch extends Scenario {
  async run(): Promise<void> {
    await sleep(1500) // the Lens places the large pickup 6 m ahead while the head pose settles
    expect(enabled("TallPickupStandIn")).toBe(true)
    expect(enabled("IntroLine")).toBe(true)
    expect(text("IntroLine").includes("Walk to the front and crouch.")).toBe(true)
    // Walk up to 1 m in front, standing, 10 cm a frame.
    for (let d = 600; d >= 100; d -= 10) {
      await setHead(inFrontOfEdge(0, 150, d), bonnetFace())
    }
    await sleep(900) // the first line fades out (0.6 s) once inside the zone in front
    expect(enabled("IntroLine")).toBe(false)
    expect(enabled("StateTag")).toBe(true)
    expect(tagWord()).toBe("SEEN")
    // Sink to the two-year-old mark (87.1 cm), 1 cm a frame, like holding Q.
    await moveHeadHeight(0, 100, 150, 87.1, () => {})
    expect(tagWord()).toBe("HIDDEN")
    expect(tagNumbers()).toBe("your head 0.87 m\nhidden below 1.06 m here\nSource 1, 5, 6")
  }
}
