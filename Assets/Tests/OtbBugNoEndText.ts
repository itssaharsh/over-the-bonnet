import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {
  bonnetFace,
  enabled,
  freshStart,
  groundY,
  inFrontOfEdge,
  main,
  OtbInteractor,
  pickupEyePoint,
  setHead,
  tagNumbers,
  tagWord,
  text,
} from "./OtbLeafHelpers"

/**
 * Bug fixed in session 5: when the bonnet edge was above the eye in use, the
 * Lens wrote "no end m" (my-height label, side view caption, every summary row)
 * and drew the my-height mark 26 m away. Here the eye is saved low in the seat
 * (95 cm, under the large pickup's bonnet edge): the summary must say "hidden at
 * any distance", no text may read "no end", and no mark is drawn.
 */
@component
export class OtbBugNoEndText extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    const seat = pickupEyePoint()
    const low = new vec3(seat.x, groundY() + 95, seat.z) // 95 cm above the ground, still in the seat band
    await setHead(low, inFrontOfEdge(0, 60, 100))
    await ix.pinch("SaveEyeButton")
    expect(main().isEyeSaved()).toBe(true)

    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")
    expect(/no end|NaN/.test(tagNumbers())).toBe(false)
    expect(/no end|NaN/.test(text("MyHeightLabel"))).toBe(false)
    expect(/no end|NaN/.test(text("SV_MoreLabel") + text("SV_MoreNote"))).toBe(false)
    expect(text("SV_MoreLabel")).toBe("a two-year-old is hidden\nat any distance")
    expect(text("SV_MoreNote")).toBe("(the bonnet edge is above the eye)\nSource 1 · eye set by you")
    expect(enabled("MyHeightMark")).toBe(false)

    await ix.pinch("SummaryButton")
    expect(enabled("SummaryPanel")).toBe(true)
    const rows = main().getSummaryRows().join("\n")
    expect(text("SummaryHeadline")).toBe("a standing two-year-old\n(0.87 m, Source 8): hidden at any distance")
    expect(rows.startsWith(text("SummaryHeadline") + "\n    (the bonnet edge is above the eye)")).toBe(true)
    expect(rows.includes("the ground: hidden at any distance\n    (the bonnet edge is above the eye)")).toBe(true)
    expect(rows.includes("no end")).toBe(false)
  }
}
