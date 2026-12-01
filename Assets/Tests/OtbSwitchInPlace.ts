import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {RectangleButton} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/RectangleButton"
import {HIDDEN_COLOR, SEEN_COLOR} from "../Scripts/BonnetLabelsUI"
import {LENS} from "../Scripts/LensDefaults"
import {HATCHBACK, TALL_PICKUP, VehicleSpec} from "../Scripts/VehicleConfig"
import {
  bonnetFace,
  enabled,
  figureBounds,
  freshStart,
  frontTopEdge,
  groundY,
  inFrontOfEdge,
  main,
  OtbInteractor,
  setHead,
  standIns,
  switchVehicle,
  tagNumbers,
  tagWord,
  text,
} from "./OtbLeafHelpers"

const SEAT = "from the driver's seat"

/**
 * The same two-year-old on the same spot, one pinch apart. A 0.87 m figure left 1 m in front of the large pickup is
 * HIDDEN from its driver's seat. "Switch vehicle" in the front row (as tall as Leave and Summary, the same gaps, off
 * the sight line): the wearer has not moved, the figure is 1 m from the hatchback's edge at the same sideways offset and
 * its plate reads SEEN with the centimetres of its top that show (87.1 cm less the line's height there), the tag, the
 * side view, the driver and the seat marker follow. From the hatchback's eye point the sentence says the same and the
 * figure's head and shoulders are over the edge. Switched there ("Switch vehicle" under Save my eye), the line sends the
 * wearer up to the pickup's eye height and back down to the hatchback's, the ring stands ahead at that height, and the
 * seat state is entered only there: then it says hidden. The corner button and the summary card keep the figure too; a
 * dragged edge keeps the figure's distance from the edge; Start again clears.
 */
@component
export class OtbSwitchInPlace extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")
    this.row("large pickup, 1 m in front")
    await ix.pinch("LeaveHeightButton")

    // Standing two steps back: HIDDEN. One pinch on the row's Switch vehicle.
    await this.look(60, 150, 285)
    this.plate("large pickup", "0.87 m", "HIDDEN", SEAT, HIDDEN_COLOR)
    expect(text("SV_MoreLabel")).toBe("a two-year-old is hidden out to 2.8 m")
    this.row("large pickup, 2.85 m in front, figure left")
    const head = this.head()
    const base = main().getMarker()!.base
    await ix.pinch("SwitchRowButton")
    await sleep(200)
    expect(main().getVehicleId()).toBe(HATCHBACK.id)
    expect(this.head().distance(head) < 0.001).toBe(true)
    this.figureAt("hatchback", 0, 100, HATCHBACK)
    expect(main().getMarker()!.base.distance(base) < 0.001).toBe(true)
    this.worked("hatchback", 57.65, 29.45)
    this.plate("hatchback", "0.87 m", "SEEN", `${SEAT}:\ntop 29 cm`, SEEN_COLOR)
    expect(text("SV_MoreLabel")).toBe("a two-year-old is never fully hidden here")
    expect(tagWord()).toBe("SEEN")
    expect(tagNumbers().includes("Source 5, 6, 7")).toBe(true)
    this.eyeAt(HATCHBACK)
    expect(enabled("SeatMarker")).toBe(true)
    expect(enabled("SwitchRowButton")).toBe(true)
    expect(enabled("SwitchCornerButton")).toBe(false)
    this.row("hatchback, 2.85 m in front")

    // The hatchback's eye point: head and shoulders over the bonnet.
    await this.sit(HATCHBACK)
    expect(main().isSeatView()).toBe(true)
    expect(main().isSeatSwitching()).toBe(false)
    expect(text("SeatLine")).toBe("You can see the top 29 cm\nof your 0.87 m figure.\nIt stands 1.0 m beyond the edge.")
    this.headAndShoulders()
    this.seatColumn("hatchback")

    // Switch there: up to the pickup's eye height, and only there the sentence says hidden.
    const eye = this.head()
    await ix.pinch("SwitchSeatButton")
    expect(main().getVehicleId()).toBe(TALL_PICKUP.id)
    expect(this.head().distance(eye) < 0.001).toBe(true)
    this.onTheWay("to the pickup's eyes", "The other driver sits higher:\nrise to the yellow ring.\n23 cm to go.", TALL_PICKUP)
    await this.atHeight(TALL_PICKUP, TALL_PICKUP.driverEyeHeight.value - 10)
    this.onTheWay("10 cm under the pickup's eyes", "The other driver sits higher:\nrise to the yellow ring.\n10 cm to go.", TALL_PICKUP)
    await this.sit(TALL_PICKUP)
    expect(main().isSeatSwitching()).toBe(false)
    expect(main().isSeatView()).toBe(true)
    expect(standIns().isSolidBody()).toBe(true)
    expect(text("SeatLine")).toBe("Your 0.87 m figure is hidden\nbehind the bonnet.\nIt stands 1.0 m beyond the edge.")
    this.figureAt("large pickup, from its seat", 0, 100, TALL_PICKUP)
    this.worked("large pickup", 105.51, 0)
    expect(enabled("SeatMarker")).toBe(false)
    expect(enabled("SeatWheel")).toBe(true)
    this.seatColumn("large pickup")

    // ...down to the hatchback's, half way and back up again by a second pinch on the same button.
    await ix.pinch("SwitchSeatButton")
    this.onTheWay("to the hatchback's eyes", "The other driver sits lower:\nsink to the yellow ring.\n23 cm to go.", HATCHBACK)
    await ix.pinch("SwitchSeatButton")
    expect(main().getVehicleId()).toBe(TALL_PICKUP.id)
    expect(main().isSeatView()).toBe(true)
    expect(text("SeatLine").includes("is hidden")).toBe(true)
    // Walked out half way: the line and the button are off.
    await ix.pinch("SwitchSeatButton")
    expect(main().isSeatSwitching()).toBe(true)
    await this.look(60, 150, 285)
    expect(main().isSeatSwitching()).toBe(false)
    expect(enabled("SeatLine")).toBe(false)
    expect(enabled("SwitchSeatButton")).toBe(false)
    this.plate("hatchback again", "0.87 m", "SEEN", `${SEAT}:\ntop 29 cm`, SEEN_COLOR)

    // The summary card's button and the corner one keep the figure too.
    await ix.pinch("SummaryButton")
    expect(enabled("SwitchRowButton")).toBe(false)
    await ix.pinch("SwitchVehicleButton")
    expect(main().getVehicleId()).toBe(TALL_PICKUP.id)
    this.figureAt("large pickup, switched on the card", 0, 100, TALL_PICKUP)
    expect(main().getLastMarkerView()!.hidden).toBe(true)
    await ix.pinch("SummaryButton")
    await switchVehicle(ix)
    expect(main().getVehicleId()).toBe(HATCHBACK.id)
    this.figureAt("hatchback, switched at the corner", 0, 100, HATCHBACK)
    expect(main().getLastMarkerView()!.hidden).toBe(false)

    // Off to a side.
    await setHead(inFrontOfEdge(40, 87.1, 160), inFrontOfEdge(40, 40, 0))
    await sleep(200)
    await ix.pinch("LeaveHeightButton")
    await this.look(0, 150, 300)
    await ix.pinch("SwitchRowButton")
    this.figureAt("large pickup, 40 cm to a side", 40, 160, TALL_PICKUP)

    // The edge dragged 30 cm forward: the figure is 130 cm from it, and as far from the other vehicle's.
    for (const name of ["EdgeHandleLeft", "EdgeHandleRight"]) {
      const t = findSceneObjectByName(name).getTransform()
      t.setWorldPosition(t.getWorldPosition().add(inFrontOfEdge(0, 0, 30).sub(inFrontOfEdge(0, 0, 0))))
    }
    await sleep(200)
    expect(main().isEdgeSetByYou()).toBe(true)
    expect(main().getLastMarkerView()!.beyondEdge).toBeCloseTo(130, 1)
    await ix.pinch("SwitchRowButton")
    expect(main().isEdgeSetByYou()).toBe(false)
    this.figureAt("hatchback, after a dragged edge", 40, 130, HATCHBACK)

    // Start again clears.
    main().startAgain()
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(main().getMarker() === null).toBe(true)
    expect(main().getVehicleId()).toBe(TALL_PICKUP.id)
    expect(enabled("HeightMarker")).toBe(false)
    expect(enabled("FigurePlate")).toBe(false)
    expect(enabled("SeatMarker")).toBe(false)
    expect(enabled("SwitchSeatButton")).toBe(false)
    expect(enabled("SwitchRowButton")).toBe(true)
  }

  private head(): vec3 {
    return findSceneObjectByName("Camera Object").getTransform().getWorldPosition()
  }

  /** Stand here, looking at the group on the bonnet front. */
  private async look(lateral: number, height: number, ahead: number): Promise<void> {
    await setHead(inFrontOfEdge(lateral, height, ahead), bonnetFace())
    await sleep(200)
  }

  private async atHeight(v: VehicleSpec, height: number): Promise<void> {
    await setHead(inFrontOfEdge(0, height, -v.eyeToEdge.value), inFrontOfEdge(0, 90, 100))
    await sleep(300)
  }

  private async sit(v: VehicleSpec): Promise<void> {
    await this.atHeight(v, v.driverEyeHeight.value)
  }

  private plate(what: string, height: string, word: string, who: string, color: vec4): void {
    print(`[otb-switch-in-place] ${what}: plate ${text("MarkerLabel")} / ${text("FigurePlateWord")} / ${text("FigurePlateWho").replace(/\n/g, " / ")}; tag ${tagWord()}; "${text("SV_MoreLabel")}"`)
    expect(enabled("FigurePlate")).toBe(true)
    expect(text("MarkerLabel")).toBe(height)
    expect(text("FigurePlateWord")).toBe(word)
    expect(text("FigurePlateWho")).toBe(who)
    for (const name of ["FigurePlateBar", "FigureHead"]) {
      const rmv = findSceneObjectByName(name).getComponent("Component.RenderMeshVisual") as RenderMeshVisual
      expect((rmv.mainMaterial.mainPass.baseColor as vec4).equal(color)).toBe(true)
    }
  }

  /** The figure stands this far in front of the edge the Lens shows, this far to the side; its top is where it was. */
  private figureAt(what: string, lateral: number, ahead: number, v: VehicleSpec): void {
    const m = main().getMarker()!
    const t = findSceneObjectByName("VehicleAnchor").getTransform()
    const local = t.getWorldRotation().invert().multiplyVec3(m.base.sub(t.getWorldPosition()))
    const bonnet = v.id === HATCHBACK.id ? "Hatch_Bonnet" : "Pickup_Bonnet"
    const drawn = frontTopEdge(bonnet).map((p) => t.getWorldRotation().invert().multiplyVec3(p.sub(t.getWorldPosition())).z)
    const b = figureBounds()
    print(`[otb-switch-in-place] ${what}: figure ${main().getLastMarkerView()!.beyondEdge.toFixed(2)} cm beyond the edge in use, ${local.x.toFixed(2)} cm to the side, ${(local.z - drawn[0]).toFixed(2)} cm from the drawn bonnet's edge, its top at ${b.top.toFixed(2)} cm`)
    expect(main().getVehicleId()).toBe(v.id)
    expect(main().getLastMarkerView()!.beyondEdge).toBeCloseTo(ahead, 1)
    expect(local.x).toBeCloseTo(lateral, 1)
    expect(local.z).toBeCloseTo(ahead, 1)
    expect(Math.abs(drawn[0]) < 0.1 && Math.abs(drawn[1]) < 0.1).toBe(true)
    expect(b.top).toBeCloseTo(87.1, 1)
  }

  /** What shows: the figure's height less the height of the line of sight over the edge at its spot. */
  private worked(what: string, line: number, top: number): void {
    const v = what === "hatchback" ? HATCHBACK : TALL_PICKUP
    const [E, B, D] = [v.driverEyeHeight.value, v.bonnetEdgeHeight.value, v.eyeToEdge.value]
    const byHand = E - ((E - B) * (D + 100)) / D
    const mv = main().getLastMarkerView()!
    print(`[otb-switch-in-place] ${what}: the line is ${byHand.toFixed(2)} cm up at 1 m; 87.1 cm less that is ${(87.1 - byHand).toFixed(2)}; the Lens says ${mv.state}, top ${mv.visibleTop!.toFixed(2)} cm`)
    expect(byHand).toBeCloseTo(line, 1)
    expect(mv.visibleTop!).toBeCloseTo(top, 1)
    expect(mv.hidden).toBe(top === 0)
  }

  /** The driver and the seat marker at this vehicle's eye point. */
  private eyeAt(v: VehicleSpec): void {
    const at = (name: string) => findSceneObjectByName(name).getTransform().getWorldPosition()
    const eye = inFrontOfEdge(0, v.driverEyeHeight.value, -v.eyeToEdge.value)
    expect(at("EyeMarker").distance(eye) < 0.1).toBe(true)
    expect(at("SeatMarkerHoop").distance(eye) < 0.1).toBe(true)
    expect(Math.abs(at("DriverEyeL").y - eye.y) < 0.1).toBe(true)
    expect(enabled("Driver")).toBe(true)
  }

  /** The three buttons of the row: one height, at least 2 degrees, equal gaps of at least 1 degree, the sight line inside the left one, Switch as large as Leave. */
  private row(what: string): void {
    const face = findSceneObjectByName("FrontFace").getTransform().getInvertedWorldTransform()
    const head = this.head()
    const b = ["SwitchRowButton", "LeaveHeightButton", "SummaryButton"].map((name) => {
      expect(enabled(name)).toBe(true)
      const o = findSceneObjectByName(name)
      const t = o.getTransform()
      const size = (o.getComponent(RectangleButton.getTypeName()) as RectangleButton).size
      const k = t.getWorldScale().x
      const p = face.multiplyPoint(t.getWorldPosition())
      const d = t.getWorldPosition().distance(head)
      const deg = (cm: number) => (2 * Math.atan(cm / 2 / d) * 180) / Math.PI
      return {l: p.x - (size.x * k) / 2, r: p.x + (size.x * k) / 2, y: p.y, w: size.x, h: size.y, wDeg: deg(size.x * k), hDeg: deg(size.y * k), deg, k}
    })
    const gaps = [b[1].l - b[0].r, b[2].l - b[1].r]
    const eye = face.multiplyPoint(findSceneObjectByName("EyeMarker").getTransform().getWorldPosition())
    const h = face.multiplyPoint(head)
    const line = eye.x + ((h.x - eye.x) * -eye.z) / (h.z - eye.z)
    print(
      `[otb-switch-in-place] row, ${what}: ${b.map((q) => `${q.wDeg.toFixed(1)} x ${q.hDeg.toFixed(1)}`).join(", ")} degrees; gaps ${gaps.map((g) => b[0].deg(g).toFixed(2)).join(" and ")} degrees; ` +
        `the line ${(line - b[0].r).toFixed(2)} cm right of Switch, ${(b[1].l - line).toFixed(2)} left of Leave; side view's plate ends ${(this.underSideView(face) - b[0].y - (b[0].h * b[0].k) / 2).toFixed(2)} cm over the row`,
    )
    expect(b[0].w).toBeCloseTo(b[1].w, 3)
    expect(b[0].h).toBeCloseTo(b[1].h, 3)
    expect(b[1].h).toBeCloseTo(b[2].h, 3)
    expect(b[0].y).toBeCloseTo(b[1].y, 3)
    expect(gaps[0]).toBeCloseTo(gaps[1], 2)
    expect(b[0].deg(gaps[0]) >= 1).toBe(true)
    for (const q of b) {
      expect(q.wDeg >= 2 && q.hDeg >= 2).toBe(true)
    }
    expect(line > b[0].r && line < b[1].l).toBe(true)
    expect(this.underSideView(face)).toBeGreaterThan(b[0].y + (b[0].h * b[0].k) / 2)
  }

  /** The side view's plate's lower edge, in the face's frame. */
  private underSideView(face: mat4): number {
    const o = findSceneObjectByName("SV_Plate")
    const rmv = o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    return face.multiplyPoint(o.getTransform().getWorldTransform().multiplyPoint(rmv.mesh.aabbMin)).y
  }

  /** In the seat view: See through, Save my eye and Switch vehicle in one column, equal gaps of at least 1 degree, Switch as large as Save. */
  private seatColumn(what: string): void {
    const eye = this.head()
    const b = ["SeeThroughButton", "SaveEyeButton", "SwitchSeatButton"].map((name) => {
      expect(enabled(name)).toBe(true)
      const o = findSceneObjectByName(name)
      const t = o.getTransform()
      const size = (o.getComponent(RectangleButton.getTypeName()) as RectangleButton).size
      const k = t.getWorldScale().x
      return {p: t.getWorldPosition(), w: size.x * k, h: size.y * k}
    })
    const d = b[1].p.distance(eye)
    const deg = (cm: number) => (Math.atan(cm / d) * 180) / Math.PI
    const gaps = [0, 1].map((i) => b[i].p.y - b[i].h / 2 - (b[i + 1].p.y + b[i + 1].h / 2))
    print(`[otb-switch-in-place] seat column, ${what}: gaps ${gaps.map((g) => deg(g).toFixed(2)).join(" and ")} degrees, Switch ${deg(b[2].w).toFixed(1)} x ${deg(b[2].h).toFixed(1)} degrees`)
    expect(gaps[0]).toBeCloseTo(gaps[1], 1)
    expect(deg(gaps[1]) >= 1).toBe(true)
    expect(b[2].w).toBeCloseTo(b[1].w, 3)
    expect(b[2].h).toBeCloseTo(b[1].h, 3)
    expect(Math.hypot(b[2].p.x - b[1].p.x, b[2].p.z - b[1].p.z) < 0.01).toBe(true)
  }

  /** Switched in the seat, not there yet: the line, the ring ahead at the new eye height, no seat state, the button where it was pinched. */
  private onTheWay(what: string, line: string, v: VehicleSpec): void {
    const hoop = findSceneObjectByName("SeatMarkerHoop").getTransform().getWorldPosition()
    const at = inFrontOfEdge(0, v.driverEyeHeight.value, -v.eyeToEdge.value + LENS.seatSwitchRingAhead)
    print(`[otb-switch-in-place] ${what}: "${text("SeatLine").replace(/\n/g, " / ")}"; ring's middle ${(hoop.y - groundY()).toFixed(2)} cm up; seat state ${main().isSeatView()}`)
    expect(main().isSeatSwitching()).toBe(true)
    expect(main().isSeatView()).toBe(false)
    expect(standIns().isSolidBody()).toBe(false)
    expect(enabled("SeatLine")).toBe(true)
    expect(text("SeatLine")).toBe(line)
    expect(enabled("SeatMarkerHoop")).toBe(true)
    expect(enabled("SeatMarkerLabel")).toBe(false)
    expect(hoop.distance(at) < 0.1).toBe(true)
    expect(enabled("SwitchSeatButton")).toBe(true)
    expect(enabled("SeeThroughButton") || enabled("SaveEyeButton")).toBe(false)
    expect(enabled("SeatWheel") || enabled("SeatDressing")).toBe(false)
    expect(enabled("EyeLabel") || enabled("EdgeLabel")).toBe(false)
    expect(figureBounds().drawn).toBe(figureBounds().parts)
  }

  /** From the eye point, all of the figure's head and the top of its body are above the line of sight over the edge (57.6 cm at its spot). */
  private headAndShoulders(): void {
    const bottomTop = (name: string): number[] => {
      const o = findSceneObjectByName(name)
      const rmv = o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
      const m = o.getTransform().getWorldTransform()
      return [rmv.mesh.aabbMin, rmv.mesh.aabbMax].map((p) => m.multiplyPoint(p).y - groundY())
    }
    const head = bottomTop("FigureHead")
    const body = bottomTop("FigureTorso")
    const line = 87.1 - main().getLastMarkerView()!.visibleTop!
    print(`[otb-switch-in-place] from the hatchback's eye point the line is ${line.toFixed(1)} cm up at the figure: its head from ${head[0].toFixed(1)} to ${head[1].toFixed(1)} cm, its body up to ${body[1].toFixed(1)} cm`)
    expect(head[0]).toBeGreaterThan(line)
    expect(body[1]).toBeGreaterThan(line + 2)
    expect(standIns().isSolidBody()).toBe(true)
    expect(figureBounds().drawn).toBe(figureBounds().parts)
  }
}
