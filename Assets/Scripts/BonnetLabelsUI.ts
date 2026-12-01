/**
 * BonnetLabelsUI — every world-space text label of Over the Bonnet.
 *
 * Owns: the eye label, the bonnet-edge label, the state tag (SEEN / HIDDEN,
 * "from the driver's seat" under it, and its numbers; past the bonnet's end
 * "NOT CHECKED HERE" and why), the my-height label and
 * the two-year-old label, the first line shown at launch ("What can't
 * the driver see? Walk to the front and crouch."), the tag's added line once
 * a marker is left, the marker's height label (depth-tested, so the bonnet
 * hides it with the marker), the line seen from the driver's seat, and "Not what
 * the driver sees" while the bonnet is seen through. Labels
 * that float in the world turn to face the wearer (yaw only). The tag's texts
 * stand on one grey plate (TagPlate, authored under StateTag; its rounded mesh
 * is built here), a darker shade of the floating text's backgrounds.
 * Expects @inputs: the Text components and the StateTag container, authored in
 * the scene. The main controller pushes strings and positions; this module
 * holds no vehicle numbers.
 */
import {LENS} from "./LensDefaults"
import {findDescendant, makePlate, roundedRect} from "./SceneUtil"
import {SightState} from "./SightLine"

/** The state colours: the bar on the tag's plate (the side view's "you" marker takes the same). */
export const SEEN_COLOR = new vec4(0.55, 1, 0.65, 1)
export const HIDDEN_COLOR = new vec4(1, 0.45, 0.35, 1)
/** Past the bonnet's end there is no answer: a grey bar, and the word in the lines' own white. */
const NO_ANSWER_COLOR = new vec4(0.68, 0.68, 0.68, 1)
const NO_ANSWER_WORD = new vec4(1, 1, 1, 1)
/** The two-year-old labels (the ruler's and the side view's): the mark's pink, light enough to read on the plate. */
export const AGE_TEXT = new vec4(1, 0.94, 0.98, 1)
/** The word's colours: the same hues, bright enough to measure at least 4.5:1 on the plate (captures 03 and 07). */
const SEEN_WORD = new vec4(0.62, 1, 0.7, 1)
const HIDDEN_WORD = new vec4(1, 0.82, 0.7, 1)
/** "from the driver's seat" under it, a little lighter still, so the small line stays legible. */
const SEEN_TINT = new vec4(0.82, 1, 0.85, 1)
const HIDDEN_TINT = new vec4(1, 0.88, 0.8, 1)
/** Half the width of the tag's plate (tag-local cm). */
const PLATE_HALF_WIDTH = LENS.tagHalfWidth + LENS.tagPlateMargin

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

  /** The marker's height ("0.87 m") beside its head. Depth-tested and drawn after the stand-in, so the bonnet hides it too. */
  @input
  markerLabel: Text

  /** From the driver's seat: whether the marker is hidden, how much shows, how far it stands. */
  @input
  seatLine: Text

  /** "Not what the driver sees", while "See through the bonnet" is held. */
  @input
  seeThroughHint: Text

  /** The first line's own text (the label also carries the lost-hand hint). */
  private introText = ""
  private hintShown = false
  /** The plate behind the tag's texts, and where its lower edge is now (tag-local y). */
  private plateVisual: RenderMeshVisual | null = null
  private plateBottom = 0
  /** The bar along the plate's top, in the state's colour. */
  private plateBar: Material | null = null

  onAwake() {
    this.buildTagPlate()
    // Floating text gets a grey background, like the UI Kit buttons; the eye, edge and age-2 labels, which
    // stand on the stand-in's glass, get the tag's darker one.
    const dark = [this.eyeLabel, this.edgeLabel, this.ageLabel]
    for (const t of [this.introLabel, this.seatLine, this.seeThroughHint, this.markerLabel, this.myHeightLabel, ...dark]) {
      if (!t) {
        continue
      }
      const c = dark.indexOf(t) >= 0 ? LENS.tagPlateColor : LENS.labelBackground
      const bg = t.backgroundSettings
      bg.enabled = true
      bg.fill.color = new vec4(c[0], c[1], c[2], c[3])
      const m = LENS.labelBackgroundMargin
      bg.margins = Rect.create(m, m, m, m)
      bg.cornerRadius = m
    }
    this.ageLabel.textFill.color = AGE_TEXT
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

  /** The big word, "from the driver's seat" under it (not where there is no answer), and the lines under them. */
  setTagState(state: SightState, numbers: string): void {
    const none = state === "NO_ANSWER"
    const hidden = state === "HIDDEN"
    this.tagWord.text = none ? "NOT CHECKED HERE" : state
    this.tagWord.textFill.color = none ? NO_ANSWER_WORD : hidden ? HIDDEN_WORD : SEEN_WORD
    if (this.plateBar) {
      this.plateBar.mainPass.baseColor = none ? NO_ANSWER_COLOR : hidden ? HIDDEN_COLOR : SEEN_COLOR
    }
    if (this.tagWho) {
      this.tagWho.text = none ? "" : "from the driver's seat"
      this.tagWho.textFill.color = hidden ? HIDDEN_TINT : SEEN_TINT
    }
    this.tagNumbers.text = numbers
  }

  /** The tag's plate: its own copy of the authored material in the plate's grey, drawn just behind the texts. */
  private buildTagPlate(): void {
    const o = findDescendant(this.stateTag, "TagPlate")
    const rmv = o ? (o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
    if (!rmv) {
      print("[OverTheBonnet] BonnetLabelsUI: no TagPlate under the tag")
      return
    }
    makePlate(rmv)
    // Just behind the texts (they are at z = 0), in front of the bonnet's face (1 cm behind them).
    o.getTransform().setLocalPosition(new vec3(0, 0, -0.3))
    this.plateVisual = rmv
    this.shapeTagPlate(LENS.tagPlateBottom)
    const bar = findDescendant(this.stateTag, "TagPlateBar")
    const barVisual = bar ? (bar.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
    if (barVisual) {
      bar.getTransform().setLocalPosition(new vec3(0, 0, 0.1))
      barVisual.mesh = roundedRect(PLATE_HALF_WIDTH, LENS.tagHeight / 2 - LENS.tagPlateBar, LENS.tagHeight / 2, 0)
      this.plateBar = barVisual.mainMaterial.clone()
      barVisual.mainMaterial = this.plateBar
    }
  }

  /** The plate from the tag's top down to `bottom` (tag-local y); rebuilt only when that changes. */
  private shapeTagPlate(bottom: number): void {
    if (!this.plateVisual || this.plateBottom === bottom) {
      return
    }
    this.plateVisual.mesh = roundedRect(PLATE_HALF_WIDTH, bottom, LENS.tagHeight / 2, LENS.labelBackgroundMargin)
    this.plateBottom = bottom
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
    this.shapeTagPlate(on ? LENS.tagPlateBottomNext : LENS.tagPlateBottom)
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

  setSeeThroughHint(pos: vec3, camera: vec3, visible: boolean): void {
    this.setFloating(this.seeThroughHint, pos, LENS.seeThroughHintText, camera, visible)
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
