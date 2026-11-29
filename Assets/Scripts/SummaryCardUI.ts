/**
 * SummaryCardUI — the summary card beside the bonnet's front.
 *
 * Owns: the SummaryPanel (a UI Kit Frame about 40 cm wide) with its title, the
 * rows of hidden distances, the "Switch vehicle" and "Start again" buttons, and
 * the Frame's own close button (so the card can be dismissed even when it sits
 * in front of the Summary button). Script lives on the SummaryCard host and toggles the panel child.
 * Emits onSwitchVehicle and onStartAgain. Content is pushed by the main
 * controller (worked out live from the current points).
 */
import {RectangleButton} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/RectangleButton"
import {Frame} from "SpectaclesUIKit.lspkg/Scripts/Components/Frame/Frame"
import Event from "SpectaclesInteractionKit.lspkg/Utils/Event"

@component
export class SummaryCardUI extends BaseScriptComponent {
  @input
  panel: SceneObject

  @input
  titleText: Text

  @input
  rowsText: Text

  @input
  switchVehicleButton: SceneObject

  @input
  startAgainButton: SceneObject

  public onSwitchVehicle: Event<void> = new Event<void>()
  public onStartAgain: Event<void> = new Event<void>()

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private onStart(): void {
    this.bind(this.switchVehicleButton, () => this.onSwitchVehicle.invoke())
    this.bind(this.startAgainButton, () => this.onStartAgain.invoke())
    const frame = this.panel.getComponent(Frame.getTypeName()) as Frame
    if (!frame) {
      print("[OverTheBonnet] SummaryCardUI: no UI Kit Frame on " + this.panel.name)
      return
    }
    frame.onInitialized.add(() => {
      const close = frame.closeButton
      if (close) {
        close.onTriggerUp.add(() => this.hide())
      }
    })
  }

  private bind(obj: SceneObject, fn: () => void): void {
    if (isNull(obj)) {
      print("[OverTheBonnet] SummaryCardUI: a button is not wired")
      return
    }
    const button = obj.getComponent(RectangleButton.getTypeName()) as RectangleButton
    if (!button) {
      print("[OverTheBonnet] SummaryCardUI: no UI Kit button on " + obj.name)
      return
    }
    button.onTriggerUp.add(() => fn())
  }

  showAt(pos: vec3, rot: quat): void {
    const t = this.getSceneObject().getTransform()
    t.setWorldPosition(pos)
    t.setWorldRotation(rot)
    this.panel.enabled = true
  }

  hide(): void {
    this.panel.enabled = false
  }

  isOpen(): boolean {
    return this.panel.enabled
  }

  setContent(title: string, rows: string[]): void {
    this.titleText.text = title
    this.rowsText.text = rows.join("\n")
  }

  getRowsText(): string {
    return this.rowsText.text
  }
}
