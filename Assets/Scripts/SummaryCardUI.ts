/**
 * SummaryCardUI — the summary card beside the bonnet's front.
 *
 * Owns: the SummaryPanel (a UI Kit Frame about 40 cm wide) with its title, the
 * two-year-old's distance first and largest (SummaryHeadline), the other rows of hidden distances, the "Switch vehicle" and "Start again" buttons, and
 * the Frame's own close button (so the card can be dismissed even when it sits
 * in front of the Summary button). Script lives on the SummaryCard host and toggles the panel child.
 * Emits onSwitchVehicle and onStartAgain. Content is pushed by the main
 * controller (worked out live from the current points).
 */
import {RectangleButton} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/RectangleButton"
import {Frame} from "SpectaclesUIKit.lspkg/Scripts/Components/Frame/Frame"
import Event from "SpectaclesInteractionKit.lspkg/Utils/Event"
import {LENS, LENS_VERSION} from "./LensDefaults"
import {findDescendant, pressStillValid} from "./SceneUtil"

/** Pinch collider a little bigger than the visual (colliderScale), as the Spectacles guidance asks. */
function enlargeCollider(button: {size: vec3; colliderSize: vec3; colliderFitElement: boolean}): void {
  const sz = button.size
  button.colliderSize = new vec3(sz.x * LENS.colliderScale, sz.y * LENS.colliderScale, sz.z)
  button.colliderFitElement = false
}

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

  /** The two-year-old's two lines, above rowsText. */
  private headline: Text | null = null

  onAwake() {
    const o = findDescendant(this.panel, "SummaryHeadline")
    this.headline = o ? (o.getComponent("Component.Text") as Text) : null
    if (!this.headline) {
      print("[OverTheBonnet] SummaryCardUI: no SummaryHeadline")
    }
    this.fit(this.headline, LENS.summaryHeadlineTop, LENS.summaryHeadlineBottom)
    this.fit(this.rowsText, LENS.summaryRowsTop, LENS.summaryRowsBottom)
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
        // The Frame's own close button is 3.3 cm (1.9 degrees at the card's 97 cm): a quarter bigger, past 2 degrees.
        close.getSceneObject().getTransform().setLocalScale(vec3.one().uniformScale(1.25))
        enlargeCollider(close)
      }
    })
  }

  /** A text's box between these heights on the card, as wide as it was authored (it fills the box). */
  private fit(text: Text | null, top: number, bottom: number): void {
    if (!text) {
      return
    }
    const r = text.layoutRect
    text.layoutRect = Rect.create(r.left, r.right, (bottom - top) / 2, (top - bottom) / 2)
    const t = text.getSceneObject().getTransform()
    const p = t.getLocalPosition()
    t.setLocalPosition(new vec3(p.x, (top + bottom) / 2, p.z))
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
    button.onTriggerUp.add((e) => {
      // A hand lost mid-pinch does not complete the press (the last good state is kept).
      if (!pressStillValid(e.interactor.inputType)) {
        print(`[OverTheBonnet] ${obj.name}: press not counted, the hand was lost`)
        return
      }
      fn()
    })
    enlargeCollider(button)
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

  /** headline: the two-year-old's lines, first and largest. */
  setContent(title: string, rows: string[], headline: string = ""): void {
    this.titleText.text = title
    if (this.headline) {
      this.headline.text = headline
    }
    // The Lens version, small, at the end of the last line (LensDefaults.LENS_VERSION).
    const lines = rows.slice()
    if (lines.length > 0) {
      lines[lines.length - 1] = `${lines[lines.length - 1]}      v${LENS_VERSION}`
    }
    this.rowsText.text = lines.join("\n")
  }

  getRowsText(): string {
    return this.rowsText.text
  }
}
