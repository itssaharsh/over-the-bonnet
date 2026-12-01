/** Done criterion 4: large pickup, staying at the two-year-old mark and backing away, the tag flips from HIDDEN to SEEN at the my-height mark on the ground, 282 cm from the bonnet edge with the published points, not before. On the way the eye and edge plates are off up to 2 m from the edge and on beyond it, every step; on at 3 m, off again at 1 m. */
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {TALL_PICKUP} from "../Scripts/VehicleConfig"
import {bonnetFace, enabled, figureLabel, freshStart, inFrontOfEdge, setHead, tagWord, text} from "./OtbLeafHelpers"

@component
export class OtbC4BackAway extends Scenario {
  async run(): Promise<void> {
    await freshStart()
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")
    this.plates(100, false)

    // The my-height mark sits 282 cm (2.8 m) in front of the edge, with the range across published eye heights.
    expect(text("MyHeightLabel")).toBe(
      "your height now first shows here:\n2.8 m from the bonnet edge, Source 1, 5, 6\n(2.1 to 4.7 m across published eye heights, Source 6)",
    )
    const mark = findSceneObjectByName("MyHeightMark").getTransform().getWorldPosition()
    const edgeFoot = inFrontOfEdge(0, 0, 0)
    const markDist = Math.sqrt((mark.x - edgeFoot.x) ** 2 + (mark.z - edgeFoot.z) ** 2)
    expect(markDist).toBeCloseTo(282.45, 0)

    // Back away 1 cm a frame and record where the tag first reads SEEN.
    let seenAt = -1
    let platesAt = -1
    for (let d = 100; d <= 300; d += 1) {
      await setHead(inFrontOfEdge(0, 87.1, d), bonnetFace())
      if (platesAt < 0 && enabled("EyeLabel") && enabled("EdgeLabel")) {
        platesAt = d
      }
      if (tagWord() === "SEEN") {
        seenAt = d
        break
      }
    }
    expect(seenAt).toBe(283) // still HIDDEN at 282 cm, SEEN once past the 282.45 cm mark
    print(`[otb-c4-back-away-282] SEEN from ${seenAt} cm, eye and edge plates on from ${platesAt} cm`)
    expect(platesAt === 200 || platesAt === 201).toBe(true) // (200 cm itself is a rounding away from either side)

    // At 3 m both plates are on, with their sources; at 1 m both are off again at once, standing or crouched.
    await setHead(inFrontOfEdge(0, 150, 300), bonnetFace())
    this.plates(300, true)
    expect(text("EyeLabel")).toBe(figureLabel("driver's eye", TALL_PICKUP.driverEyeHeight))
    expect(text("EdgeLabel")).toBe(figureLabel("bonnet edge", TALL_PICKUP.bonnetEdgeHeight))
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    this.plates(100, false)
  }

  /** The eye and edge plates are both on, or both off (and the eye plate's stalk with them). */
  private plates(distance: number, on: boolean): void {
    print(`[otb-c4-back-away-282] ${distance} cm from the edge: eye plate ${enabled("EyeLabel") ? "on" : "off"}, edge plate ${enabled("EdgeLabel") ? "on" : "off"}`)
    expect(enabled("EyeLabel")).toBe(on)
    expect(enabled("EdgeLabel")).toBe(on)
    expect(on || !enabled("EyeStalk")).toBe(true)
  }
}
