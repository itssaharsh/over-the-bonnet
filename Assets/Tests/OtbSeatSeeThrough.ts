import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {LeafHandInteractor} from "Leaf.lspkg/Interactors/interactor/LeafTwoHandInteractor"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {SIK} from "SpectaclesInteractionKit.lspkg/SIK"
import {RectangleButton} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/RectangleButton"
import {LENS} from "../Scripts/LensDefaults"
import {TALL_PICKUP} from "../Scripts/VehicleConfig"
import {
  bonnetFace,
  enabled,
  figureBounds,
  freshStart,
  idleHandAway,
  inFrontOfEdge,
  main,
  OtbInteractor,
  pickupEyePoint,
  setHead,
  standIns,
  text,
} from "./OtbLeafHelpers"

/**
 * "Hold to see through the bonnet", in the driver's seat with a marker left (0.87 m,
 * 1 m in front). The body is solid and the figure's head is under the edge as
 * seen from the eye point; while LEAF's simulated right hand presses and holds
 * the button the body has the see-through material and the hint shows; let go,
 * it is solid again and the hint is gone. The seat line is the same throughout.
 * A hand lost while holding puts the body back to solid, and it stays solid
 * until a new press. The button is there only in the seat view with a marker.
 */
@component
export class OtbSeatSeeThrough extends Scenario {
  private line = ""

  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()

    // No marker: in the seat there is no button.
    await this.sit()
    expect(main().isSeatView()).toBe(false)
    expect(enabled("SeeThroughButton")).toBe(false)

    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    const clear = this.bodyMaterial()
    await ix.pinch("LeaveHeightButton")
    expect(main().getMarker()!.height).toBeCloseTo(87.1, 1)
    // A marker left, but not in the seat: no button.
    expect(enabled("SeeThroughButton")).toBe(false)

    // In the seat: solid, the figure under the edge, the button there.
    await this.sit()
    expect(main().isSeatView()).toBe(true)
    this.line = text("SeatLine")
    expect(this.line).toBe("Your 0.87 m figure is hidden\nbehind the bonnet.\nIt stands 1.0 m beyond the edge.")
    expect(this.figureUnderEdge()).toBe(true)
    expect(enabled("SeeThroughButton")).toBe(true)
    this.checkTarget()
    this.expectSolid("in the seat")

    // Press and hold: see-through, the hint, the same sentence, the figure drawn.
    const right = LeafHandInteractor.get("right")
    // LEAF's idle left hand out of view: the Lens asks for a hand only while neither is tracked.
    await idleHandAway()
    const pressing = this.press(right)
    await this.until(() => main().isSeeThrough())
    print(`[otb-seat-see-through] held: body ${this.bodyMaterial()}, hint "${enabled("SeeThroughHint") ? text("SeeThroughHint") : ""}", line "${text("SeatLine").replace(/\n/g, " / ")}"`)
    expect(main().isSeeThrough()).toBe(true)
    await sleep(400)
    expect(standIns().isSolidBody()).toBe(false)
    expect(this.bodyMaterial()).toBe(clear)
    expect(enabled("SeeThroughHint")).toBe(true)
    expect(text("SeeThroughHint")).toBe(LENS.seeThroughHintText)
    expect(text("SeatLine")).toBe(this.line)
    expect(enabled("SeatLine")).toBe(true)
    expect(figureBounds().drawn).toBe(figureBounds().parts)

    // Let go: solid again, the hint gone.
    await pressing
    await this.until(() => !main().isSeeThrough())
    this.expectSolid("released")
    expect(enabled("SaveEyeButton")).toBe(true)

    // Hand lost while holding: solid again (the safe state), and the Lens asks for the hand.
    const again = this.press(right)
    await this.until(() => main().isSeeThrough())
    expect(main().isSeeThrough()).toBe(true)
    await setHead(pickupEyePoint(), inFrontOfEdge(0, 130, -700)) // look back over the shoulder: neither hand in view
    await this.until(() => main().isHandLost())
    print(
      `[otb-seat-see-through] hand lost: in view ${right.hand.inFOV()}, tracked right ${SIK.HandInputData.getHand("right").isTracked()} left ${SIK.HandInputData.getHand("left").isTracked()}, ` +
        `see-through ${main().isSeeThrough()}, hint ${main().isHandLost()}`,
    )
    expect(main().isHandLost()).toBe(true)
    this.expectSolid("hand lost")
    expect(text("IntroLine")).toBe(LENS.handHintText)
    await Promise.race([again, sleep(5000)])
    this.expectSolid("after the lost press")

    // The hand back in view: still solid; a new press sees through again.
    await this.sit()
    await right.hand.setScreenPosition(new vec2(0.6, 0.6), 50)
    await this.until(() => !main().isHandLost())
    this.expectSolid("hand back")
    const third = this.press(right)
    await this.until(() => main().isSeeThrough())
    expect(main().isSeeThrough()).toBe(true)
    expect(text("SeatLine")).toBe(this.line)
    await third
    await this.until(() => !main().isSeeThrough())
    this.expectSolid("released again")

    // Out of the seat, and with the marker gone: no button, no hint.
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(enabled("SeeThroughButton")).toBe(false)
    expect(enabled("SeeThroughHint")).toBe(false)
    main().startAgain()
    await this.sit()
    expect(enabled("SeeThroughButton")).toBe(false)
  }

  private async sit(): Promise<void> {
    await setHead(pickupEyePoint(), inFrontOfEdge(0, 90, 100))
    await sleep(300)
  }

  /** LEAF's hand presses the button and holds it for 3 s (its drag with no movement). */
  private press(hand: ReturnType<typeof LeafHandInteractor.get>): Promise<void> {
    const button = findInteractablesByName("SeeThroughButton", undefined, true)[0]
    return hand.drag(button, vec3.zero(), 3000).catch((e) => print(`[otb-seat-see-through] press ended: ${e}`))
  }

  /** Waits (up to 8 s) for a state: the simulated hand takes a while to travel, and the preview may run slowly. */
  private async until(done: () => boolean): Promise<void> {
    for (let i = 0; i < 80 && !done(); i++) {
      await sleep(100)
    }
  }

  private bodyMaterial(): string {
    const rmv = findSceneObjectByName("Pickup_LowerBody").getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    return `${rmv.mainMaterial.name}, depth write ${rmv.mainMaterial.mainPass.depthWrite}`
  }

  /** Solid (its material writes depth, so it hides the figure), no hint, the sentence unchanged. */
  private expectSolid(when: string): void {
    print(`[otb-seat-see-through] ${when}: body ${this.bodyMaterial()}`)
    expect(main().isSeeThrough()).toBe(false)
    expect(standIns().isSolidBody()).toBe(true)
    expect(this.bodyMaterial().includes("depth write true")).toBe(true)
    expect(enabled("SeeThroughHint")).toBe(false)
    expect(text("SeatLine")).toBe(this.line)
  }

  /** Seen from the eye point, the top of the figure's head is lower than the bonnet edge in front of it. */
  private figureUnderEdge(): boolean {
    const eye = pickupEyePoint()
    const down = (p: vec3) => (Math.atan2(eye.y - p.y, Math.hypot(p.x - eye.x, p.z - eye.z)) * 180) / Math.PI
    const head = down(main().getMarker()!.base.add(new vec3(0, figureBounds().top, 0)))
    const edge = down(inFrontOfEdge(0, TALL_PICKUP.bonnetEdgeHeight.value, 0))
    print(`[otb-seat-see-through] below eye level: edge ${edge.toFixed(2)} degrees, the figure's head ${head.toFixed(2)} degrees`)
    return head > edge
  }

  /** From the eye point: the button is at least 2 degrees across, 1 degree clear of Save my eye, its collider 12 percent larger. */
  private checkTarget(): void {
    const eye = pickupEyePoint()
    const box = (name: string) => {
      const o = findSceneObjectByName(name)
      const t = o.getTransform()
      const b = o.getComponent(RectangleButton.getTypeName()) as RectangleButton
      const d = t.getWorldPosition().distance(eye)
      const deg = (cm: number) => (2 * Math.atan(cm / 2 / d) * 180) / Math.PI
      const k = t.getWorldScale().x
      return {w: deg(b.size.x * k), h: deg(b.size.y * k), y: t.getWorldPosition().y, halfH: (b.size.y * k) / 2, d, collider: b.colliderSize.x / b.size.x}
    }
    const see = box("SeeThroughButton")
    const save = box("SaveEyeButton")
    const gap = see.y - see.halfH - (save.y + save.halfH)
    const gapDeg = (Math.atan(gap / see.d) * 180) / Math.PI
    print(`[otb-seat-see-through] button ${see.w.toFixed(1)} x ${see.h.toFixed(1)} degrees, ${gapDeg.toFixed(2)} degrees above Save my eye, collider x ${see.collider.toFixed(2)}`)
    expect(see.w >= 2 && see.h >= 2).toBe(true)
    expect(gapDeg >= 1).toBe(true)
    expect(see.collider).toBeCloseTo(1.12, 2)
  }
}
