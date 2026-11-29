/**
 * BonnetLabelsUI — every world-space text label of Over the Bonnet.
 *
 * Owns: the eye label, the bonnet-edge label, the state tag (SEEN / HIDDEN and
 * its two numbers), the my-height label and the two-year-old label. Labels
 * that float in the world turn to face the wearer (yaw only).
 * Expects @inputs: the Text components and the StateTag container, authored in
 * the scene. The main controller pushes strings and positions; this module
 * holds no vehicle numbers.
 */
import {LENS} from "./LensDefaults"

/** The tag's colours (the side view's "you" marker takes the same). */
export const SEEN_COLOR = new vec4(0.55, 1, 0.65, 1)
export const HIDDEN_COLOR = new vec4(1, 0.45, 0.35, 1)

@component
export class BonnetLabelsUI extends BaseScriptComponent {
  @input
  eyeLabel: Text

  @input
  edgeLabel: Text

  @input
  stateTag: SceneObject

  @input
  tagWord: Text

  @input
  tagNumbers: Text

  @input
  myHeightLabel: Text

  @input
  ageLabel: Text

  private readonly seenColor = SEEN_COLOR
  private readonly hiddenColor = HIDDEN_COLOR

  /** Eye and edge labels: shown once a vehicle is chosen. */
  setVehicleLabelsVisible(on: boolean): void {
    if (this.eyeLabel.getSceneObject().enabled !== on) {
      this.eyeLabel.getSceneObject().enabled = on
    }
    if (this.edgeLabel.getSceneObject().enabled !== on) {
      this.edgeLabel.getSceneObject().enabled = on
    }
  }

  setEyeLabel(pos: vec3, text: string, camera: vec3): void {
    this.eyeLabel.text = text
    this.placeFacing(this.eyeLabel.getSceneObject(), pos, camera)
  }

  setEdgeLabel(pos: vec3, text: string, camera: vec3): void {
    this.edgeLabel.text = text
    this.placeFacing(this.edgeLabel.getSceneObject(), pos, camera)
  }

  setTagVisible(on: boolean): void {
    this.stateTag.enabled = on
  }

  /** Tag pose on the front face (local to FrontFace) and its size factor (1 = authored size). */
  placeTag(localPos: vec3, scale: number): void {
    const t = this.stateTag.getTransform()
    t.setLocalPosition(localPos)
    t.setLocalScale(vec3.one().uniformScale(scale))
  }

  /** The big word and the two numbers under it. */
  setTag(hidden: boolean, numbers: string): void {
    this.tagWord.text = hidden ? "HIDDEN" : "SEEN"
    this.tagWord.textFill.color = hidden ? this.hiddenColor : this.seenColor
    this.tagNumbers.text = numbers
  }

  getTagWord(): string {
    return this.tagWord.text
  }

  setMyHeightLabel(pos: vec3, text: string, camera: vec3, visible: boolean): void {
    const o = this.myHeightLabel.getSceneObject()
    o.enabled = visible
    if (!visible) {
      return
    }
    this.myHeightLabel.text = text
    this.placeFacing(o, pos, camera)
  }

  setAgeLabel(text: string): void {
    this.ageLabel.text = text
  }

  setAgeLabelVisible(on: boolean): void {
    const o = this.ageLabel.getSceneObject()
    if (o.enabled !== on) {
      o.enabled = on
    }
  }

  /**
   * Floating labels face the wearer (yaw only) and grow with distance so they
   * stay readable: authored size at labelReadDistance or closer, larger beyond.
   */
  private placeFacing(o: SceneObject, pos: vec3, camera: vec3): void {
    const t = o.getTransform()
    t.setWorldPosition(pos)
    const dir = new vec3(camera.x - pos.x, 0, camera.z - pos.z)
    if (dir.length > 1e-3) {
      t.setWorldRotation(quat.angleAxis(Math.atan2(dir.x, dir.z), vec3.up()))
    }
    const k = Math.min(LENS.labelMaxScale, Math.max(1, camera.distance(pos) / LENS.labelReadDistance))
    t.setWorldScale(vec3.one().uniformScale(k))
  }
}
