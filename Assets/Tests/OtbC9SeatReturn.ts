import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {
  bonnetFace,
  enabled,
  freshStart,
  inFrontOfEdge,
  main,
  OtbInteractor,
  pickupEyePoint,
  setHead,
  standIns,
  tagWord,
  text,
} from "./OtbLeafHelpers"

/**
 * Done criterion 9: with a marker left at 87.1 cm, 1 m in front of the large
 * pickup, sitting in the driver's seat shows the marker hidden behind the bonnet
 * and the Lens says it is hidden; a marker left at 150 cm is in sight and the
 * Lens says so (its top 44 cm, worked out by SightLine from the published eye).
 * The bonnet is drawn solid from the seat, so it hides the marker by depth: the
 * post and cap stay enabled (the marker is never hidden by script).
 */
@component
export class OtbC9SeatReturn extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()
    // The child: crouch to 87.1 cm, 1 m in front, and leave a marker at my head.
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(tagWord()).toBe("HIDDEN")
    expect(main().getMarker() === null).toBe(true)
    await ix.pinch("LeaveHeightButton")
    expect(main().getMarker()!.height).toBeCloseTo(87.1, 1)
    expect(enabled("HeightMarker")).toBe(true)
    expect(text("StateTagNext")).toBe("Now sit in the driver's seat and look for it.")

    // The driver: sit at the published eye point and look towards the marker.
    await this.sit()
    expect(main().isSeatView()).toBe(true)
    expect(standIns().isSolidBody()).toBe(true)
    expect(enabled("MarkerPost")).toBe(true)
    expect(enabled("MarkerCap")).toBe(true)
    const low = main().getLastMarkerView()!
    expect(low.hidden).toBe(true)
    expect(text("SeatLine")).toBe("Your 0.87 m marker is hidden\nbehind the bonnet.\nIt stands 1.0 m beyond the edge.")

    // Full adult height: stand 1 m in front at 150 cm and pinch again (the one marker moves).
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    expect(main().isSeatView()).toBe(false)
    expect(standIns().isSolidBody()).toBe(false)
    await ix.pinch("LeaveHeightButton")
    expect(main().getMarker()!.height).toBeCloseTo(150, 1)
    await this.sit()
    const tall = main().getLastMarkerView()!
    expect(tall.hidden).toBe(false)
    expect(Math.round(tall.visibleTop)).toBe(44)
    expect(text("SeatLine")).toBe("You can see the top 44 cm\nof your 1.50 m marker.\nIt stands 1.0 m beyond the edge.")

    // Start again (summary card) removes it.
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    await ix.pinch("SummaryButton")
    await ix.pinch("StartAgainButton")
    expect(main().getMarker() === null).toBe(true)
    expect(enabled("HeightMarker")).toBe(false)
  }

  private async sit(): Promise<void> {
    await setHead(pickupEyePoint(), inFrontOfEdge(0, 90, 100))
    await sleep(200)
  }
}
