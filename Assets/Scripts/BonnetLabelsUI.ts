/**
 * BonnetLabelsUI — every world-space text label of Over the Bonnet.
 *
 * Owns: the eye label, the bonnet-edge label, the state tag (SEEN / HIDDEN,
 * "from the driver's seat" under it, and its numbers), the my-height label and
 * the two-year-old label, the first line shown at launch ("What can't
 * the driver see? Walk to the front and crouch."), the tag's added line once
 * a marker is left, the marker's height label (depth-tested, so the bonnet
 * hides it with the marker), and the line seen from the driver's seat. Labels
 * that float in the world turn to face the wearer (yaw only).
 * Expects @inputs: the Text components and the StateTag container, authored in
 * the scene. The main controller pushes strings and positions; this module
 * holds no vehicle numbers.
 */
import {LENS} from "./LensDefaults"

/** The tag's colours (the side view's "you" marker takes the same). */
export const SEEN_COLOR = new vec4(0.55, 1, 0.65, 1)
export const HIDDEN_COLOR = new vec4(1, 0.45, 0.35, 1)
/** Lighter tints of the same for "from the driver's seat", so the small line stays legible. */
const SEEN_TINT = new vec4(0.82, 1, 0.85, 1)
const HIDDEN_TINT = new vec4(1, 0.74, 0.68, 1)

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

  /** Second line of the tag's word: "from the driver's seat", in the word's colour. */
  @input
  tagWho: Text

  @input
  tagNumbers: Text

  @input
  myHeightLabel: Text

  @input
  ageLabel: Text

  /** The first line at launch, about 1 m ahead; fades once the wearer is in front of the vehicle. */
  @input
  introLabel: Text

  /** The tag's added line once a marker is left: "Now sit in the driver's seat and look for it." */
  @input
  tagNext: Text

  /** The marker's height ("0.87 m") beside its cap. Depth-tested and drawn after the stand-in, so the bonnet hides it too. */
  @input
  markerLabel: Text

  /** From the driver's seat: whether the marker is hidden, how much shows, how far it stands. */
  @input
  seatLine: Text

  private readonly seenColor = SEEN_COLOR
  private readonly hiddenColor = HIDDEN_COLOR
  /** The first line's own text (the label also carries the lost-hand hint). */
  private introText = ""
  private hintShown = false

  onAwake() {
    // Floating text (not on the stand-in's face or a panel) gets a grey background, like the UI Kit buttons.
    const c = LENS.labelBackground
    for (const t of [this.introLabel, this.seatLine, this.markerLabel, this.myHeightLabel]) {
      if (!t) {
        continue
      }
      const bg = t.backgroundSettings
      bg.enabled = true
      bg.fill.color = new vec4(c[0], c[1], c[2], c[3])
      const m = LENS.labelBackgroundMargin
      bg.margins = Rect.create(m, m, m, m)
      bg.cornerRadius = m
    }
    if (this.introLabel) {
      this.introText = this.introLabel.text
    }
  }

  /** The eye label alone (it steps back in the driver's seat view: the eye is where the wearer is). */
  setEyeLabelVisible(on: boolean): void {
    if (this.eyeLabel.getSceneObject().enabled !== on) {
      this.eyeLabel.getSceneObject().enabled = on
    }
  }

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

  /** The edge label alone (it steps back in the driver's seat, where the seat line sits just above the edge). */
  setEdgeLabelVisible(on: boolean): void {
    if (this.edgeLabel.getSceneObject().enabled !== on) {
      this.edgeLabel.getSceneObject().enabled = on
    }
  }

  /** `scale` given: that size factor (the edge label follows the tag's size so it fits beside it at 1 m). */
  setEdgeLabel(pos: vec3, text: string, camera: vec3, scale?: number): void {
    this.edgeLabel.text = text
    this.placeFacing(this.edgeLabel.getSceneObject(), pos, camera, scale)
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

  /** The big word, "from the driver's seat" under it, and the numbers. */
  setTag(hidden: boolean, numbers: string): void {
    const color = hidden ? this.hiddenColor : this.seenColor
    this.tagWord.text = hidden ? "HIDDEN" : "SEEN"
    this.tagWord.textFill.color = color
    if (this.tagWho) {
      this.tagWho.text = "from the driver's seat"
      this.tagWho.textFill.color = hidden ? HIDDEN_TINT : SEEN_TINT
    }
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

  /** The tag's added line ("" hides it). */
  setTagNext(text: string): void {
    if (!this.tagNext) {
      return
    }
    this.tagNext.text = text
    const on = text.length > 0
    if (this.tagNext.getSceneObject().enabled !== on) {
      this.tagNext.getSceneObject().enabled = on
    }
  }

  setMarkerLabel(pos: vec3, text: string, camera: vec3, visible: boolean): void {
    this.setFloating(this.markerLabel, pos, text, camera, visible)
  }

  setSeatLine(pos: vec3, text: string, camera: vec3, visible: boolean): void {
    this.setFloating(this.seatLine, pos, text, camera, visible)
  }

  getSeatLine(): string {
    return this.seatLine && this.seatLine.getSceneObject().enabled ? this.seatLine.text : ""
  }

  private setFloating(label: Text, pos: vec3, text: string, camera: vec3, visible: boolean): void {
    if (!label) {
      return
    }
    const o = label.getSceneObject()
    if (o.enabled !== visible) {
      o.enabled = visible
    }
    if (!visible) {
      return
    }
    label.text = text
    this.placeFacing(o, pos, camera)
  }

  /** The first line at a world point facing the wearer, at this opacity (0 hides it). */
  setIntro(pos: vec3, camera: vec3, alpha: number): void {
    if (!this.introLabel) {
      return
    }
    const o = this.introLabel.getSceneObject()
    const on = alpha > 0.01
    if (o.enabled !== on) {
      o.enabled = on
    }
    if (!on) {
      return
    }
    if (this.hintShown) {
      return
    }
    if (this.introLabel.text !== this.introText) {
      this.introLabel.text = this.introText
    }
    const c = this.introLabel.textFill.color
    this.introLabel.textFill.color = new vec4(c.x, c.y, c.z, alpha)
    this.placeFacing(o, pos, camera)
  }

  /**
   * Lost hand: a short line at a world point facing the wearer (shown on the
   * first line's label, which has faded by then; its own text comes back after).
   * Empty text hides it.
   */
  setHint(pos: vec3, camera: vec3, text: string): void {
    if (!this.introLabel) {
      return
    }
    const o = this.introLabel.getSceneObject()
    const on = text.length > 0
    if (!on) {
      if (this.hintShown) {
        this.hintShown = false
        this.introLabel.text = this.introText
        o.enabled = false
      }
      return
    }
    this.hintShown = true
    if (!o.enabled) {
      o.enabled = true
    }
    this.introLabel.text = text
    const c = this.introLabel.textFill.color
    this.introLabel.textFill.color = new vec4(c.x, c.y, c.z, 1)
    this.placeFacing(o, pos, camera)
  }

  getHint(): string {
    return this.hintShown ? this.introLabel.text : ""
  }

  /**
   * Floating labels face the wearer (yaw only) and grow with distance so they
   * stay readable: authored size at labelReadDistance or closer, larger beyond.
   */
  private placeFacing(o: SceneObject, pos: vec3, camera: vec3, scale?: number): void {
    const t = o.getTransform()
    t.setWorldPosition(pos)
    const dir = new vec3(camera.x - pos.x, 0, camera.z - pos.z)
    if (dir.length > 1e-3) {
      t.setWorldRotation(quat.angleAxis(Math.atan2(dir.x, dir.z), vec3.up()))
    }
    const k = scale !== undefined ? scale : Math.min(LENS.labelMaxScale, Math.max(1, camera.distance(pos) / LENS.labelReadDistance))
    t.setWorldScale(vec3.one().uniformScale(k))
  }
}
