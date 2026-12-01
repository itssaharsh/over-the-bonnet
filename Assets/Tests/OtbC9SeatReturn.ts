import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {HATCHBACK, TALL_PICKUP, VehicleSpec} from "../Scripts/VehicleConfig"
import {
  bonnetFace,
  enabled,
  figureBounds,
  freshStart,
  inFrontOfEdge,
  main,
  OtbInteractor,
  setHead,
  standIns,
  switchVehicle,
  tagWord,
  text,
} from "./OtbLeafHelpers"

/**
 * Done criterion 9: with a marker left at 87.1 cm, 1 m in front of the large
 * pickup, sitting in the driver's seat shows the marker hidden behind the bonnet
 * and the Lens says it is hidden; a marker left at 150 cm is in sight and the
 * Lens says so (its top 44 cm, worked out by SightLine from the published eye).
 * The bonnet is drawn solid from the seat, so it hides the marker by depth: the
 * figure stays enabled and drawn (the marker is never hidden by script from the
 * seat), and the top of its head is the marker's height. The seat is fixed, for
 * both vehicles: the dashboard strip and face, the two pillars and the wheel stand in the same
 * place, size and turn with no figure, a hidden figure and a showing one.
 */
@component
export class OtbC9SeatReturn extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    // The seat with no figure left: the dressing is there.
    await this.sit()
    expect(main().isSeatView()).toBe(false)
    const empty = this.seatParts()

    // The child: crouch to 87.1 cm, 1 m in front, and leave a marker at my head.
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")
    expect(main().getMarker() === null).toBe(true)
    await ix.pinch("LeaveHeightButton")
    expect(main().getMarker()!.height).toBeCloseTo(87.1, 1)
    expect(enabled("HeightMarker")).toBe(true)
    expect(text("StateTagNext")).toBe("Left here. Step back to see it.")

    // The driver: sit at the published eye point and look towards the marker.
    await this.sit()
    expect(main().isSeatView()).toBe(true)
    expect(standIns().isSolidBody()).toBe(true)
    this.sameSeat("large pickup, hidden figure", empty)
    this.figureStands(87.1)
    const low = main().getLastMarkerView()!
    expect(low.hidden).toBe(true)
    expect(text("SeatLine")).toBe("Your 0.87 m figure is hidden\nbehind the bonnet.\nIt stands 1.0 m beyond the edge.")

    // Full adult height: stand 1 m in front at 150 cm and pinch again (the one marker moves).
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    expect(main().isSeatView()).toBe(false)
    expect(standIns().isSolidBody()).toBe(false)
    await ix.pinch("LeaveHeightButton")
    expect(main().getMarker()!.height).toBeCloseTo(150, 1)
    await this.sit()
    this.sameSeat("large pickup, showing figure", empty)
    this.figureStands(150)
    const tall = main().getLastMarkerView()!
    expect(tall.hidden).toBe(false)
    expect(Math.round(tall.visibleTop)).toBe(44)
    expect(text("SeatLine")).toBe("You can see the top 44 cm\nof your 1.50 m figure.\nIt stands 1.0 m beyond the edge.")

    // Start again (summary card) removes it.
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    await ix.pinch("SummaryButton")
    await ix.pinch("StartAgainButton")
    expect(main().getMarker() === null).toBe(true)
    expect(enabled("HeightMarker")).toBe(false)

    // The hatchback's seat: one place each there too.
    await switchVehicle(ix)
    expect(main().getVehicleId()).toBe(HATCHBACK.id)
    await this.sit(HATCHBACK)
    const hatch = this.seatParts()
    for (const [height, lateral, hidden] of [
      [55, 0, true],
      [150, 0, false],
      [150, -70, false],
      [150, 70, false],
    ] as [number, number, boolean][]) {
      await setHead(inFrontOfEdge(lateral, height, 100), inFrontOfEdge(lateral, 40, 0))
      await sleep(200)
      await ix.pinch("LeaveHeightButton")
      await this.sit(HATCHBACK)
      expect(main().isSeatView()).toBe(true)
      expect(main().getLastMarkerView()!.hidden).toBe(hidden)
      this.sameSeat(`hatchback, ${height} cm figure, ${lateral} cm to the right`, hatch)
    }
  }

  /** The seat's five parts as they stand now (drawn): place, turn, size. */
  private seatParts(): {name: string; pos: vec3; rot: quat; scale: vec3}[] {
    expect(enabled("SeatDressing")).toBe(true)
    return ["SeatDash", "SeatFace", "SeatPillarL", "SeatPillarR", "SeatWheel"].map((name) => {
      expect(enabled(name)).toBe(true)
      const t = findSceneObjectByName(name).getTransform()
      return {name: name, pos: t.getWorldPosition(), rot: t.getWorldRotation(), scale: t.getWorldScale()}
    })
  }

  private sameSeat(what: string, before: {name: string; pos: vec3; rot: quat; scale: vec3}[]): void {
    const now = this.seatParts()
    const off = now.map((p, i) => Math.max(p.pos.distance(before[i].pos), p.scale.distance(before[i].scale)))
    const turn = now.map((p, i) => 1 - Math.abs(p.rot.dot(before[i].rot)))
    print(`[otb-c9-seat-return] seat, ${what}: ${now.map((p, i) => `${p.name} ${off[i].toFixed(4)} cm`).join(", ")} from where they stood with no figure`)
    expect(Math.max(...off) < 0.001).toBe(true)
    expect(Math.max(...turn) < 1e-6).toBe(true)
  }

  /** The figure is drawn, the top of its head at `height`, its body from the floor up to that head. */
  private figureStands(height: number): void {
    expect(enabled("FigureHead")).toBe(true)
    expect(enabled("FigureBody")).toBe(true)
    const b = figureBounds()
    print(`[otb-c9-seat-return] figure at ${height} cm: ${b.bottom.toFixed(2)} to ${b.top.toFixed(2)} cm above the floor, ${b.drawn} of ${b.parts} parts drawn`)
    expect(b.top).toBeCloseTo(height, 1)
    expect(b.drawn).toBe(b.parts)
  }

  private async sit(v: VehicleSpec = TALL_PICKUP): Promise<void> {
    await setHead(inFrontOfEdge(0, v.driverEyeHeight.value, -v.eyeToEdge.value), inFrontOfEdge(0, 90, 100))
    await sleep(200)
  }
}
