/** Done criterion 7: dragging a bonnet-edge handle up or down moves the sight line, the hidden strip and the numbers at once, and the edge's source number changes to "set by you"; so does the child's answer under the side view. 1 m from the edge the eye and edge plates are off, on while the handle is held, off again after. */
import {CHILD_AGE_2, TALL_PICKUP} from "../Scripts/VehicleConfig"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, nextFrame} from "Leaf.lspkg/Utils/common/Utils"
import {
  enabled,
  figureLabel,
  freshStart,
  groundY,
  inFrontOfEdge,
  main,
  OtbInteractor,
  setHead,
  tagNumbers,
  text,
} from "./OtbLeafHelpers"

@component
export class OtbC7DragHandle extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    const halfWidth = TALL_PICKUP.edgeWidth.value / 2
    await setHead(inFrontOfEdge(60, 87.1, 100), inFrontOfEdge(halfWidth, TALL_PICKUP.bonnetEdgeHeight.value, 0))
    const before = main().getLastEvaluation()!
    const numbersBefore = tagNumbers()
    expect(text("EdgeLabel")).toBe(figureLabel("bonnet edge", TALL_PICKUP.bonnetEdgeHeight))
    expect(main().isEdgeSetByYou()).toBe(false)
    expect(enabled("EyeLabel") || enabled("EdgeLabel")).toBe(false)

    let frames = 0
    let dragging = true
    const drag = ix.dragBy("EdgeHandleRight", new vec3(0, 10, 0), 600)
    const ended = () => {
      dragging = false
    }
    drag.then(ended, ended)
    while (dragging) {
      await nextFrame()
      frames += enabled("EyeLabel") && enabled("EdgeLabel") ? 1 : 0
    }
    await drag
    print(`[otb-c7-drag-handle] eye and edge plates on for ${frames} frames of the drag, now eye ${enabled("EyeLabel")}, edge ${enabled("EdgeLabel")}`)
    expect(frames).toBeGreaterThan(0)
    expect(enabled("EyeLabel") || enabled("EdgeLabel")).toBe(false)
    const up = main().getLastEvaluation()!
    expect(main().isEdgeSetByYou()).toBe(true)
    expect(text("EdgeLabel").includes("(set by you)")).toBe(true)
    expect(up.lineHeightAtHead).toBeGreaterThan(before.lineHeightAtHead) // sight line moved up
    expect(up.stripCorners[2].z !== before.stripCorners[2].z).toBe(true) // strip far corner moved
    expect(tagNumbers() !== numbersBefore).toBe(true) // numbers changed
    expect(tagNumbers().includes("edge set by you")).toBe(true)

    this.childAnswerFollows("edge dragged up")

    await ix.dragBy("EdgeHandleRight", new vec3(0, -20, 0), 600)
    const down = main().getLastEvaluation()!
    expect(down.lineHeightAtHead < up.lineHeightAtHead).toBe(true)
    this.childAnswerFollows("edge dragged down")
  }

  /** The distance under the side view is the two-year-old's for the edge as it stands straight ahead of the eye (worked out here from the handles), "set by you". */
  private childAnswerFollows(what: string): void {
    const y = (name: string) => findSceneObjectByName(name).getTransform().getWorldPosition().y - groundY()
    const B = (y("EdgeHandleLeft") + y("EdgeHandleRight")) / 2 // the eye is on the centre line
    const E = y("EyeMarker")
    const h = CHILD_AGE_2.value
    const metres = ((B - h) * main().getLastEvaluation()!.eyeDistance) / (E - B) / 100
    const said = text("SV_MoreLabel")
    print(`[otb-c7-drag-handle] ${what}: "${said.replace("\n", " ")}" (worked out: ${metres.toFixed(3)} m), "${text("SV_MoreNote").replace(/\n/g, " / ")}"`)
    if (B <= h) {
      // The middle of the edge is now no higher than the two-year-old.
      expect(said).toBe("a two-year-old is never\nfully hidden here")
      expect(text("SV_MoreNote")).toBe("Source 5, 6 · edge set by you")
      return
    }
    const m = said.match(/^a two-year-old is hidden\nout to ([0-9.]+) m$/)
    expect(m !== null).toBe(true)
    expect(Math.abs(parseFloat(m![1]) - metres) < 0.08).toBe(true)
    expect(/^\([0-9.]+ to [0-9.]+ m across published\neye heights, Source 6\)\nSource 5, 6 · edge set by you$/.test(text("SV_MoreNote"))).toBe(true)
  }
}
