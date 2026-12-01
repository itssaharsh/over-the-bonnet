/**
 * OtbLeafHelpers — shared steps for the Over the Bonnet LEAF scenarios.
 *
 * Runs on LEAF 2.0.2, the LEAF release built for the legacy
 * SpectaclesInteractionKit this project uses (0.18 code, package 2.0.0).
 * Vehicle figures come from VehicleConfig.ts (the only file that holds them);
 * the expected outcomes (105.5, 282, 57.6, 1,146 cm ...) are the brief's done
 * criteria, worked out independently in devpost/sources.md.
 *
 * How the "head" moves: the scenarios play the wearer by driving the camera, the
 * way WASD / Q / E do in Interactive Preview. They switch off the camera's
 * DeviceTracking so the preview's simulated device stops overwriting it, then set
 * its world position. The Lens code is untouched: it reads the camera exactly as
 * it does in the preview. LEAF resets the Lens before each scenario, which turns
 * DeviceTracking back on.
 */
import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {LeafHandInteractor} from "Leaf.lspkg/Interactors/interactor/LeafTwoHandInteractor"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {findSceneObjectByName, nextFrame, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {OverTheBonnetMain} from "../Scripts/OverTheBonnetMain"
import {formatTenthCm} from "../Scripts/SightLine"
import {StandInBuilder} from "../Scripts/StandInBuilder"
import {Figure, TALL_PICKUP} from "../Scripts/VehicleConfig"

export class OtbInteractor extends DefaultLeafInteractor {
  /** Pinch a UI Kit button (or any interactable) by its scene object name. */
  async pinch(name: string): Promise<void> {
    const target = findInteractablesByName(name, undefined, true)[0]
    if (!target) {
      throw new Error(`Interactable "${name}" not found or not enabled`)
    }
    await this.trigger(target)
    await sleep(300)
  }

  /**
   * Grab an interactable and move it by a world-space delta (cm) on every drag update, then wait for it to settle.
   * LEAF's drag lasts a fixed time and its hand moves only on drag updates, one a frame after the first three or so:
   * in a slow preview a fixed time holds too few frames and the hand never moves. So it lasts `ms` or 8 frames as
   * they come now, whichever is longer, and the result is read only once the thing has stopped moving.
   */
  async dragBy(name: string, delta: vec3, ms: number): Promise<void> {
    const target = findInteractablesByName(name, undefined, true)[0]
    if (!target) {
      throw new Error(`Interactable "${name}" not found or not enabled`)
    }
    const t0 = getTime()
    for (let i = 0; i < 5; i++) {
      await nextFrame()
    }
    await this.drag(target, delta, Math.max(ms, (8 * 1000 * (getTime() - t0)) / 5))
    await sleep(300)
    const at = () => target.getSceneObject().getTransform().getWorldPosition()
    for (let still = 0, i = 0, last = at(); still < 3 && i < 30; i++) {
      await nextFrame()
      still = at().distance(last) < 1e-3 ? still + 1 : 0
      last = at()
    }
  }
}

export function main(): OverTheBonnetMain {
  const root = findSceneObjectByName("OverTheBonnet")
  const m = root.getComponent(OverTheBonnetMain.getTypeName()) as OverTheBonnetMain
  if (!m) {
    throw new Error("OverTheBonnetMain not found on OverTheBonnet")
  }
  return m
}

export function standIns(): StandInBuilder {
  const root = findSceneObjectByName("OverTheBonnet")
  const s = root.getComponent(StandInBuilder.getTypeName()) as StandInBuilder
  if (!s) {
    throw new Error("StandInBuilder not found on OverTheBonnet")
  }
  return s
}

function camera(): SceneObject {
  return findSceneObjectByName("Camera Object")
}

/**
 * LEAF makes both its simulated hands at once, and its idle left one can be in the camera's view: the Lens then has a
 * tracked hand, and it asks for one only while neither is tracked. Keep it far out of view, over the 2 s in which LEAF
 * is still moving it to its idle place, so a scenario that loses the right hand really has none.
 */
export async function idleHandAway(): Promise<void> {
  const left = LeafHandInteractor.get("left")
  const away = new vec3(0, 3000, 0)
  for (const t0 = getTime(); getTime() - t0 < 2 || left.hand.inFOV(); ) {
    await left.hand.setPosition(away, 0)
    await nextFrame()
    if (getTime() - t0 > 10) {
      throw new Error("LEAF's idle left hand will not leave the view")
    }
  }
}

/** Put the wearer's head at a world point, looking at `lookAt` (or straight ahead, -Z). */
export async function setHead(p: vec3, lookAt?: vec3): Promise<void> {
  const cam = camera()
  const dt = cam.getComponent("Component.DeviceTracking") as DeviceTracking
  if (dt && dt.enabled) {
    dt.enabled = false
  }
  const t = cam.getTransform()
  t.setWorldPosition(p)
  if (lookAt) {
    const d = lookAt.sub(p)
    if (d.length > 1e-3) {
      // The camera looks down its -Z: point +Z away from the target, world up kept (no roll, even looking back towards +Z).
      t.setWorldRotation(quat.lookAt(d.normalize().uniformScale(-1), vec3.up()))
    }
  } else {
    t.setWorldRotation(quat.quatIdentity())
  }
  await nextFrame()
  await nextFrame()
}

/** Ground height the Lens uses (the preview floor). */
export function groundY(): number {
  return main().getGroundY()
}

/**
 * World point in the stand-in's frame: `lateral` cm along the bonnet edge
 * (+ = the wearer's right when facing the front), `height` cm above the ground,
 * `inFront` cm in front of the bonnet's front edge.
 */
export function inFrontOfEdge(lateral: number, height: number, inFront: number): vec3 {
  const t = findSceneObjectByName("VehicleAnchor").getTransform()
  const local = new vec3(lateral, height, inFront)
  return t.getWorldPosition().add(t.getWorldRotation().multiplyVec3(local))
}

/** Point on the bonnet face the wearer looks at. */
export function bonnetFace(): vec3 {
  return inFrontOfEdge(0, 70, 0)
}

export function text(name: string): string {
  const o = findSceneObjectByName(name)
  const t = o.getComponent("Component.Text") as Text
  return t ? t.text : ""
}

export function enabled(name: string): boolean {
  const o = findSceneObjectByName(name)
  return o.enabled && o.isEnabledInHierarchy
}

export function tagWord(): string {
  return text("StateTagWord")
}

export function tagNumbers(): string {
  return text("StateTagNumbers")
}

/**
 * Start each scenario as Start again leaves it: the large pickup in place
 * (bonnet edge 6 m ahead of the start pose, published points), head at the
 * preview start pose. (LEAF resets the Lens first, so this is also first launch
 * plus Start again; otb-c10 skips it to test first launch with no pinch.)
 */
export async function freshStart(): Promise<void> {
  await sleep(1500)
  await setHead(new vec3(0, 0, 0))
  main().startAgain()
  await nextFrame()
  await nextFrame()
}

/** Walking up to the front (outside the 5 m zone): one pinch on the corner "Switch vehicle" swaps the stand-in. */
export async function switchVehicle(ix: OtbInteractor): Promise<void> {
  await setHead(inFrontOfEdge(0, 150, 600), bonnetFace())
  await ix.pinch("SwitchCornerButton")
  await nextFrame()
}

/** The large pickup's published driver's eye point (head there = sitting in the driver's seat). */
export function pickupEyePoint(): vec3 {
  return inFrontOfEdge(0, TALL_PICKUP.driverEyeHeight.value, -TALL_PICKUP.eyeToEdge.value)
}

/** Sink (or rise) the head in 1 cm steps, one step per frame, like holding Q (or E). */
export async function moveHeadHeight(
  lateral: number,
  inFront: number,
  fromHeight: number,
  toHeight: number,
  onStep: (height: number) => void,
): Promise<void> {
  const step = toHeight < fromHeight ? -1 : 1
  let h = fromHeight
  while ((step < 0 && h > toHeight) || (step > 0 && h < toHeight)) {
    h = step < 0 ? Math.max(toHeight, h + step) : Math.min(toHeight, h + step)
    await setHead(inFrontOfEdge(lateral, h, inFront), bonnetFace())
    onStep(h)
  }
}

/** The standing figure left as the marker: top of its head and lowest point of its parts (cm above the ground), and how many of its parts are drawn. */
export function figureBounds(): {top: number; bottom: number; parts: number; drawn: number} {
  const r = {top: -Infinity, bottom: Infinity, parts: 0, drawn: 0}
  const walk = (o: SceneObject): void => {
    const rmv = o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    if (rmv) {
      r.parts++
      r.drawn += rmv.enabled && o.isEnabledInHierarchy ? 1 : 0
      const m = o.getTransform().getWorldTransform()
      const lo = rmv.mesh.aabbMin
      const hi = rmv.mesh.aabbMax
      // The mesh's box turned into the world: right for the upright parts, a little outside the tilted arms'
      // and, for the head, its exact top.
      for (const x of [lo.x, hi.x]) {
        for (const y of [lo.y, hi.y]) {
          for (const z of [lo.z, hi.z]) {
            const p = m.multiplyPoint(new vec3(x, y, z)).y - groundY()
            r.top = Math.max(r.top, p)
            r.bottom = Math.min(r.bottom, p)
          }
        }
      }
    }
    for (let i = 0; i < o.getChildrenCount(); i++) {
      walk(o.getChild(i))
    }
  }
  walk(findSceneObjectByName("MarkerFigure"))
  return r
}

/** Does the straight line from a to b pass through this object's box, as it stands in the scene now (its mesh's own box, with its transform)? */
export function lineThroughBox(name: string, a: vec3, b: vec3): boolean {
  const o = findSceneObjectByName(name)
  const rmv = o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
  const lo = rmv.mesh.aabbMin
  const hi = rmv.mesh.aabbMax
  const inv = o.getTransform().getInvertedWorldTransform()
  const p = inv.multiplyPoint(a)
  const d = inv.multiplyPoint(b).sub(p)
  let t0 = 0
  let t1 = 1
  for (const [o, v, l, h] of [
    [p.x, d.x, lo.x, hi.x],
    [p.y, d.y, lo.y, hi.y],
    [p.z, d.z, lo.z, hi.z],
  ]) {
    if (Math.abs(v) < 1e-9) {
      if (o < l || o > h) {
        return false
      }
      continue
    }
    t0 = Math.max(t0, Math.min((l - o) / v, (h - o) / v))
    t1 = Math.min(t1, Math.max((l - o) / v, (h - o) / v))
  }
  return t0 <= t1
}

/** The two ends (world) of a box's front top edge, as it is drawn. */
export function frontTopEdge(name: string): vec3[] {
  const o = findSceneObjectByName(name)
  const rmv = o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
  const lo = rmv.mesh.aabbMin
  const hi = rmv.mesh.aabbMax
  const m = o.getTransform().getWorldTransform()
  return [m.multiplyPoint(new vec3(lo.x, hi.y, hi.z)), m.multiplyPoint(new vec3(hi.x, hi.y, hi.z))]
}

/** A label as the Lens writes it from a published figure: "bonnet edge <value> cm" over "(Source 1)". */
export function figureLabel(prefix: string, f: Figure): string {
  return `${prefix} ${formatTenthCm(f.value)} cm\n(${f.source})`
}
