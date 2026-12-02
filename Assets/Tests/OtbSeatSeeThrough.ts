import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {LeafHandInteractor} from "Leaf.lspkg/Interactors/interactor/LeafTwoHandInteractor"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {SIK} from "SpectaclesInteractionKit.lspkg/SIK"
import {RectangleButton} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/RectangleButton"
import {LENS} from "../Scripts/LensDefaults"
import {CHILD_AGE_2, HATCHBACK, TALL_PICKUP, VehicleSpec} from "../Scripts/VehicleConfig"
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
 * While it is held the hidden ground is drawn: the strip with its metre marks where they are in front, out to the place
 * where a head at the two-year-old's height first shows in front (its line, its distance); on the hatchback, where a
 * two-year-old is never fully hidden, the ground's own strip, as long as in front. Not held: none of it.
 * From each vehicle's eye point the dashboard's top (the strip's and the face's, over the bonnet edge's width) is 13.5 to
 * 15.5 degrees under level and at least 3.5 degrees under that vehicle's bonnet edge. Held, only the bonnet goes
 * see-through: the dashboard face, the strip and the wheel stay solid, are cut by no depth and are drawn after the
 * figure and every part of the hidden strip (they stand in front of them), and before the buttons.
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
    // In front, at a two-year-old's height: where they first show, and the metre marks.
    expect(enabled("MyHeightMark")).toBe(true)
    const first = this.out("MyHeightMark")
    const metres = [1, 2, 3, 4, 5].map((i) => this.out("StripTick" + i))
    const inFront = text("MyHeightLabel")
    print(`[otb-seat-see-through] in front: first shows ${first.toFixed(2)} cm out ("${inFront.replace(/\n/g, " / ")}"), metre marks at ${metres.map((m) => m.toFixed(1)).join(", ")}`)
    expect(inFront.includes("\n2.8 m from the bonnet edge, Source 1, 5, 6")).toBe(true)
    expect(first).toBeCloseTo(282.45, 1)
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
    this.noStrip("in the seat")
    this.dashboard("large pickup")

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
    this.strip("large pickup", TALL_PICKUP, first, metres, 2, 2, "first shows\n2.8 m", "Tinted: where a two-year-old\nis hidden, out to 2.8 m\n(Source 1, 5, 6)")

    // Let go: solid again, the hint gone.
    await pressing
    await this.until(() => !main().isSeeThrough())
    this.expectSolid("released")
    this.noStrip("released")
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
    this.noStrip("hand lost")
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

    // The hatchback, switched in its seat: the ground's own strip, as long as the one in front.
    await ix.pinch("SwitchSeatButton")
    expect(main().getVehicleId()).toBe(HATCHBACK.id)
    const ground = main().getLastEvaluation()!.stripCorners.map((c) => this.outOf(new vec3(c.x, c.y, c.z)))
    await setHead(this.eye(HATCHBACK), inFrontOfEdge(0, 90, 100))
    await sleep(300)
    expect(main().isSeatView()).toBe(true)
    expect(text("SeatLine")).toBe("You can see the top 29 cm\nof your 0.87 m figure.\nIt stands 1.0 m beyond the edge.")
    this.noStrip("in the hatchback's seat")
    this.dashboard("hatchback")
    const fourth = this.press(right)
    await this.until(() => main().isSeeThrough())
    expect(main().isSeeThrough()).toBe(true)
    await sleep(400)
    const [E, B, D] = [HATCHBACK.driverEyeHeight.value, HATCHBACK.bonnetEdgeHeight.value, HATCHBACK.eyeToEdge.value]
    print(`[otb-seat-see-through] hatchback: the strip in front runs from ${ground[0].toFixed(2)} to ${ground[2].toFixed(2)} cm; by hand ${((B * D) / (E - B)).toFixed(2)}`)
    expect(ground[2]).toBeCloseTo((B * D) / (E - B), 1)
    this.strip("hatchback", HATCHBACK, ground[2], metres, 4, 3, "ground shows\n4.3 m", "Tinted: the ground is hidden\nout to 4.3 m (Source 5, 6, 7);\na two-year-old is never\nfully hidden here")
    await fourth
    await this.until(() => !main().isSeeThrough())
    this.noStrip("released in the hatchback's seat")

    // Out of the seat, in front: the strip as in front; and with the marker gone: no button, no hint.
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(enabled("SeeThroughButton")).toBe(false)
    expect(enabled("SeeThroughHint")).toBe(false)
    expect(enabled("HiddenStrip") && enabled("StripTick5") && enabled("StripTickLabel5")).toBe(true)
    expect(enabled("StripEndLabel") || enabled("StripCaption") || enabled("MyHeightMark")).toBe(false)
    main().startAgain()
    await this.sit()
    expect(enabled("SeeThroughButton")).toBe(false)
  }

  /** Its distance in front of the bonnet's front edge (cm). */
  private out(name: string): number {
    return this.outOf(findSceneObjectByName(name).getTransform().getWorldPosition())
  }

  private outOf(p: vec3): number {
    return p.sub(inFrontOfEdge(0, 0, 0)).dot(inFrontOfEdge(0, 0, 1).sub(inFrontOfEdge(0, 0, 0)))
  }

  private eye(v: VehicleSpec): vec3 {
    return inFrontOfEdge(0, v.driverEyeHeight.value, -v.eyeToEdge.value)
  }

  private order(name: string): number {
    return (findSceneObjectByName(name).getComponent("Component.RenderMeshVisual") as RenderMeshVisual).getRenderOrder()
  }

  /** None of the hidden ground is drawn in the seat. */
  private noStrip(when: string): void {
    const on = ["HiddenStrip", "StripMarks", "StripTick1", "StripTickLabel1", "StripEndLabel", "StripCaption", "MyHeightMark", "MyHeightLabel"].filter((n) => enabled(n))
    print(`[otb-seat-see-through] ${when}: of the hidden ground ${on.length === 0 ? "nothing" : on.join(", ")} drawn`)
    expect(on.length).toBe(0)
  }

  /** Held: the strip, this many metre marks (and their labels) where they are in front, and the line at its end, edge to edge, with its label and the caption. */
  private strip(what: string, v: VehicleSpec, end: number, metres: number[], ticks: number, labels: number, label: string, caption: string): void {
    const rmv = findSceneObjectByName("HiddenStrip").getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    const box = [rmv.mesh.aabbMin, rmv.mesh.aabbMax].map((p) => this.outOf(p)).sort((a, b) => a - b)
    const line = findSceneObjectByName("MyHeightMark").getTransform()
    const marks = [1, 2, 3, 4, 5].filter((i) => enabled("StripTick" + i))
    print(
      `[otb-seat-see-through] held, ${what}: strip from ${box[0].toFixed(2)} to ${box[1].toFixed(2)} cm, its end's line ${this.out("MyHeightMark").toFixed(2)} cm out and ${line.getWorldScale().z.toFixed(1)} cm long; ` +
        `marks ${marks.map((i) => `${i} m at ${this.out("StripTick" + i).toFixed(1)}`).join(", ")}; "${text("StripEndLabel").replace(/\n/g, " / ")}"; "${text("StripCaption").replace(/\n/g, " / ")}"; ` +
        `orders: face ${this.order("SeatFace")}, marks ${this.order("StripTick1")}, strip ${this.order("HiddenStrip")}, figure ${this.order("FigureHead")}`,
    )
    expect(enabled("HiddenStrip") && enabled("MyHeightMark") && enabled("StripEndLabel") && enabled("StripCaption")).toBe(true)
    expect(Math.abs(box[0]) < 0.1).toBe(true)
    expect(Math.abs(box[1] - end) < 0.1).toBe(true)
    expect(Math.abs(this.out("MyHeightMark") - end) < 0.1).toBe(true)
    expect(line.getWorldScale().z).toBeCloseTo(v.edgeWidth.value, 1)
    expect(marks.length).toBe(ticks)
    expect([1, 2, 3, 4, 5].filter((i) => enabled("StripTickLabel" + i)).length).toBe(labels)
    for (const i of marks) {
      expect(Math.abs(this.out("StripTick" + i) - metres[i - 1]) < 0.1).toBe(true)
      expect(Math.abs(this.out("StripTickLabel" + i) - metres[i - 1]) < 0.1).toBe(true)
    }
    expect(text("StripEndLabel")).toBe(label)
    expect(text("StripCaption")).toBe(caption)
    expect(text("SeeThroughHint")).toBe(LENS.seeThroughHintText)
    expect(enabled("MyHeightLabel")).toBe(false)
    expect(enabled("AgeRuler") || enabled("SightLine") || enabled("StateTag")).toBe(false)
    expect(this.order("FigureHead")).toBeGreaterThan(this.order("HiddenStrip"))
    this.dressingInFront(what)
    if (v.id === TALL_PICKUP.id) {
      // The hidden two-year-old's own distance, worked out here from the published figures.
      const [E, B, D, h] = [v.driverEyeHeight.value, v.bonnetEdgeHeight.value, v.eyeToEdge.value, CHILD_AGE_2.value]
      expect(end).toBeCloseTo((D * (B - h)) / (E - B), 1)
    }
  }

  /**
   * From the eye point in use: the tops of the dashboard strip (its two top edges) and of the face, wherever they are
   * within the bonnet edge's width as seen, between 13.5 and 15.5 degrees under level, and their highest point at least
   * 3.5 degrees under the edge's lowest; and straight ahead.
   */
  private dashboard(what: string): void {
    const at = (name: string) => findSceneObjectByName(name).getTransform().getWorldPosition()
    const eye = at("EyeMarker")
    const fwd = inFrontOfEdge(0, 0, 1).sub(inFrontOfEdge(0, 0, 0))
    const right = inFrontOfEdge(1, 0, 0).sub(inFrontOfEdge(0, 0, 0))
    const below = (p: vec3) => (Math.atan2(eye.y - p.y, Math.hypot(p.x - eye.x, p.z - eye.z)) * 180) / Math.PI
    const bearing = (p: vec3) => (Math.atan2(p.sub(eye).dot(right), p.sub(eye).dot(fwd)) * 180) / Math.PI
    const [a, b] = [at("EdgeHandleLeft"), at("EdgeHandleRight")]
    const span = [bearing(a), bearing(b)].sort((x, y) => x - y)
    const edge: number[] = []
    for (let i = 0; i <= 16; i++) {
      edge.push(below(vec3.lerp(a, b, i / 16)))
    }
    const edgeLow = Math.max(...edge)
    const tops: number[] = []
    const ahead: string[] = []
    // The strip's two top edges (near and far), and the face's top edge (its mesh is flat: z = 0).
    for (const [name, sides] of [
      ["SeatDash", [0, 1]],
      ["SeatFace", [2]],
    ] as [string, number[]][]) {
      const m = findSceneObjectByName(name).getTransform().getWorldTransform()
      const lo = this.visualOf(name).mesh.aabbMin
      const hi = this.visualOf(name).mesh.aabbMax
      for (const side of sides) {
        const z = side === 0 ? lo.z : side === 1 ? hi.z : 0
        const A = name === "SeatDash" ? m.multiplyPoint(new vec3(lo.x, hi.y, z)) : m.multiplyPoint(new vec3(lo.x, hi.y, 0))
        const B = name === "SeatDash" ? m.multiplyPoint(new vec3(hi.x, hi.y, z)) : m.multiplyPoint(new vec3(hi.x, hi.y, 0))
        // (the strip's box runs along its z: its top edges go from z's one end to the other at x = lo or hi)
        const P = name === "SeatDash" ? m.multiplyPoint(new vec3(side === 0 ? lo.x : hi.x, hi.y, lo.z)) : A
        const Q = name === "SeatDash" ? m.multiplyPoint(new vec3(side === 0 ? lo.x : hi.x, hi.y, hi.z)) : B
        for (let i = 0; i <= 200; i++) {
          const p = vec3.lerp(P, Q, i / 200)
          const brg = bearing(p)
          if (brg >= span[0] && brg <= span[1]) {
            tops.push(below(p))
          }
        }
        const t = -P.sub(eye).dot(right) / Q.sub(P).dot(right)
        ahead.push(`${name} ${below(vec3.lerp(P, Q, t)).toFixed(2)}`)
      }
    }
    const high = Math.min(...tops)
    const low = Math.max(...tops)
    print(
      `[otb-seat-see-through] dashboard, ${what}: straight ahead its top is ${ahead.join(", ")} degrees under level; over the edge's width ` +
        `(${span[0].toFixed(1)} to ${span[1].toFixed(1)} degrees) ${high.toFixed(2)} to ${low.toFixed(2)}; the bonnet edge ${edgeLow.toFixed(2)} at its lowest, ` +
        `so a band of bonnet ${(high - edgeLow).toFixed(2)} degrees deep at least`,
    )
    expect(tops.length > 100).toBe(true)
    expect(high >= 13.5 && low <= 15.5).toBe(true)
    expect(high - edgeLow >= 3.5).toBe(true)
  }

  /** Held: the dashboard face, the strip and the wheel solid, cut by no depth, drawn after the figure and all of the hidden strip, before the buttons. */
  private dressingInFront(what: string): void {
    const dressing = ["SeatFace", "SeatDash", "SeatWheel"]
    const figure = ["FigureHead", "FigureNeck", "FigureTorso", "FigureArmL", "FigureArmR", "FigureLegL", "FigureLegR", "FigureFootL", "FigureFootR"]
    const strip = ["HiddenStrip", "MyHeightMark", "StripTick1", "StripTick2", "StripTick3", "StripTick4", "StripTick5"]
    const labels = ["StripEndLabel", "StripTickLabel1", "StripTickLabel2", "StripTickLabel3", "StripTickLabel4", "StripTickLabel5"]
    const textOrder = (n: string) => (findSceneObjectByName(n).getComponent("Component.Text") as Text).getRenderOrder()
    const behind = Math.max(...figure.concat(strip).map((n) => this.order(n)), ...labels.map(textOrder))
    const front = Math.min(...dressing.map((n) => this.order(n)))
    const last = Math.max(...dressing.map((n) => this.order(n)))
    const buttons = ["SeeThroughButton", "SaveEyeButton", "SwitchSeatButton"].map((n) => this.order(n))
    print(
      `[otb-seat-see-through] held, ${what}: ${dressing.map((n) => `${n} order ${this.order(n)}, alpha ${this.visualOf(n).mainMaterial.mainPass.baseColor.w.toFixed(2)}, depth test ${this.visualOf(n).mainMaterial.mainPass.depthTest}`).join("; ")}; ` +
        `figure ${this.order("FigureHead")}, strip ${this.order("HiddenStrip")}, marks ${this.order("StripTick1")}, labels ${textOrder("StripEndLabel")} (all at most ${behind}); buttons ${buttons.join(", ")}`,
    )
    for (const n of dressing) {
      expect(enabled(n)).toBe(true)
      const pass = this.visualOf(n).mainMaterial.mainPass
      expect(pass.baseColor.w).toBeCloseTo(1, 3)
      expect(pass.depthTest).toBe(false)
    }
    expect(front).toBeGreaterThan(behind)
    expect(Math.min(...buttons)).toBeGreaterThan(last)
  }

  private visualOf(name: string): RenderMeshVisual {
    return findSceneObjectByName(name).getComponent("Component.RenderMeshVisual") as RenderMeshVisual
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
