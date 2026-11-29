/**
 * BonnetControlsUI — the two pinch buttons that live on the stand-in vehicle.
 *
 * Owns: "Save my eye" (inside the vehicle, in front of the driver's seat) and
 * "Summary" (on the bonnet's front face), both UI Kit buttons authored in the
 * scene. Emits onSaveEye and onSummary. Visibility is decided by the main
 * controller.
 */
import {RectangleButton} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/RectangleButton"
import Event from "SpectaclesInteractionKit.lspkg/Utils/Event"

@component
export class BonnetControlsUI extends BaseScriptComponent {
  @input
  saveEyeButton: SceneObject

  @input
  summaryButton: SceneObject

  public onSaveEye: Event<void> = new Event<void>()
  public onSummary: Event<void> = new Event<void>()

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private onStart(): void {
    this.bind(this.saveEyeButton, () => this.onSaveEye.invoke())
    this.bind(this.summaryButton, () => this.onSummary.invoke())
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
    button.onTriggerUp.add(() => fn())
  }

  setSaveEyeVisible(on: boolean): void {
    if (this.saveEyeButton.enabled !== on) {
      this.saveEyeButton.enabled = on
    }
  }

  /** World pose of the Save my eye button (in front of the driver's seat, facing the driver). */
  placeSaveEye(pos: vec3, rot: quat): void {
    const t = this.saveEyeButton.getTransform()
    t.setWorldPosition(pos)
    t.setWorldRotation(rot)
  }

  isSaveEyeVisible(): boolean {
    return this.saveEyeButton.enabled
  }

  /** Summary button pose on the front face (local to FrontFace), under the tag. */
  placeSummary(localPos: vec3): void {
    this.summaryButton.getTransform().setLocalPosition(localPos)
  }

  setSummaryVisible(on: boolean): void {
    if (this.summaryButton.enabled !== on) {
      this.summaryButton.enabled = on
    }
  }
}
