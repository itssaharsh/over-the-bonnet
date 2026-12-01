/**
 * Done criterion 5: staying low, 1 m in front, and stepping sideways, the tag
 * stays HIDDEN as long as the driver's line of sight crosses the bonnet edge
 * (still at 1.10 m from the centre); where it passes beside the end it reads
 * NOT CHECKED HERE (at 1.60 m; never SEEN), with no line and no "you" in the
 * side view; stepping back in front gives a real HIDDEN, and SEEN when tall.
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

    // Step sideways 5 cm a frame until 1 m past the right end of the edge: HIDDEN, then NOT CHECKED HERE; SEEN never shows.
    const pastEnd = TALL_PICKUP.edgeWidth.value / 2 + 100
    const words: string[] = []
    const at: {[x: number]: string} = {}
    let firstNotChecked = -1
    for (let x = 0; x <= pastEnd; x += 5) {
      await setHead(inFrontOfEdge(x, 87.1, 100), bonnetFace())
      at[x] = tagWord()
      if (words[words.length - 1] !== at[x]) {
        words.push(at[x])
      }
      if (firstNotChecked < 0 && at[x] === "NOT CHECKED HERE") {
        firstNotChecked = x
      }
    }
    print(
      `[otb-c5-step-past-end] stepping out: ${words.join(" -> ")}; 1.10 m: ${at[110]}; 1.60 m: ${at[160]}; first NOT CHECKED HERE at ${firstNotChecked} cm`,
    )
    expect(words.join(" -> ")).toBe("HIDDEN -> NOT CHECKED HERE")
    expect(at[110]).toBe("HIDDEN")
    expect(at[160]).toBe("NOT CHECKED HERE")
    // The first step past where the line from the eye over the edge's end reaches, 1 m out (similar triangles).
    const d = TALL_PICKUP.eyeToEdge.value
    const boundary = ((TALL_PICKUP.edgeWidth.value / 2) * (d + 100)) / d
    expect(firstNotChecked).toBe(Math.ceil(boundary / 5) * 5)

    // At 1.60 m: the neutral state and nothing drawn that would read as an answer.
    await setHead(inFrontOfEdge(160, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("NOT CHECKED HERE")
    expect(enabled("StateTagWord")).toBe(true)
    expect(tagNumbers()).toBe("past the bonnet's end:\nthe sides are not modelled")
    expect(text("StateTagWho")).toBe("")
    expect(VERDICT_PARTS.some(enabled)).toBe(false)
    expect(enabled("SightLineFar")).toBe(false)
    expect(enabled("MyHeightMark")).toBe(false)
    expect(enabled("MyHeightLabel")).toBe(false)

    // Past the end at full height: still not checked.
    await setHead(inFrontOfEdge(pastEnd, 150, 100), bonnetFace())
    expect(tagWord()).toBe("NOT CHECKED HERE")

    // Low again past the end, then stepping back: a real HIDDEN at 1.10 m and in front, with the line; rising gives SEEN.
    await setHead(inFrontOfEdge(160, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("NOT CHECKED HERE")
    await setHead(inFrontOfEdge(110, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")
    expect(VERDICT_PARTS.every(enabled)).toBe(true)
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")
    expect(tagNumbers().startsWith("your head 0.87 m\nhidden below ")).toBe(true)
    expect(VERDICT_PARTS.every(enabled)).toBe(true)
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    expect(tagWord()).toBe("SEEN")
    expect(text("StateTagWho")).toBe("from the driver's seat")
  }
}
