/**
 * SceneUtil — small shared runtime helpers (no vehicle numbers).
 */
import {Interactable} from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {InteractorInputType} from "SpectaclesInteractionKit.lspkg/Core/Interactor/Interactor"
import {SIK} from "SpectaclesInteractionKit.lspkg/SIK"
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
