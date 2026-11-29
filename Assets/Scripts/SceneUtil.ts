/**
 * SceneUtil — small shared runtime helpers (no vehicle numbers).
 */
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
