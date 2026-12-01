/**
 * SceneUtil — small shared runtime helpers (no vehicle numbers).
 */
import {Interactable} from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {InteractorInputType} from "SpectaclesInteractionKit.lspkg/Core/Interactor/Interactor"
import {SIK} from "SpectaclesInteractionKit.lspkg/SIK"
import {LENS} from "./LensDefaults"
import {P3} from "./SightLine"

/** Depth-first search for a descendant SceneObject by exact name (SceneObject has no findChild). */
export function findDescendant(root: SceneObject, name: string): SceneObject | null {
  if (isNull(root)) {
    return null
  }
  const count = root.getChildrenCount()
  for (let i = 0; i < count; i++) {
    const child = root.getChild(i)
    if (child.name === name) {
      return child
    }
    const found = findDescendant(child, name)
    if (found) {
      return found
    }
  }
  return null
}

export function toP3(v: vec3): P3 {
  return {x: v.x, y: v.y, z: v.z}
}

export function toVec3(p: P3): vec3 {
  return new vec3(p.x, p.y, p.z)
}

/** Rotation about world up that turns local +Z towards `dir` (horizontal part only). */
export function yawTowards(dir: vec3): quat {
  const yaw = Math.atan2(dir.x, dir.z)
  return quat.angleAxis(yaw, vec3.up())
}

/**
 * The hand ("left" / "right") pressing or holding this interactable, or null
 * when nothing is, or when it is not a hand (the preview's mouse, a test's
 * simulated controller). Read from SIK's own interaction state.
 */
export function actingHand(it: Interactable | null): "left" | "right" | null {
  if (!it) {
    return null
  }
  return handOf(it.triggeringInteractor)
}

/** The hand an interactor input type stands for, or null when it is not a hand. */
export function handOf(t: InteractorInputType): "left" | "right" | null {
  if ((t & InteractorInputType.RightHand) !== 0) {
    return "right"
  }
  if ((t & InteractorInputType.LeftHand) !== 0) {
    return "left"
  }
  return null
}

/** Whether SIK tracks this hand right now (SIK's own hand-tracking state). */
export function handTracked(hand: "left" | "right"): boolean {
  const h = SIK.HandInputData.getHand(hand)
  return h ? h.isTracked() : false
}

/**
 * A press counts only if the hand that lets go is still tracked: a hand lost
 * mid-pinch (out of view) must not complete the action (the release cannot be
 * seen). Mouse and test controllers are not hands and always count.
 */
export function pressStillValid(t: InteractorInputType): boolean {
  const hand = handOf(t)
  return hand === null || handTracked(hand)
}

/**
 * A plate behind text (the tag's, the side view's): the visual gets its own copy of
 * its authored material in the plate's grey. Its mesh is a roundedRect.
 */
export function makePlate(rmv: RenderMeshVisual): void {
  const c = LENS.tagPlateColor
  const m = rmv.mainMaterial.clone()
  m.mainPass.baseColor = new vec4(c[0], c[1], c[2], c[3])
  rmv.mainMaterial = m
}

/** A flat rectangle 2 x hw wide from `bottom` to `top`: rounded top corners (labelBackgroundMargin), bottom corners rounded by `rBottom`. */
export function roundedRect(hw: number, bottom: number, top: number, rBottom: number): RenderMesh {
  const r = LENS.labelBackgroundMargin
  const steps = 6
  const verts: number[] = []
  // Corner centres and radii, anticlockwise from the top right, each with its quarter turn.
  const corners = [
    [hw - r, top - r, r, 0],
    [-hw + r, top - r, r, 1],
    [-hw + rBottom, bottom + rBottom, rBottom, 2],
    [hw - rBottom, bottom + rBottom, rBottom, 3],
  ]
  for (const [cx, cy, cr, q] of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = ((q + i / steps) * Math.PI) / 2
      verts.push(cx + cr * Math.cos(a), cy + cr * Math.sin(a), 0, 0, 0, 1, 0, 0)
    }
  }
  const idx: number[] = []
  for (let i = 1; i < verts.length / 8 - 1; i++) {
    idx.push(0, i, i + 1)
  }
  return flatMesh(verts, idx)
}

/** A flat ring facing +Z: outside radius 1, inside radius `inner`. */
export function ring(inner: number): RenderMesh {
  const steps = 64
  const verts: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= steps; i++) {
    const a = (2 * Math.PI * i) / steps
    const [c, s] = [Math.cos(a), Math.sin(a)]
    verts.push(c, s, 0, 0, 0, 1, 0, 0, inner * c, inner * s, 0, 0, 0, 1, 0, 0)
    if (i > 0) {
      const n = 2 * i
      idx.push(n - 2, n, n - 1, n - 1, n, n + 1)
    }
  }
  return flatMesh(verts, idx)
}

/** A mesh from interleaved vertices (position, normal, texture0) and triangles. */
export function flatMesh(verts: number[], idx: number[]): RenderMesh {
  const mb = new MeshBuilder([
    {name: "position", components: 3},
    {name: "normal", components: 3},
    {name: "texture0", components: 2},
  ])
  mb.topology = MeshTopology.Triangles
  mb.indexType = MeshIndexType.UInt16
  mb.appendVerticesInterleaved(verts)
  mb.appendIndices(idx)
  mb.updateMesh()
  return mb.getMesh()
}
