import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {LENS} from "../Scripts/LensDefaults"
import {TALL_PICKUP} from "../Scripts/VehicleConfig"
import {bonnetFace, enabled, freshStart, inFrontOfEdge, main, OtbInteractor, setHead, tagNumbers, text} from "./OtbLeafHelpers"

/**
 * Bug fixed in session 5: the edge handles could be dragged anywhere (4.7 m up,
 * under the floor, onto or past the other handle, behind the eye), giving
 * absurd heights, "no end m" and, with the handles together, no tag or buttons.
 * Now a held handle stops at its limits (LensDefaults handle limits). Each drag
 * starts from Start again and must end at its limit, then the front still works.
 */
@component
export class OtbBugHandleLimits extends Scenario {
  async run(): Promise<void> {
    const ix = new OtbInteractor()
    const local = (name: string): vec3 => {
      const a = findSceneObjectByName("VehicleAnchor").getTransform()
      const p = findSceneObjectByName(name).getTransform().getWorldPosition()
      return a.getWorldRotation().invert().multiplyVec3(p.sub(a.getWorldPosition()))
    }
    const eyeH = TALL_PICKUP.driverEyeHeight.value
    const checkLimits = (): void => {
      const a = local("EdgeHandleLeft")
      const b = local("EdgeHandleRight")
      for (const p of [a, b]) {
        expect(p.y >= LENS.handleMinHeight - 0.5).toBe(true)
        expect(p.y <= eyeH - LENS.handleBelowEye + 0.5).toBe(true)
        expect(p.z <= LENS.handleMaxAhead + 0.5).toBe(true)
        expect(p.z >= -LENS.handleMaxBehind - 0.5).toBe(true)
        expect(Math.abs(p.x) <= LENS.handleMaxLateral + 0.5).toBe(true)
      }
      expect(b.x - a.x >= LENS.handleMinSeparation - 0.5).toBe(true)
      for (const s of [text("EdgeLabel"), tagNumbers()]) {
        expect(/NaN|no end|undefined/.test(s)).toBe(false)
      }
    }
    const drag = async (delta: vec3): Promise<void> => {
      await freshStart()
      await setHead(inFrontOfEdge(0, 150, 150), bonnetFace())
      await ix.dragBy("EdgeHandleRight", delta, 1500)
      const a = local("EdgeHandleLeft")
      const b = local("EdgeHandleRight")
      print(`[otb-bug-handle-limits] after drag ${delta}: left (${a.x.toFixed(1)}, ${a.y.toFixed(1)}, ${a.z.toFixed(1)}) right (${b.x.toFixed(1)}, ${b.y.toFixed(1)}, ${b.z.toFixed(1)})`)
    }

    // Far up: it stops 5 cm under the driver's eye (not 4.7 m up).
    await drag(new vec3(0, 400, 0))
    expect(main().isEdgeSetByYou()).toBe(true)
    expect(local("EdgeHandleRight").y > eyeH - LENS.handleBelowEye - 0.5).toBe(true)
    checkLimits()

    // Down to the floor: it stops 20 cm above the ground.
    await drag(new vec3(0, -400, 0))
    expect(local("EdgeHandleRight").y < LENS.handleMinHeight + 0.5).toBe(true)
    checkLimits()

    // Past the other handle: it stops 60 cm short of it, so the edge keeps a width.
    await drag(new vec3(-400, 0, 0))
    expect(local("EdgeHandleRight").x - local("EdgeHandleLeft").x < LENS.handleMinSeparation + 0.5).toBe(true)
    checkLimits()

    // Let go, the handle stays where it stopped, and the front still works: tag and buttons at 1 m.
    const kept = local("EdgeHandleRight")
    await setHead(inFrontOfEdge(0, 87.1, 100), bonnetFace())
    expect(local("EdgeHandleRight").distance(kept) < 0.5).toBe(true)
    expect(enabled("StateTagNumbers")).toBe(true)
    expect(enabled("LeaveHeightButton")).toBe(true)
    expect(enabled("SummaryButton")).toBe(true)
    checkLimits()
  }
}
