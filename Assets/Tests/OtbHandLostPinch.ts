import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {LeafHandInteractor} from "Leaf.lspkg/Interactors/interactor/LeafTwoHandInteractor"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {SIK} from "SpectaclesInteractionKit.lspkg/SIK"
import {LENS} from "../Scripts/LensDefaults"
import {bonnetFace, enabled, freshStart, idleHandAway, inFrontOfEdge, main, setHead, text} from "./OtbLeafHelpers"

/**
 * Lost hand mid-pinch. LEAF's simulated right hand (SIK's own right-hand
 * interactor; tracked only while in the camera's view) presses and holds
 * "Leave my height here" (a 4 s press: LEAF's drag with no movement); a second
 * in, the head turns away and the hand leaves the view. The hint must show and
 * the press must not count (no marker); once the hand is back in view the hint
 * goes and a new pinch leaves the marker.
 */
@component
export class OtbHandLostPinch extends Scenario {
  async run(): Promise<void> {
    await freshStart()
    await idleHandAway()
    const head = inFrontOfEdge(0, 87.1, 100)
    await setHead(head, bonnetFace())
    const right = LeafHandInteractor.get("right")
    const button = () => findInteractablesByName("LeaveHeightButton", undefined, true)[0]
    expect(main().getMarker() === null).toBe(true)

    const pressing = right.drag(button(), vec3.zero(), 4000).catch((e) => print(`[otb-hand-lost-pinch] press ended: ${e}`))
    // Wait until the press has begun (the hand first travels to the button; the preview runs at about 5 fps).
    for (let i = 0; i < 20 && !main().isButtonPressedByHand(); i++) {
      await sleep(300)
    }
    print(`[otb-hand-lost-pinch] pressed by the hand: ${main().isButtonPressedByHand()}`)
    expect(main().isButtonPressedByHand()).toBe(true)
    expect(main().isHandLost()).toBe(false)

    // Look far to the left: the hand leaves the view mid-press, SIK reports it lost.
    await setHead(head, inFrontOfEdge(-500, 87.1, 100))
    // (about 5 fps here: give SIK and the Lens a few frames to see the hand gone)
    for (let i = 0; i < 10 && !main().isHandLost(); i++) {
      await sleep(300)
      print(
        `[otb-hand-lost-pinch] t${i}: hand in view ${right.hand.inFOV()}, tracked ${SIK.HandInputData.getHand("right").isTracked()}, left tracked ${SIK.HandInputData.getHand("left").isTracked()}, ` +
          `pressed ${main().isButtonPressedByHand()}, hint ${main().isHandLost()}, marker ${main().getMarker() !== null}`,
      )
    }
    expect(main().isHandLost()).toBe(true)
    expect(enabled("IntroLine")).toBe(true)
    expect(text("IntroLine")).toBe(LENS.handHintText)
    await Promise.race([pressing, sleep(5000)])
    expect(main().getMarker() === null).toBe(true)

    // As the hint asks, the hand comes back into view (raised 50 cm in front): the hint goes; pinching again
    // leaves the marker.
    await setHead(head, bonnetFace())
    await right.hand.setScreenPosition(new vec2(0.6, 0.6), 50)
    for (let i = 0; i < 10 && main().isHandLost(); i++) {
      await sleep(300)
    }
    expect(main().isHandLost()).toBe(false)
    expect(enabled("IntroLine")).toBe(false)
    await right.trigger(button())
    await sleep(500)
    expect(main().getMarker() !== null).toBe(true)
  }
}
