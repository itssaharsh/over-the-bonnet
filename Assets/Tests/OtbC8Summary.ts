import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {bonnetFace, enabled, freshStart, inFrontOfEdge, OtbInteractor, setHead, text} from "./OtbLeafHelpers"

/**
 * Done criterion 8: pinching Summary shows the hidden distances for the vehicle
 * in place, worked out from the current points, in metres with the range across
 * published eye heights, the standing two-year-old first and largest, then 0.50 m,
 * 0.30 m and the ground last: 2.8, 6.5, 8.5 and 11.5 m (large pickup; 282 / 650 /
 * 848 / 1,146 cm); "never fully hidden", 1.4, 2.6 and 4.3 m (mid-size hatchback;
 * 144 / 259 / 432 cm). The side view's caption says the same for the two-year-old.
 * Start again closes the card and puts the large pickup back.
 */
@component
export class OtbC8Summary extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace()) // Summary shows with the tag, in front
    expect(text("SV_MoreLabel")).toBe("a two-year-old is hidden\nout to 2.8 m")
    expect(text("SV_MoreNote")).toBe("(2.1 to 4.7 m across published\neye heights, Source 6)")
    await ix.pinch("SummaryButton")
    expect(enabled("SummaryPanel")).toBe(true)
    const pickup = text("SummaryRows")
    expect(text("SummaryHeadline")).toBe("a standing two-year-old\n(0.87 m, Source 8): 2.8 m")
    this.largest()
    this.inOrder(pickup, [
      "    (2.1 to 4.7 m across published eye heights, Source 6)",
      "something 0.50 m tall: 6.5 m",
      "something 0.30 m tall: 8.5 m",
      "the ground: 11.5 m\n    (8.7 to 18.9 m across published eye heights, Source 6)",
      "Worked out live from the points: Source 1, 5, 6",
      "Geometry only: it does not replace looking.",
    ])
    await ix.pinch("SummaryButton") // pinching again hides it
    expect(enabled("SummaryPanel")).toBe(false)
    await ix.pinch("SummaryButton")
    await ix.pinch("SwitchVehicleButton") // one pinch: the other vehicle, the card stays open
    expect(enabled("HatchbackStandIn")).toBe(true)
    const hatch = text("SummaryRows")
    expect(text("SummaryTitle")).toBe("Mid-size hatchback: hidden in front of the bonnet edge")
    expect(text("SummaryHeadline")).toBe("a standing two-year-old\n(0.87 m, Source 8): never fully hidden")
    this.inOrder(hatch, [
      "    (taller than the 0.75 m bonnet edge, Source 7)",
      "something 0.50 m tall: 1.4 m",
      "something 0.30 m tall: 2.6 m",
      "the ground: 4.3 m\n    (4.2 to 5.3 m across published eye heights, Source 6)",
      "Worked out live from the points: Source 5, 6, 7",
      "Geometry only: it does not replace looking.",
    ])
    await ix.pinch("SummaryButton") // the card closed: the caption for the hatchback
    expect(text("SV_MoreLabel")).toBe("a two-year-old is never\nfully hidden here")
    expect(enabled("SV_MoreLabel")).toBe(true)
    expect(enabled("SV_MoreNote")).toBe(false)
    await ix.pinch("SummaryButton")
    await ix.pinch("StartAgainButton") // start again hides the card and puts the large pickup back
    expect(enabled("SummaryPanel")).toBe(false)
    expect(enabled("TallPickupStandIn")).toBe(true)
    expect(enabled("HatchbackStandIn")).toBe(false)
  }

  /** These texts stand in the rows one after the other, the first at their start. */
  private inOrder(rows: string, parts: string[]): void {
    const at = parts.map((p) => rows.indexOf(p))
    expect(at[0]).toBe(0)
    for (let i = 1; i < at.length; i++) {
      expect(at[i]).toBeGreaterThan(at[i - 1])
    }
  }

  /** The two-year-old's lines are written larger than the rows and the title (each text fills its box: a line's share of its height, and both fit across). */
  private largest(): void {
    const line = (name: string): number => {
      const t = findSceneObjectByName(name).getComponent("Component.Text") as Text
      const box = t.getBoundingBox()
      return (box.top - box.bottom) / t.text.split("\n").length
    }
    const [head, rows, title] = ["SummaryHeadline", "SummaryRows", "SummaryTitle"].map(line)
    print(`[otb-c8-summary] a line is ${head.toFixed(2)} cm tall in the two-year-old's, ${rows.toFixed(2)} in the rows, ${title.toFixed(2)} in the title`)
    expect(head).toBeGreaterThan(1.3 * rows)
    expect(head).toBeGreaterThan(1.1 * title)
  }
}
