import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {LeafHandInteractor} from "Leaf.lspkg/Interactors/interactor/LeafTwoHandInteractor"
import {findSceneObjectByName, nextFrame, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {SIK} from "SpectaclesInteractionKit.lspkg/SIK"
import {LENS} from "../Scripts/LensDefaults"
import {bonnetFace, enabled, freshStart, idleHandAway, inFrontOfEdge, main, setHead, text} from "./OtbLeafHelpers"

/**
 * Lost hand mid-drag. LEAF's simulated right hand drives SIK's own right-hand
 * interactor, and SIK counts it as tracked only while it is in the camera's view
 * (LEAF's TrackedHandWrapper), so turning the head away takes the hand away the
 * way it happens on glasses. A slow drag on the right edge handle; a second in,
 * the head turns away. The handle must stay where it was last held (no jump, no
 * drift while LEAF keeps moving the lost hand), the hint must show, and once the
 * hand is back in view the hint goes and a new drag moves the handle.
 */
@component
export class OtbHandLostDrag extends Scenario {
  async run(): Promise<void> {
    await freshStart()
    await idleHandAway()
    const head = inFrontOfEdge(0, 150, 150)
    await setHead(head, bonnetFace())
    const right = LeafHandInteractor.get("right")
    const handle = findInteractablesByName("EdgeHandleRight", undefined, true)[0]
    const pos = () => findSceneObjectByName("EdgeHandleRight").getTransform().getWorldPosition()
    const start = pos()
    // Look at the handle while dragging it, as a wearer does (glasses only track a hand they can see).
    await setHead(head, start.add(new vec3(0, 20, 0)))

    const dragging = right.drag(handle, new vec3(0, 40, 0), 5000).catch((e) => print(`[otb-hand-lost-drag] drag ended: ${e}`))
    // Wait until the drag has really begun (the hand first travels to the handle), looking every frame: LEAF's hand
    // goes on rising, and at a low frame rate it can leave the view by itself before the head turns.
    for (let i = 0; i < 100 && pos().distance(start) < 3; i++) {
      await nextFrame()
      const h = SIK.HandInputData.getHand("right")
      print(
        `[otb-hand-lost-drag] t${i}: handle +${pos().sub(start).length.toFixed(1)} cm, hand tracked ${h.isTracked()}, ` +
          `hint ${main().isHandLost()}`,
      )
    }
    const beforeTurn = pos()
    print(`[otb-hand-lost-drag] moved ${beforeTurn.sub(start).length.toFixed(1)} cm before the hand was lost`)
    expect(beforeTurn.distance(start) > 0.5).toBe(true)
    expect(main().isHandLost()).toBe(false)

    // Look far to the left: the right hand leaves the view, SIK reports it lost.
    await setHead(head, inFrontOfEdge(-500, 150, 150))
    // (about 5 fps here: give SIK and the Lens a few frames to see the hand gone)
    for (let i = 0; i < 10 && !main().isHandLost(); i++) {
      await sleep(300)
    }
    expect(main().isHandLost()).toBe(true)
    expect(enabled("IntroLine")).toBe(true)
    expect(text("IntroLine")).toBe(LENS.handHintText)
    const atLoss = pos()
    print(`[otb-hand-lost-drag] at loss ${atLoss.sub(beforeTurn).length.toFixed(1)} cm from the last sample`)
    expect(atLoss.distance(beforeTurn) < 8).toBe(true)
    await sleep(1500)
    expect(pos().distance(atLoss) < 0.5).toBe(true)
    await Promise.race([dragging, sleep(4000)])
    expect(pos().distance(atLoss) < 0.5).toBe(true)

    // As the hint asks, the hand comes back into view (raised 50 cm in front): the hint goes, the handle is
    // where it was left, and it can be dragged again.
    await setHead(head, start.add(new vec3(0, 20, 0)))
    print(`[otb-hand-lost-drag] looking back, hand in view: ${right.hand.inFOV()}`)
    await right.hand.setScreenPosition(new vec2(0.6, 0.6), 50)
    await sleep(600)
    print(`[otb-hand-lost-drag] hand raised, tracked: ${SIK.HandInputData.getHand("right").isTracked()}`)
    expect(main().isHandLost()).toBe(false)
    expect(enabled("IntroLine")).toBe(false)
    const kept = pos()
    expect(kept.distance(atLoss) < 0.5).toBe(true)
    await right.drag(handle, new vec3(0, -10, 0), 1500)
    await sleep(300)
    print(`[otb-hand-lost-drag] retry moved ${pos().sub(kept).length.toFixed(1)} cm`)
    expect(pos().distance(kept) > 0.5).toBe(true)
  }
}
