/** LEAF index for Over the Bonnet: one scenario per done criterion, a reach check, one per bug fixed in sessions 5 and 6, two for a hand lost mid-pinch and mid-drag, one for "Hold to see through the bonnet", one for the figure's own answer, one for the driver going out of sight, one for the handover to the seat and one for switching the vehicle in place. */
import {DefaultScenarioManager} from "Leaf.lspkg/Scenarios/scenario/manager/DefaultLeafScenarioManager"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {OtbC1ChooseAndSwap} from "./OtbC1ChooseAndSwap"
import {OtbC2SaveEye} from "./OtbC2SaveEye"
import {OtbC3CrouchFlip} from "./OtbC3CrouchFlip"
import {OtbC4BackAway} from "./OtbC4BackAway"
import {OtbC5StepPastEnd} from "./OtbC5StepPastEnd"
import {OtbC6Hatchback} from "./OtbC6Hatchback"
import {OtbC7DragHandle} from "./OtbC7DragHandle"
import {OtbC8Summary} from "./OtbC8Summary"
import {OtbC9SeatReturn} from "./OtbC9SeatReturn"
import {OtbC10FirstLaunch} from "./OtbC10FirstLaunch"
import {OtbReachIK} from "./OtbReachIK"
import {OtbBugHandleLimits} from "./OtbBugHandleLimits"
import {OtbBugNoEndText} from "./OtbBugNoEndText"
import {OtbBugSaveEyeAgain} from "./OtbBugSaveEyeAgain"
import {OtbBugSeatAfterDrag} from "./OtbBugSeatAfterDrag"
import {OtbDriverOutOfSight} from "./OtbDriverOutOfSight"
import {OtbFigureAnswer} from "./OtbFigureAnswer"
import {OtbHandLostDrag} from "./OtbHandLostDrag"
import {OtbHandLostPinch} from "./OtbHandLostPinch"
import {OtbHandover} from "./OtbHandover"
import {OtbSeatSeeThrough} from "./OtbSeatSeeThrough"
import {OtbSwitchInPlace} from "./OtbSwitchInPlace"

/**
 * The scenarios register in onAwake (the same call LEAF's @scenariosIndex
 * decorator makes when the class loads), so they register only while this
 * object is enabled: switch on the TestTools root to run the tests; with it off
 * (the shipped state) LEAF registers nothing and logs nothing.
 */
@component
export class LeafIndex extends BaseScriptComponent {
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "otb-c1-pickup-and-swap", typename: OtbC1ChooseAndSwap.getTypeName()},
    {id: "otb-c2-save-eye", typename: OtbC2SaveEye.getTypeName()},
    {id: "otb-c3-crouch-flip", typename: OtbC3CrouchFlip.getTypeName()},
    {id: "otb-c4-back-away-282", typename: OtbC4BackAway.getTypeName()},
    {id: "otb-c5-step-past-end", typename: OtbC5StepPastEnd.getTypeName()},
    {id: "otb-c6-hatchback-57-6", typename: OtbC6Hatchback.getTypeName()},
    {id: "otb-c7-drag-handle", typename: OtbC7DragHandle.getTypeName()},
    {id: "otb-c8-summary", typename: OtbC8Summary.getTypeName()},
    {id: "otb-c9-seat-return", typename: OtbC9SeatReturn.getTypeName()},
    {id: "otb-c10-first-launch", typename: OtbC10FirstLaunch.getTypeName()},
    {id: "otb-reach-ik", typename: OtbReachIK.getTypeName()},
    {id: "otb-bug-handle-limits", typename: OtbBugHandleLimits.getTypeName()},
    {id: "otb-bug-no-end-text", typename: OtbBugNoEndText.getTypeName()},
    {id: "otb-bug-save-eye-again", typename: OtbBugSaveEyeAgain.getTypeName()},
    {id: "otb-bug-seat-after-drag", typename: OtbBugSeatAfterDrag.getTypeName()},
    {id: "otb-hand-lost-pinch", typename: OtbHandLostPinch.getTypeName()},
    {id: "otb-hand-lost-drag", typename: OtbHandLostDrag.getTypeName()},
    {id: "otb-seat-see-through", typename: OtbSeatSeeThrough.getTypeName()},
    {id: "otb-figure-answer", typename: OtbFigureAnswer.getTypeName()},
    {id: "otb-driver-out-of-sight", typename: OtbDriverOutOfSight.getTypeName()},
    {id: "otb-handover", typename: OtbHandover.getTypeName()},
    {id: "otb-switch-in-place", typename: OtbSwitchInPlace.getTypeName()},
  ]

  onAwake() {
    const manager = DefaultScenarioManager.getInstance()
    for (const metadata of LeafIndex.scenariosIndex) {
      manager.registerScenario(metadata)
    }
  }
}
