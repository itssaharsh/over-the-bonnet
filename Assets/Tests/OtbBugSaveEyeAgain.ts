import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {formatTenthCm} from "../Scripts/SightLine"
import {enabled, freshStart, groundY, inFrontOfEdge, main, OtbInteractor, pickupEyePoint, setHead, text} from "./OtbLeafHelpers"

/**
 * Bug fixed in session 5: after Save my eye the button never came back, so an
 * eye saved from the wrong spot could only be undone by Start again (which
 * also removes the marker). Now, still in the seat, it comes back once the head
 * is 10 cm from the saved eye, and saving again moves the eye there.
 */
@component
export class OtbBugSaveEyeAgain extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    const seat = pickupEyePoint()
    const ahead = inFrontOfEdge(0, 80, 100)
    await setHead(seat, ahead)
    await ix.pinch("SaveEyeButton")
    expect(main().isEyeSaved()).toBe(true)
    expect(enabled("SaveEyeButton")).toBe(false)

    // 20 cm lower, still in the seat: the button is back; pinching it saves the eye again there.
    const lower = seat.add(new vec3(0, -20, 0))
    await setHead(lower, ahead)
    expect(enabled("SaveEyeButton")).toBe(true)
    await ix.pinch("SaveEyeButton")
    const eye = findSceneObjectByName("EyeMarker").getTransform().getWorldPosition()
    expect(eye.distance(lower) < 0.5).toBe(true)
    expect(text("EyeLabel")).toBe(`driver's eye ${formatTenthCm(lower.y - groundY())} cm\n(set by you)`)
    // Sitting at the saved eye, it stays out of the way.
    expect(enabled("SaveEyeButton")).toBe(false)
  }
}
