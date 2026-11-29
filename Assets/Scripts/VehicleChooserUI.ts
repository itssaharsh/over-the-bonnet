/**
 * VehicleChooserUI — the two big vehicle buttons, "Tall pickup" and "Hatchback".
 *
 * Owns: the ChooserPanel (a UI Kit Frame with a title, the two buttons and a
 * short note), shown at the start about 1 m in front of the wearer and again
 * from the summary card. Script lives on the VehicleChooser host and toggles
 * the panel child. Emits onChoose with the vehicle id.
 */
import {RectangleButton} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/RectangleButton"
import Event from "SpectaclesInteractionKit.lspkg/Utils/Event"

@component
export class VehicleChooserUI extends BaseScriptComponent {
  @input
  panel: SceneObject

  @input
  tallPickupButton: SceneObject

  @input
  hatchbackButton: SceneObject

  /** "tallPickup" or "hatchback". */
  public onChoose: Event<string> = new Event<string>()

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private onStart(): void {
    this.bind(this.tallPickupButton, "tallPickup")
    this.bind(this.hatchbackButton, "hatchback")
  }

  private bind(obj: SceneObject, id: string): void {
    if (isNull(obj)) {
      print("[OverTheBonnet] VehicleChooserUI: a button is not wired")
      return
    }
    const button = obj.getComponent(RectangleButton.getTypeName()) as RectangleButton
    if (!button) {
      print("[OverTheBonnet] VehicleChooserUI: no UI Kit button on " + obj.name)
      return
    }
    button.onTriggerUp.add(() => this.onChoose.invoke(id))
  }

  /** Show the panel at a world pose (facing the wearer). */
  showAt(pos: vec3, rot: quat): void {
    const t = this.getSceneObject().getTransform()
    t.setWorldPosition(pos)
    t.setWorldRotation(rot)
    this.panel.enabled = true
  }

  hide(): void {
    this.panel.enabled = false
  }

  isShown(): boolean {
    return this.panel.enabled
  }
}
