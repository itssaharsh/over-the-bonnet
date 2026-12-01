import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {LENS} from "../Scripts/LensDefaults"
import {HATCHBACK, TALL_PICKUP, VehicleSpec} from "../Scripts/VehicleConfig"
import {
  bonnetFace,
  enabled,
  freshStart,
  frontTopEdge,
  groundY,
  inFrontOfEdge,
  lineThroughBox,
  main,
  OtbInteractor,
  setHead,
  standIns,
  switchVehicle,
  tagWord,
} from "./OtbLeafHelpers"

/**
 * The driver goes out of sight as the wearer crouches: from in front the bonnet
 * is solid, and the straight line from the wearer's head to the driver's eye
 * point passes through the bonnet box, as it stands in the scene, exactly when
 * the tag reads HIDDEN and misses it exactly when the tag reads SEEN. Tested 1 m
 * and 2.5 m in front of the edge, on its middle and to one side, at 1.5 m, at
 * 0.87 m and half a centimetre above and below the sight line there; for the
 * large pickup, again after a handle was dragged up a little, with a saved eye
 * (the driver moves to it), and for the hatchback. The picture is about the eyes: the
 * middles of the driver's two drawn eyes are at the eye height the calculation uses, all
 * of both is blocked 3 cm under the sight line and in sight 3 cm over it, and the drawn line
 * stays in the gap between them at the flip. The eye dot (drawn only near the seat), the driver and the line's stretch behind the edge are
 * depth tested and drawn after that box, which writes depth. The driver is off in
 * the seat (with a figure left and without); beside the vehicle the bonnet is see-through.
 * The seat's dressing (wheel, dashboard, pillars) shows only at the eye point, with a figure left or
 * without, and stands clear of every line from the eye point to the edge, to the head of a figure of
 * 1.50 m standing 1 m beyond it, to the figure left where it shows, to the seat sentence and the hint
 * beside it, and to the two buttons (the wheel, nearer, is drawn before those and writes no depth).
 */
@component
export class OtbDriverOutOfSight extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    await freshStart()

    // The start pose, 6 m away: the bonnet is solid there too.
    expect(standIns().isSolidBonnet()).toBe(true)
    expect(enabled("Driver")).toBe(true)
    this.expectDepthOrder("Pickup_Bonnet")
    await this.spots("large pickup", TALL_PICKUP, "Pickup_Bonnet")
    expect(main().isEdgeSetByYou()).toBe(false)

    // The right handle up 8 cm: the bonnet's top follows the edge the calculation uses.
    const halfWidth = TALL_PICKUP.edgeWidth.value / 2
    await setHead(inFrontOfEdge(60, 87.1, 100), inFrontOfEdge(halfWidth, TALL_PICKUP.bonnetEdgeHeight.value, 0))
    await ix.dragBy("EdgeHandleRight", new vec3(0, 8, 0), 600)
    expect(main().isEdgeSetByYou()).toBe(true)
    await this.spots("large pickup, edge dragged", TALL_PICKUP, "Pickup_Bonnet")

    // In the seat with a figure left: no driver (the wearer is the driver), and the seat's own solid body.
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    await ix.pinch("LeaveHeightButton")
    await this.sit(TALL_PICKUP)
    expect(main().isSeatView()).toBe(true)
    expect(enabled("Driver")).toBe(false)
    expect(enabled("Pickup_Bonnet")).toBe(false)
    expect(standIns().isSolidBody()).toBe(true)
    this.dressingClear("0.87 m figure, edge dragged")

    // A tall figure, off to a side: its top shows, and the dressing stays off it.
    main().startAgain()
    await this.leaveAndSit(ix, TALL_PICKUP, 150, 0)
    this.dressingClear("1.50 m figure")
    await this.leaveAndSit(ix, TALL_PICKUP, 150, 60)
    this.dressingClear("1.50 m figure, 60 cm to the right")
    await this.leaveAndSit(ix, TALL_PICKUP, 87.1, -40)
    this.dressingClear("0.87 m figure, 40 cm to the left")
    await this.leaveAndSit(ix, TALL_PICKUP, 150, -80)
    this.dressingClear("1.50 m figure, 80 cm to the left")

    // Back in front: the driver and the solid bonnet are there again.
    await setHead(inFrontOfEdge(0, 150, 100), bonnetFace())
    expect(enabled("Driver")).toBe(true)
    expect(standIns().isSolidBonnet()).toBe(true)
    expect(enabled("SeatDressing")).toBe(false)

    // Start again (the figure gone): in the seat still no driver, and the bonnet see-through; the dressing is there.
    main().startAgain()
    await this.sit(TALL_PICKUP)
    expect(main().isSeatView()).toBe(false)
    expect(enabled("Driver")).toBe(false)
    expect(standIns().isSolidBonnet()).toBe(false)
    expect(enabled("SeatDressing")).toBe(true)

    // Beside the vehicle: see-through, the driver there.
    await setHead(inFrontOfEdge(350, 150, -150), inFrontOfEdge(0, 90, -150))
    expect(standIns().isSolidBonnet()).toBe(false)
    expect(enabled("Pickup_Bonnet")).toBe(false)
    expect(enabled("Driver")).toBe(true)

    // A saved eye, 8 cm higher and 10 cm to a side: the driver is there, and the line is tested from it.
    const saved = inFrontOfEdge(-10, TALL_PICKUP.driverEyeHeight.value + 8, -TALL_PICKUP.eyeToEdge.value)
    await setHead(saved, inFrontOfEdge(0, 90, 100))
    main().saveEye()
    for (const lateral of [0, 50]) {
      await this.spot(`large pickup, saved eye, 100 cm in front, ${lateral} cm to the right`, lateral, 100, "Pickup_Bonnet")
    }
    expect(enabled("Driver")).toBe(true)
    expect(findSceneObjectByName("Driver").getTransform().getWorldPosition().distance(saved) < 0.1).toBe(true)
    this.eyesAtEyeHeight("large pickup, saved eye", TALL_PICKUP.driverEyeHeight.value + 8)

    // Near the seat the driver is off and the eye dot stands in for the eyes.
    await setHead(saved.add(new vec3(0, 0, 80)), bonnetFace())
    expect(enabled("Driver")).toBe(false)
    expect(this.visual("EyeMarker").enabled).toBe(true)

    await switchVehicle(ix)
    expect(main().getVehicleId()).toBe(HATCHBACK.id)
    this.expectDepthOrder("Hatch_Bonnet")
    await this.spots("hatchback", HATCHBACK, "Hatch_Bonnet")
    await this.leaveAndSit(ix, HATCHBACK, 87.1, 0)
    expect(enabled("Driver")).toBe(false)
    this.dressingClear("hatchback, 0.87 m figure")
    await this.leaveAndSit(ix, HATCHBACK, 150, 0)
    this.dressingClear("hatchback, 1.50 m figure")
  }

  private async leaveAndSit(ix: OtbInteractor, v: VehicleSpec, height: number, lateral: number): Promise<void> {
    await setHead(inFrontOfEdge(lateral, height, 100), inFrontOfEdge(lateral, 70, 0))
    await sleep(200)
    await ix.pinch("LeaveHeightButton")
    expect(main().getMarker()!.height).toBeCloseTo(height, 1)
    await this.sit(v)
    expect(main().isSeatView()).toBe(true)
    expect(enabled("Driver")).toBe(false)
  }

  /** No line from the eye point to the edge (end to end), to the head of a 1.50 m figure 1 m beyond its middle, to the figure left where it shows over the edge, to a button's corners or to the sentence's and the hint's plates meets the dressing. */
  private dressingClear(what: string): void {
    expect(enabled("SeatDressing")).toBe(true)
    const at = (name: string) => findSceneObjectByName(name).getTransform().getWorldPosition()
    const eye = at("EyeMarker")
    const [a, b] = [at("EdgeHandleLeft"), at("EdgeHandleRight")]
    const aims: [string, vec3][] = []
    for (let i = 0; i <= 40; i++) {
      aims.push(["the edge", vec3.lerp(a, b, i / 40)])
    }
    for (const y of [150, 144, 138, 133, 128]) {
      for (const x of [-12, 0, 12]) {
        aims.push(["a 1.50 m figure's head, 1 m beyond the edge", inFrontOfEdge(x, y, 100)])
      }
    }
    const m = main().getMarker()!
    const shows = main().getLastMarkerView()!.visibleTop || 0
    for (let y = m.height - shows; shows > 0 && y <= m.height; y += 2) {
      for (const x of [-20, -10, 0, 10, 20]) {
        aims.push(["the figure", m.base.add(new vec3(x * 0.9, y, 0))])
      }
    }
    const m1 = LENS.labelBackgroundMargin
    for (const [name, hw, hh] of [
      ["SeeThroughButton", 3.5, 2.25],
      ["SaveEyeButton", 3.5, 1.6],
      ["SeatLine", LENS.seatLineHalfWidth + m1, LENS.seatLineHalfHeight + m1],
      ["SeeThroughHint", LENS.seatLineHalfWidth + m1, LENS.seeThroughHintHalfHeight + m1],
    ] as [string, number, number][]) {
      const t = findSceneObjectByName(name).getTransform()
      const across = t.getWorldRotation().multiplyVec3(vec3.right())
      for (const x of [-hw, 0, hw]) {
        for (const y of [-hh, 0, hh]) {
          aims.push([name, t.getWorldPosition().add(across.uniformScale(x)).add(new vec3(0, y, 0))])
        }
      }
    }
    const hits: string[] = []
    const parts = ["SeatWheel", "SeatDash", "SeatPillarL", "SeatPillarR"]
    expect(parts.every((n) => enabled(n))).toBe(true)
    expect(this.visual("SeatWheel").mainMaterial.mainPass.depthWrite).toBe(false)
    for (const [target, p] of aims) {
      for (const n of parts) {
        if (n === "SeatWheel" && target.endsWith("Button")) {
          expect(this.visual(n).getRenderOrder() < this.visual(target).getRenderOrder()).toBe(true)
          continue
        }
        if (lineThroughBox(n, eye, p)) {
          hits.push(`${n} in front of ${target}`)
        }
      }
    }
    print(`[otb-driver-out-of-sight] seat, ${what}: ${aims.length} lines from the eye past ${parts.join(", ")}; ${hits.length} meet them ${hits.slice(0, 3).join("; ")}`)
    expect(hits.length).toBe(0)
  }

  /** 1 m and 2.5 m in front, on the middle of the edge and 50 cm to the right. */
  private async spots(what: string, v: VehicleSpec, bonnet: string): Promise<void> {
    for (const ahead of [100, 250]) {
      for (const lateral of [0, 50]) {
        await this.spot(`${what}, ${ahead} cm in front, ${lateral} cm to the right`, lateral, ahead, bonnet)
      }
    }
    expect(enabled("Driver")).toBe(true)
    // The bonnet's top is the edge in use.
    const top = frontTopEdge(bonnet)
    const ends = [findSceneObjectByName("EdgeHandleLeft"), findSceneObjectByName("EdgeHandleRight")].map((o) =>
      o.getTransform().getWorldPosition(),
    )
    print(`[otb-driver-out-of-sight] ${what}: bonnet's top edge off the handles by ${top[0].distance(ends[0]).toFixed(3)} and ${top[1].distance(ends[1]).toFixed(3)} cm`)
    expect(top[0].distance(ends[0]) < 0.1 && top[1].distance(ends[1]) < 0.1).toBe(true)
    // The driver is at the eye point the calculation uses.
    const eye = findSceneObjectByName("EyeMarker").getTransform().getWorldPosition()
    expect(findSceneObjectByName("Driver").getTransform().getWorldPosition().distance(eye) < 0.01).toBe(true)
    expect(Math.abs(eye.distance(inFrontOfEdge(0, v.driverEyeHeight.value, -v.eyeToEdge.value))) < 0.5).toBe(true)
    this.eyesAtEyeHeight(what, v.driverEyeHeight.value)
  }

  private visual(name: string): RenderMeshVisual {
    return findSceneObjectByName(name).getComponent("Component.RenderMeshVisual") as RenderMeshVisual
  }

  /** A drawn eye, as it stands in the scene: its middle and its four outermost points (across, then up and down). */
  private drawnEye(name: string): {mid: vec3; rim: vec3[]} {
    const lo = this.visual(name).mesh.aabbMin
    const hi = this.visual(name).mesh.aabbMax
    const c = lo.add(hi).uniformScale(0.5)
    const m = findSceneObjectByName(name).getTransform().getWorldTransform()
    const at = (x: number, y: number) => m.multiplyPoint(new vec3(x, y, c.z))
    return {mid: at(c.x, c.y), rim: [at(lo.x, c.y), at(hi.x, c.y), at(c.x, lo.y), at(c.x, hi.y)]}
  }

  /** The middle of each drawn eye is at the height of the eye the calculation uses, the two either side of it, and they (not the dot) are drawn. */
  private eyesAtEyeHeight(what: string, height: number): void {
    const used = main().getLastEvaluation()!.lineStart
    const [l, r] = ["DriverEyeL", "DriverEyeR"].map((n) => this.drawnEye(n).mid)
    print(
      `[otb-driver-out-of-sight] ${what}: eye used ${(used.y - groundY()).toFixed(3)} cm, drawn eyes' middles ${(l.y - groundY()).toFixed(3)} and ${(r.y - groundY()).toFixed(3)} cm`,
    )
    expect(Math.abs(used.y - groundY() - height) < 0.01).toBe(true)
    expect(Math.abs(l.y - used.y) < 0.01 && Math.abs(r.y - used.y) < 0.01).toBe(true)
    expect(Math.abs((l.x + r.x) / 2 - used.x) < 0.01).toBe(true)
    expect(["DriverEyeL", "DriverEyeR", "DriverPupilL", "DriverPupilR"].every((n) => enabled(n) && this.visual(n).enabled)).toBe(true)
    expect(this.visual("EyeMarker").enabled).toBe(false)
  }

  /** How much of both eyes the bonnet's box hides from the head: 0, 1, or a share of their outermost points. */
  private eyesBlocked(bonnet: string, head: vec3): number {
    const points = this.drawnEye("DriverEyeL").rim.concat(this.drawnEye("DriverEyeR").rim)
    return points.filter((p) => lineThroughBox(bonnet, head, p)).length / points.length
  }

  /** As the wearer sees it: half the drawn line's width at its nearest, against the nearer eye's inner end, both measured from the eye point (degrees). */
  private lineBetweenEyes(head: vec3, eye: vec3): {line: number; gap: number} {
    const deg = (p: vec3, q: vec3) => (Math.acos(Math.min(1, p.sub(head).normalize().dot(q.sub(head).normalize()))) * 180) / Math.PI
    let line = 0
    for (const name of ["SightLineBack", "SightLine"]) {
      if (enabled(name)) {
        const t = findSceneObjectByName(name).getTransform()
        const s = t.getWorldScale()
        const along = t.getWorldRotation().multiplyVec3(vec3.forward()).uniformScale(s.z / 2)
        const near = Math.min(...[along, along.uniformScale(-1)].map((d) => t.getWorldPosition().add(d).distance(head)))
        line = Math.max(line, (Math.atan(s.x / 2 / near) * 180) / Math.PI)
      }
    }
    const inner = [this.drawnEye("DriverEyeL").rim, this.drawnEye("DriverEyeR").rim].map((r) => Math.min(deg(r[0], eye), deg(r[1], eye)))
    return {line: line, gap: Math.min(...inner)}
  }

  private async spot(what: string, lateral: number, ahead: number, bonnet: string): Promise<void> {
    await setHead(inFrontOfEdge(lateral, 150, ahead), bonnetFace())
    const line = main().getLastEvaluation()!.lineHeightAtHead
    const said: string[] = []
    let widest = 0
    for (const [height, word] of [
      [150, "SEEN"],
      [line + 3, "SEEN"],
      [line + 0.5, "SEEN"],
      [line - 0.5, "HIDDEN"],
      [line - 3, "HIDDEN"],
      [87.1, 87.1 < line ? "HIDDEN" : "SEEN"],
    ] as [number, string][]) {
      const head = inFrontOfEdge(lateral, height, ahead)
      await setHead(head, bonnetFace())
      const eye = findSceneObjectByName("EyeMarker").getTransform().getWorldPosition()
      const blocked = lineThroughBox(bonnet, head, eye)
      said.push(`${height.toFixed(1)} ${tagWord()} ${blocked ? "blocked" : "clear"}`)
      expect(enabled(bonnet)).toBe(true)
      expect(tagWord()).toBe(word)
      expect(blocked).toBe(tagWord() === "HIDDEN")
      expect(!blocked).toBe(tagWord() === "SEEN")
      // 3 cm clear of the line and more, the whole of both eyes is in sight or out of it; round the flip the line stays between them.
      if (Math.abs(height - line) >= 2.9) {
        expect(this.eyesBlocked(bonnet, head)).toBe(blocked ? 1 : 0)
      }
      if (Math.abs(height - line) <= 3.1) {
        const w = this.lineBetweenEyes(head, eye)
        widest = Math.max(widest, w.line / w.gap)
        expect(w.line < w.gap).toBe(true)
      }
    }
    said.push(`line at most ${(100 * widest).toFixed(0)} % of the gap between the eyes`)
    print(`[otb-driver-out-of-sight] ${what}: line at ${line.toFixed(2)} cm; ${said.join(", ")}`)
  }

  /** The bonnet writes depth; the driver, the eye dot and the line behind the edge are depth tested and drawn after it. */
  private expectDepthOrder(bonnet: string): void {
    const rmv = (name: string) =>
      findSceneObjectByName(name).getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    const b = rmv(bonnet)
    expect(b.mainMaterial.mainPass.depthWrite).toBe(true)
    expect(b.mainMaterial.mainPass.depthTest).toBe(true)
    for (const name of ["EyeMarker", "DriverHead", "DriverTorso", "DriverEyeL", "DriverEyeR", "DriverPupilL", "DriverPupilR", "SightLineBack"]) {
      const r = rmv(name)
      expect(r.mainMaterial.mainPass.depthTest).toBe(true)
      expect(r.getRenderOrder()).toBeGreaterThan(b.getRenderOrder())
      // ...and before the box that puts the depth behind the bonnet back.
      expect(rmv(bonnet + "Back").getRenderOrder()).toBeGreaterThan(r.getRenderOrder())
    }
  }

  private async sit(v: VehicleSpec): Promise<void> {
    await setHead(inFrontOfEdge(0, v.driverEyeHeight.value, -v.eyeToEdge.value), inFrontOfEdge(0, 90, 100))
    await sleep(300)
  }
}
