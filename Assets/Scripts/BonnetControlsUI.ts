/**
 * BonnetControlsUI — the pinch buttons that live on the stand-in vehicle.
 *
 * Owns: "Save my eye" (inside the vehicle, in front of the driver's seat),
 * "See through the bonnet" beside it (press and hold, only in the driver's
 * seat with a marker left; isSeeThroughHeld says whether it is held now),
 * "Switch vehicle", "Leave my height here" and "Summary" (a row on the bonnet's
 * front face, under the side view and the tag), the small "Switch vehicle"
 * button near the front left corner (from further off) and the one in the
 * seat view, all UI Kit buttons authored in the scene. Emits onSaveEye,
 * onLeaveHeight, onSummary and onSwitchVehicle. Visibility and
 * placement are decided by the main controller.
 */
import {RectangleButton} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/RectangleButton"
import {InteractorInputType} from "SpectaclesInteractionKit.lspkg/Core/Interactor/Interactor"
import Event from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {LENS} from "./LensDefaults"
import {findDescendant, pressStillValid} from "./SceneUtil"

/** Render order of the buttons over the figure (their labels one more). */
const OVER_FIGURE_ORDER = 12

@component
export class BonnetControlsUI extends BaseScriptComponent {
  @input
  saveEyeButton: SceneObject

  @input
  summaryButton: SceneObject

  /** Small "Switch vehicle" button on the front face near the left front corner (a child of the vehicle anchor). */
  @input
  switchCornerButton: SceneObject

  /** Big "Leave my height here" button under the tag, beside Summary (a child of FrontFace). */
  @input
  leaveHeightButton: SceneObject

  /** "See through the bonnet": press and hold, in the seat with a marker left (a child of the vehicle anchor). */
  @input
  seeThroughButton: SceneObject

  /** "Switch vehicle" in the row, left of the sight line under the side view (a child of FrontFace). */
  @input
  switchRowButton: SceneObject

  /** "Switch vehicle" in the seat view, under Save my eye (a child of the vehicle anchor). */
  @input
  switchSeatButton: SceneObject

  public onSaveEye: Event<void> = new Event<void>()
  public onSummary: Event<void> = new Event<void>()
  public onSwitchVehicle: Event<void> = new Event<void>()
  public onLeaveHeight: Event<void> = new Event<void>()

  /** Whether "See through the bonnet" is held, and what was pressing it last frame. */
  private seeThroughHeld = false
  private seeThroughPress: InteractorInputType = InteractorInputType.None
  private drawn: {button: RectangleButton; label: Text | null}[] = []
  private overFigure = false

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private onStart(): void {
    this.bind(this.saveEyeButton, () => this.onSaveEye.invoke())
    this.bind(this.summaryButton, () => this.onSummary.invoke())
    this.bind(this.switchCornerButton, () => this.onSwitchVehicle.invoke())
    this.bind(this.switchRowButton, () => this.onSwitchVehicle.invoke())
    this.bind(this.switchSeatButton, () => this.onSwitchVehicle.invoke())
    this.bind(this.leaveHeightButton, () => this.onLeaveHeight.invoke())
    // Press and hold: nothing on release; isSeeThroughHeld reads the press itself.
    this.bind(this.seeThroughButton, () => {})
  }

  private bind(obj: SceneObject, fn: () => void): void {
    if (isNull(obj)) {
      print("[OverTheBonnet] BonnetControlsUI: a button is not wired")
      return
    }
    const button = obj.getComponent(RectangleButton.getTypeName()) as RectangleButton
    if (!button) {
      print("[OverTheBonnet] BonnetControlsUI: no UI Kit button on " + obj.name)
      return
    }
    button.onTriggerUp.add((e) => {
      // A hand lost mid-pinch does not complete the press (the last good state is kept).
      if (!pressStillValid(e.interactor.inputType)) {
        print(`[OverTheBonnet] ${obj.name}: press not counted, the hand was lost`)
        return
      }
      fn()
    })
    // Pinch collider a little bigger than the visual (colliderScale), as the Spectacles guidance asks.
    const sz = button.size
    button.colliderSize = new vec3(sz.x * LENS.colliderScale, sz.y * LENS.colliderScale, sz.z)
    button.colliderFitElement = false
    const label = findDescendant(obj, "Label")
    this.drawn.push({button: button, label: label ? (label.getComponent("Component.Text") as Text) : null})
  }

  /**
   * With a marker left the buttons are drawn after the standing figure (order 10), like the tag's plate and texts,
   * so it never covers them; otherwise (and behind the summary card) at their authored order, 0.
   */
  setOverFigure(on: boolean): void {
    if (this.overFigure === on) {
      return
    }
    this.overFigure = on
    for (const d of this.drawn) {
      d.button.renderOrder = on ? OVER_FIGURE_ORDER : 0
      if (d.label) {
        d.label.renderOrder = on ? OVER_FIGURE_ORDER + 1 : 0
      }
    }
  }

  setSaveEyeVisible(on: boolean): void {
    if (this.saveEyeButton.enabled !== on) {
      this.saveEyeButton.enabled = on
    }
  }

  /** World pose of the Save my eye button (in front of the driver's seat, facing the driver), and its size factor. */
  placeSaveEye(pos: vec3, rot: quat, scale: number = 1): void {
    const t = this.saveEyeButton.getTransform()
    t.setWorldPosition(pos)
    t.setWorldRotation(rot)
    t.setLocalScale(vec3.one().uniformScale(scale))
  }

  isSaveEyeVisible(): boolean {
    return this.saveEyeButton.enabled
  }

  setSeeThroughVisible(on: boolean): void {
    if (!isNull(this.seeThroughButton) && this.seeThroughButton.enabled !== on) {
      this.seeThroughButton.enabled = on
    }
  }

  /** World pose of the "See through the bonnet" button, and its size factor. */
  placeSeeThrough(pos: vec3, rot: quat, scale: number): void {
    if (isNull(this.seeThroughButton)) {
      return
    }
    const t = this.seeThroughButton.getTransform()
    t.setWorldPosition(pos)
    t.setWorldRotation(rot)
    t.setLocalScale(vec3.one().uniformScale(scale))
  }

  /**
   * Is "See through the bonnet" held now (asked once a frame): from the frame a
   * press starts on it to the frame it ends, or its hand is no longer tracked
   * (then it takes a new press), or the button goes.
   */
  isSeeThroughHeld(): boolean {
    if (isNull(this.seeThroughButton)) {
      return false
    }
    const on = this.seeThroughButton.isEnabledInHierarchy
    const button = this.seeThroughButton.getComponent(RectangleButton.getTypeName()) as RectangleButton
    const press = button && button.interactable ? button.interactable.triggeringInteractor : InteractorInputType.None
    const started = press !== InteractorInputType.None && this.seeThroughPress === InteractorInputType.None
    this.seeThroughPress = press
    this.seeThroughHeld =
      on && (this.seeThroughHeld || started) && press !== InteractorInputType.None && pressStillValid(press)
    return this.seeThroughHeld
  }

  /** The row (local to FrontFace): the centres of "Leave my height here", "Summary" and "Switch vehicle", scaled with the tag. */
  placeButtonRow(leavePos: vec3, summaryPos: vec3, scale: number, switchPos: vec3 | null = null): void {
    const st = this.summaryButton.getTransform()
    st.setLocalPosition(summaryPos)
    st.setLocalScale(vec3.one().uniformScale(scale))
    if (!isNull(this.leaveHeightButton)) {
      const lt = this.leaveHeightButton.getTransform()
      lt.setLocalPosition(leavePos)
      lt.setLocalScale(vec3.one().uniformScale(scale))
    }
    if (switchPos && !isNull(this.switchRowButton)) {
      const wt = this.switchRowButton.getTransform()
      wt.setLocalPosition(switchPos)
      wt.setLocalScale(vec3.one().uniformScale(scale))
    }
  }

  setSwitchRowVisible(on: boolean): void {
    if (!isNull(this.switchRowButton) && this.switchRowButton.enabled !== on) {
      this.switchRowButton.enabled = on
    }
  }

  setSwitchSeatVisible(on: boolean): void {
    if (!isNull(this.switchSeatButton) && this.switchSeatButton.enabled !== on) {
      this.switchSeatButton.enabled = on
    }
  }

  /** World pose of the seat view's "Switch vehicle" button, and its size factor. */
  placeSwitchSeat(pos: vec3, rot: quat, scale: number): void {
    if (isNull(this.switchSeatButton)) {
      return
    }
    const t = this.switchSeatButton.getTransform()
    t.setWorldPosition(pos)
    t.setWorldRotation(rot)
    t.setLocalScale(vec3.one().uniformScale(scale))
  }

  /** (Old single-button placement; used until Main lays out the row.) */
  placeSummary(localPos: vec3): void {
    this.summaryButton.getTransform().setLocalPosition(localPos)
  }

  setLeaveHeightVisible(on: boolean): void {
    if (!isNull(this.leaveHeightButton) && this.leaveHeightButton.enabled !== on) {
      this.leaveHeightButton.enabled = on
    }
  }

  setSummaryVisible(on: boolean): void {
    if (this.summaryButton.enabled !== on) {
      this.summaryButton.enabled = on
    }
  }

  /** Corner button pose in the vehicle frame (local to the vehicle anchor), facing out of the front, and its size factor. */
  placeSwitchCorner(localPos: vec3, scale: number = 1): void {
    if (isNull(this.switchCornerButton)) {
      return
    }
    const t = this.switchCornerButton.getTransform()
    t.setLocalPosition(localPos)
    t.setLocalRotation(quat.quatIdentity())
    t.setLocalScale(vec3.one().uniformScale(scale))
  }

  setSwitchCornerVisible(on: boolean): void {
    if (!isNull(this.switchCornerButton) && this.switchCornerButton.enabled !== on) {
      this.switchCornerButton.enabled = on
    }
  }
}
