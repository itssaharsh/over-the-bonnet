import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {HIDDEN_COLOR, NO_ANSWER_COLOR, SEEN_COLOR} from "../Scripts/BonnetLabelsUI"
import {LENS} from "../Scripts/LensDefaults"
import {HATCHBACK, TALL_PICKUP} from "../Scripts/VehicleConfig"
import {
  bonnetFace,
  enabled,
  freshStart,
  inFrontOfEdge,
  main,
  OtbInteractor,
  pickupEyePoint,
  setHead,
  tagWord,
  text,
} from "./OtbLeafHelpers"

const SEAT = "from the driver's seat"

/**
 * The figure has its own answer. From in front, its plate (beside it, never over
 * it) reads HIDDEN for a figure of 0.87 m and SEEN with its top 44 cm for 1.50 m,
 * the figure is in the same colour as the plate's bar, and the wearer's own tag
 * is headed "You:" while "your height now" on the floor is off (back after Start
 * again). It changes when the edge is dragged and when an eye is saved, says NOT
 * CHECKED HERE past an end, and is off in the driver's seat and behind the
 * summary card. The side view's labels are never struck by its sight line.
 */
@component
export class OtbFigureAnswer extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()

    // No figure: the tag has no heading, the floor plate is there.
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(enabled("FigurePlate")).toBe(false)
    expect(enabled("StateTagYou")).toBe(false)
    expect(enabled("MyHeightLabel")).toBe(true)
    expect(enabled("MyHeightMark")).toBe(true)

    // 0.87 m: the figure is HIDDEN, while the wearer, standing up, is SEEN.
    await ix.pinch("LeaveHeightButton")
    await this.look(60, 150, 285)
    expect(tagWord()).toBe("SEEN")
    this.expectPlate("0.87 m", "HIDDEN", SEAT, HIDDEN_COLOR)
    this.expectYou()
    for (const [lateral, height, ahead] of [
      [105, 150, 385],
      [-105, 150, 385],
      [0, 150, 300],
      [0, 87.1, 282],
      [0, 150, 480],
      [70, 87.1, 160],
    ]) {
      await this.look(lateral, height, ahead)
      this.expectPlate("0.87 m", "HIDDEN", SEAT, HIDDEN_COLOR)
      this.plateBesideFigure(`0.87 m, from ${lateral} across, ${ahead} in front, head at ${height}`)
    }

    // In the driver's seat: the plate is off, the figure keeps its colour, and the sentence names the figure.
    await setHead(pickupEyePoint(), inFrontOfEdge(0, 90, 100))
    await sleep(200)
    expect(main().isSeatView()).toBe(true)
    expect(enabled("FigurePlate")).toBe(false)
    expect(this.color("FigureHead").equal(HIDDEN_COLOR)).toBe(true)
    expect(text("SeatLine")).toBe("Your 0.87 m figure is hidden\nbehind the bonnet.\nIt stands 1.0 m beyond the edge.")
    print(`[otb-figure-answer] in the seat: plate off, figure coloured as its bar, "${text("SeatLine").replace(/\n/g, " / ")}"`)

    // 1.50 m: SEEN, its top 44 cm.
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    await ix.pinch("LeaveHeightButton")
    await this.look(60, 87.1, 285)
    expect(tagWord()).toBe("SEEN")
    this.expectPlate("1.50 m", "SEEN", `${SEAT}:\ntop 44 cm`, SEEN_COLOR)
    this.expectYou()
    for (const [lateral, height, ahead] of [
      [105, 150, 385],
      [0, 87.1, 282],
      [0, 150, 480],
    ]) {
      await this.look(lateral, height, ahead)
      this.expectPlate("1.50 m", "SEEN", `${SEAT}:\ntop 44 cm`, SEEN_COLOR)
      this.plateBesideFigure(`1.50 m, from ${lateral} across, ${ahead} in front, head at ${height}`)
    }

    // Behind the summary card it is off; Start again takes everything back.
    await setHead(inFrontOfEdge(60, 150, 100), bonnetFace())
    await sleep(200)
    expect(enabled("FigurePlate")).toBe(true)
    await ix.pinch("SummaryButton")
    expect(enabled("FigurePlate")).toBe(false)
    await ix.pinch("StartAgainButton")
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(main().getMarker() === null).toBe(true)
    expect(enabled("FigurePlate")).toBe(false)
    expect(enabled("StateTagYou")).toBe(false)
    expect(enabled("MyHeightLabel")).toBe(true)
    expect(text("MyHeightLabel").startsWith("your height now")).toBe(true)
    expect(enabled("MyHeightMark")).toBe(true)

    // The edge dragged down: the same figure, HIDDEN before, is SEEN.
    await ix.pinch("LeaveHeightButton")
    await this.look(60, 150, 285)
    this.expectPlate("0.87 m", "HIDDEN", SEAT, HIDDEN_COLOR)
    const halfWidth = TALL_PICKUP.edgeWidth.value / 2
    await setHead(inFrontOfEdge(60, 87.1, 100), inFrontOfEdge(halfWidth, TALL_PICKUP.bonnetEdgeHeight.value, 0))
    await ix.dragBy("EdgeHandleRight", new vec3(0, -40, 0), 800)
    expect(main().isEdgeSetByYou()).toBe(true)
    await this.look(60, 150, 285)
    this.expectSeenAsWorkedOut("edge dragged down", "0.87 m")

    // An eye saved higher up: a figure of 1.00 m, HIDDEN from the published eye, is SEEN.
    main().startAgain()
    await setHead(inFrontOfEdge(0, 100, 100), bonnetFace())
    await ix.pinch("LeaveHeightButton")
    await this.look(60, 150, 285)
    this.expectPlate("1.00 m", "HIDDEN", SEAT, HIDDEN_COLOR)
    await setHead(pickupEyePoint().add(new vec3(0, 35, 0)), inFrontOfEdge(0, 90, 100))
    await ix.pinch("SaveEyeButton")
    expect(main().isEyeSaved()).toBe(true)
    await this.look(60, 150, 285)
    this.expectSeenAsWorkedOut("eye saved 35 cm higher", "1.00 m")

    // Past the end of the edge: no answer, in grey.
    main().startAgain()
    const past = halfWidth + 60
    await setHead(inFrontOfEdge(past, 87.1, 100), inFrontOfEdge(past - 60, 70, 0))
    await sleep(200)
    await ix.pinch("LeaveHeightButton")
    await this.look(past, 150, 285)
    this.expectPlate("0.87 m", "NOT CHECKED HERE", "", NO_ANSWER_COLOR)
    expect(text("StateTagYou")).toBe("You:")
    main().startAgain()

    // The side view's labels and its sight line, over the zone, on both vehicles.
    for (const v of [TALL_PICKUP, HATCHBACK]) {
      if (v.id !== TALL_PICKUP.id) {
        main().switchVehicle()
      }
      for (const ahead of [60, 100, 160, 282, 385, 450]) {
        for (const height of [40, 55, 87.1, 105, 150]) {
          await setHead(inFrontOfEdge(0, height, ahead), bonnetFace())
          this.labelsClearOfLine(`${v.label}, ${ahead} cm in front, head ${height} cm`)
        }
      }
    }
    print(`[otb-figure-answer] side view: ${this.placesChecked} label places clear of the sight line, nearest ${this.nearest.toFixed(2)} cm`)
  }

  private placesChecked = 0
  private nearest = Infinity

  /** Stand here, looking at the figure. */
  private async look(lateral: number, height: number, ahead: number): Promise<void> {
    const m = main().getMarker()!
    await setHead(inFrontOfEdge(lateral, height, ahead), m.base.add(new vec3(0, m.height * 0.8, 0)))
    await sleep(200)
  }

  private color(name: string): vec4 {
    const rmv = findSceneObjectByName(name).getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    return rmv.mainMaterial.mainPass.baseColor as vec4
  }

  private expectPlate(height: string, word: string, who: string, color: vec4): void {
    print(
      `[otb-figure-answer] plate: ${text("MarkerLabel")} / ${text("FigurePlateWord")} / ${text("FigurePlateWho").replace(/\n/g, " / ")}; ` +
        `tag: ${enabled("StateTagYou") ? text("StateTagYou") : "(no heading)"} ${tagWord()}`,
    )
    expect(enabled("FigurePlate")).toBe(true)
    expect(enabled("MarkerLabel")).toBe(true)
    expect(text("MarkerLabel")).toBe(height)
    expect(text("FigurePlateWord")).toBe(word)
    expect(text("FigurePlateWho")).toBe(who)
    expect(this.color("FigurePlateBar").equal(color)).toBe(true)
    expect(this.color("FigureHead").equal(color)).toBe(true)
  }

  private expectSeenAsWorkedOut(what: string, height: string): void {
    const mv = main().getLastMarkerView()!
    const top = Math.round(mv.visibleTop!)
    print(`[otb-figure-answer] ${what}: SightLine ${mv.state}, top ${mv.visibleTop!.toFixed(1)} cm`)
    expect(mv.hidden).toBe(false)
    expect(top > 0).toBe(true)
    this.expectPlate(height, "SEEN", `${SEAT}:\ntop ${top} cm`, SEEN_COLOR)
  }

  /** The wearer's tag is headed "You:"; their floor plate (and its mark) is off, the strip and its metre marks on. */
  private expectYou(): void {
    expect(enabled("StateTagYou")).toBe(true)
    expect(text("StateTagYou")).toBe("You:")
    expect(enabled("MyHeightLabel")).toBe(false)
    expect(enabled("MyHeightMark")).toBe(false)
    expect(enabled("HiddenStrip")).toBe(true)
    expect(enabled("StripTick1")).toBe(true)
    const y = (n: string) => findSceneObjectByName(n).getTransform().getLocalPosition().y
    expect(y("StateTagYou") > y("StateTagWord")).toBe(true)
  }

  /** As the wearer sees it, the plate overlaps no part of the figure, and stands beside its head. */
  private plateBesideFigure(where: string): void {
    const head = findSceneObjectByName("Camera Object").getTransform().getWorldPosition()
    const m = main().getMarker()!
    const ahead = new vec3(m.base.x - head.x, 0, m.base.z - head.z).normalize()
    const right = ahead.cross(vec3.up())
    const degrees = (world: vec3): {a: number; u: number} => {
      const p = world.sub(head)
      return {
        a: (Math.atan2(p.dot(right), p.dot(ahead)) * 180) / Math.PI,
        u: (Math.atan2(p.y, Math.hypot(p.x, p.z)) * 180) / Math.PI,
      }
    }
    const box = (o: SceneObject): {l: number; r: number; b: number; t: number} => {
      const rmv = o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
      const w = o.getTransform().getWorldTransform()
      const lo = rmv.mesh.aabbMin
      const hi = rmv.mesh.aabbMax
      const r = {l: Infinity, r: -Infinity, b: Infinity, t: -Infinity}
      for (const x of [lo.x, hi.x]) {
        for (const y of [lo.y, hi.y]) {
          const d = degrees(w.multiplyPoint(new vec3(x, y, (lo.z + hi.z) / 2)))
          r.l = Math.min(r.l, d.a)
          r.r = Math.max(r.r, d.a)
          r.b = Math.min(r.b, d.u)
          r.t = Math.max(r.t, d.u)
        }
      }
      return r
    }
    const plate = box(findSceneObjectByName("FigurePlateBack"))
    // Each part in 40 slices along its length (the arms are tilted: widest at the hands), its box's width in each.
    let gap = Infinity
    const walk = (o: SceneObject): void => {
      const rmv = o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
      if (rmv) {
        const w = o.getTransform().getWorldTransform()
        const lo = rmv.mesh.aabbMin
        const hi = rmv.mesh.aabbMax
        for (let k = 0; k <= 40; k++) {
          const y = lo.y + ((hi.y - lo.y) * k) / 40
          const l = degrees(w.multiplyPoint(new vec3(lo.x, y, (lo.z + hi.z) / 2)))
          const r = degrees(w.multiplyPoint(new vec3(hi.x, y, (lo.z + hi.z) / 2)))
          for (const p of [l, r]) {
            if (p.u < plate.t && p.u > plate.b) {
              gap = Math.min(gap, plate.l > 0 ? plate.l - p.a : p.a - plate.r)
            }
          }
        }
      }
      for (let i = 0; i < o.getChildrenCount(); i++) {
        walk(o.getChild(i))
      }
    }
    walk(findSceneObjectByName("MarkerFigure"))
    const h = box(findSceneObjectByName("FigureHead"))
    print(
      `[otb-figure-answer] ${where}: plate on the ${plate.l > 0 ? "right" : "left"}, ${(plate.r - plate.l).toFixed(1)} x ${(plate.t - plate.b).toFixed(1)} degrees, ${gap.toFixed(2)} degrees clear of the figure`,
    )
    expect(gap > 0).toBe(true)
    expect(plate.t > h.b && plate.b < h.t).toBe(true)
  }

  /** Both side-view labels keep clear of the sight line along their text (measured up and down from the line). */
  private labelsClearOfLine(where: string): void {
    if (!enabled("SV_Line") || !enabled("SV_YouLabel")) {
      return
    }
    const line = findSceneObjectByName("SV_Line").getTransform()
    const mid = line.getLocalPosition()
    const dir = line.getLocalRotation().multiplyVec3(vec3.forward())
    const lineY = (x: number) => mid.y + (dir.y / dir.x) * (x - mid.x)
    const end = mid.x + (Math.abs(dir.x) * line.getLocalScale().z) / 2
    for (const [name, w] of [
      ["SV_YouLabel", LENS.sideViewYouTextWidth],
      ["SV_AgeLabel", LENS.sideViewAgeTextWidth],
    ] as [string, number][]) {
      const o = findSceneObjectByName(name)
      const p = o.getTransform().getLocalPosition()
      const t = o.getComponent("Component.Text") as Text
      const s = t.horizontalAlignment === HorizontalAlignment.Left ? -1 : 1
      const inner = p.x + (s * LENS.sideViewLabelWidth) / 2
      const outer = inner - s * w
      if (Math.min(inner, outer) > end) {
        continue // past where the line lands
      }
      const d = Math.min(Math.abs(p.y - lineY(inner)), Math.abs(p.y - lineY(outer)))
      this.placesChecked++
      this.nearest = Math.min(this.nearest, d)
      if (d < LENS.sideViewLabelHeight / 2) {
        print(`[otb-figure-answer] ${where}: ${name} is ${d.toFixed(2)} cm from the line`)
      }
      expect(d >= LENS.sideViewLabelHeight / 2).toBe(true)
      // Both ends of the text on the same side of the line.
      expect(Math.sign(p.y - lineY(inner))).toBe(Math.sign(p.y - lineY(outer)))
    }
  }
}
