/** LEAF index for Over the Bonnet: one scenario per done criterion, plus a reach check. */
import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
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

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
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
  ]
}
