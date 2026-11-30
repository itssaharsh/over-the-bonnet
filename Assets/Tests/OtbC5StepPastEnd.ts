/**
 * Done criterion 5: staying low and stepping sideways past the end of the
 * bonnet edge, the tag gives no answer (never SEEN), with no line and no "you"
 * in the side view; stepping back in front gives a real HIDDEN, and SEEN when tall.
 */
import {TALL_PICKUP} from "../Scripts/VehicleConfig"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {bonnetFace, enabled, freshStart, inFrontOfEdge, setHead, tagNumbers, tagWord, text} from "./OtbLeafHelpers"

const VERDICT_PARTS = ["SightLine", "SV_Line", "SV_YouBar", "SV_YouHead", "SV_YouLabel", "SV_AgeTick", "SV_AgeLabel"]

@component
export class OtbC5StepPastEnd extends Scenario {
  async run(): Promise<void> {
    await freshStart()
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")
    expect(VERDICT_PARTS.every(enabled)).toBe(true)

    // Step sideways 5 cm a frame until 1 m past the right end of the edge: HIDDEN, then no answer; SEEN never shows.
    const pastEnd = TALL_PICKUP.edgeWidth.value / 2 + 100
    const words: string[] = []
    for (let x = 0; x <= pastEnd; x += 5) {
      await setHead(inFrontOfEdge(x, 87.1, 100), bonnetFace())
      if (words[words.length - 1] !== tagWord()) {
        words.push(tagWord())
      }
    }
    print(`[otb-c5-step-past-end] stepping out: ${words.join(" -> ")}`)
    expect(words.join(" -> ")).toBe("HIDDEN -> NO ANSWER HERE")
    expect(tagNumbers()).toBe("past the bonnet's end:\nthe sides are not modelled")
    expect(text("StateTagWho")).toBe("")
    expect(VERDICT_PARTS.some(enabled)).toBe(false)
    expect(enabled("SightLineFar")).toBe(false)
    expect(enabled("MyHeightMark")).toBe(false)
    expect(enabled("MyHeightLabel")).toBe(false)

    // Past the end at full height: still no answer.
    await setHead(inFrontOfEdge(pastEnd, 150, 100), bonnetFace())
    expect(tagWord()).toBe("NO ANSWER HERE")

    // Back in front: a real answer again, both ways.
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    expect(tagWord()).toBe("SEEN")
    expect(text("StateTagWho")).toBe("from the driver's seat")
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")
    expect(tagNumbers().startsWith("your head 0.87 m\nhidden below ")).toBe(true)
    expect(VERDICT_PARTS.every(enabled)).toBe(true)
  }
}
