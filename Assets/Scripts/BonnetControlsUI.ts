/**
 * BonnetControlsUI — the pinch buttons that live on the stand-in vehicle.
 *
 * Owns: "Save my eye" (inside the vehicle, in front of the driver's seat),
 * "Leave my height here" and "Summary" (a row on the bonnet's front face,
 * under the tag) and the small "Switch vehicle" button near the front left
 * corner, all UI Kit buttons authored in the scene. Emits onSaveEye,
 * onLeaveHeight, onSummary and onSwitchVehicle. Visibility and
 * placement are decided by the main controller.
 */
import {RectangleButton} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/RectangleButton"
import Event from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {LENS} from "./LensDefaults"
import {pressStillValid} from "./SceneUtil"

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

  public onSaveEye: Event<void> = new Event<void>()
  public onSummary: Event<void> = new Event<void>()
  public onSwitchVehicle: Event<void> = new Event<void>()
  public onLeaveHeight: Event<void> = new Event<void>()

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private onStart(): void {
    this.bind(this.saveEyeButton, () => this.onSaveEye.invoke())
    this.bind(this.summaryButton, () => this.onSummary.invoke())
    this.bind(this.switchCornerButton, () => this.onSwitchVehicle.invoke())
    this.bind(this.leaveHeightButton, () => this.onLeaveHeight.invoke())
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

  /** The row under the tag (local to FrontFace): "Leave my height here" and "Summary" centres, scaled with the tag. */
  placeButtonRow(leavePos: vec3, summaryPos: vec3, scale: number): void {
    const st = this.summaryButton.getTransform()
    st.setLocalPosition(summaryPos)
    st.setLocalScale(vec3.one().uniformScale(scale))
    if (!isNull(this.leaveHeightButton)) {
      const lt = this.leaveHeightButton.getTransform()
      lt.setLocalPosition(leavePos)
      lt.setLocalScale(vec3.one().uniformScale(scale))
    }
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
