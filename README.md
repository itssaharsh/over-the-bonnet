# Over the Bonnet

**Video (2:35): https://youtu.be/h3CEUO2tc0k**

**Be the toddler, then the driver.** Crouch to a two-year-old's height in front of a life-size pickup and watch the driver's eyes disappear behind the bonnet. Leave a figure your height, sit behind the wheel, and find it gone. It is a walk-round lesson, done once, for anyone about to drive something taller than they are used to, and for parents of small children around one.

A Spectacles Lens for parents and for anyone who drives something tall. A driver cannot see what stands close in front of a high bonnet (hood). One published test of 15 vehicles measured front blind zones from about 1 m for a small sports car to as much as 15 feet, about four and a half metres, for a full-size pickup, in a report headed "The victims are often children, experts say" (Source 4).

With the Lens you stand in front of a vehicle and crouch to a two-year-old's height, and it shows whether your own head is hidden from the driver's seat. Then you leave a child-sized figure standing at that height, sit in the seat, and look for it. One person plays the child and then the driver, alone. Testers measure this zone with a driver in the seat, a traffic cone in front and a tape measure (Source 2); here you are the cone, and the answer is for your own height where you stand.

| Crouch: the driver's eyes go | Sit: nothing over the bonnet. Hold: the child was there | One pinch: same child, other vehicle |
|---|---|---|
| ![I sink to a two-year-old's height and the driver's eyes drop behind the bonnet as the tag turns HIDDEN](devpost/images/demo-1-crouch.gif) | ![From the driver's seat the bonnet shows nothing; holding one button turns it see-through and the figure is standing there](devpost/images/demo-2-seat-reveal.gif) | ![Switching to the hatchback with the figure left in place: it turns from HIDDEN to SEEN](devpost/images/demo-3-same-child-other-vehicle.gif) |

*Clips from the [submission video](https://youtu.be/h3CEUO2tc0k): real-time recordings of the Lens Studio preview, driven through the Lens Studio MCP. The magenta rings mark where a pinch or hold was sent; they are added in the edit.*

| | |
|---|---|
| **Real** | The Lens runs in the Lens Studio preview. Every answer comes from one sight-line calculation on three points and the wearer's head; 22 LEAF scenarios and 22 maths checks pass. Built between 29 November and 2 December 2026, inside the submission period. |
| **Stand-in** | Two life-size virtual vehicles built from published figures (sources file). The driver, grille, wheel and dashboard are dressing. |
| **Not built or not tried** | Running on Spectacles; a real vehicle; finding the floor; a mode with no stand-in body. See "Not proven". |

**For judges, by criterion**
- **Design:** one complete loop with a told handover: crouch, leave a figure, go to the yellow ring, look, hold to see through, switch vehicle. Steps under "Try it in the preview"; frames in `devpost/images/`.
- **Technical Implementation:** planned with the Devpost Learn skill pack ([devpost/design-brief.md](devpost/design-brief.md)); built with the CLAD plugin through the Lens Studio MCP (table of skills and tools under "How it was planned and built"); LEAF results under "Tests".
- **Innovation/Idea:** one person plays the child and then the driver, at life size, hands free; testers today use a cone, a tape and a second person (Source 2).
- **Presentation:** the video opens on the crouch and reaches the seat reveal within a minute; who it is for and why are in the first paragraph above.

| Standing 1 m in front: I can see the driver, so the driver can see me | Crouched to a two-year-old's height: the driver's eyes are behind the bonnet |
|---|---|
| ![Standing in front of the large pickup: the driver's head shows over the bonnet and the tag reads SEEN](devpost/images/03b-standing-driver-in-view.jpg) | ![Crouched at 0.87 m: no driver in view, the tag reads HIDDEN from the driver's seat](devpost/images/03-pickup-hidden-age2.jpg) |

*Every image here is a real Lens Studio preview frame. No glasses were used.*

| From the driver's seat: the figure left at 0.87 m is behind the bonnet | Hold "See through the bonnet": it was there all along | A figure left at 1.50 m shows its top 44 cm |
|---|---|---|
| ![From the seat: nothing shows over the bonnet, and the Lens says the 0.87 m figure is hidden](devpost/images/05-from-the-seat-marker-hidden.jpg) | ![From the seat with the bonnet made see-through: a small figure stands 1 m in front](devpost/images/05b-from-the-seat-see-through.jpg) | ![From the seat: the head and shoulders of a 1.50 m figure show above the bonnet edge](devpost/images/06-from-the-seat-tall-marker-seen.jpg) |

**Finding (a model built from published figures, not a measurement of one vehicle):**
- The stand-in called "Large pickup" uses the bonnet height of a model sold in the United States as a mid-size pickup; full-size and heavy-duty pickups are taller. The "Mid-size hatchback" uses the bonnet height of a compact car. Makers' names are in the sources file only.
- **Large pickup:** a standing two-year-old (0.87 m, Source 8) is hidden for about 2.8 m in front of the bonnet edge, and between 2.1 m and 4.7 m across the published driver eye heights (Sources 1, 5, 6).
- **Mid-size hatchback:** a standing two-year-old is never fully hidden. Only lower things are, for example the ground for about 4.3 m (Sources 5, 6, 7).

The source numbers match [devpost/sources.md](devpost/sources.md), which gives each figure as published.

## Try it in the preview

On a real vehicle this is for a parked car with the engine off and nobody at the controls. Here everything runs on stand-ins in the Lens Studio preview.

1. Open `abc.esproj` in Lens Studio 5.23.2 and start the Preview in Interactive mode.
2. Keys: WASD to walk, Q to sink, E to rise, right-drag to look, click to pinch.
3. The large pickup is already in place, with a plain driver at the wheel. Walk forward to about 1 m in front of the bonnet. You can see the driver over the bonnet, and the tag reads SEEN from the driver's seat.
4. Hold Q down to the "age 2" mark on the ruler. The driver's eyes sink behind the bonnet edge at the moment the tag flips to HIDDEN: a line of sight works both ways. The side view shows the same thing from the side, with the answer you came for under it: "a two-year-old is hidden out to 2.8 m". The Lens then says "Next: pinch Leave my height here."
5. Pinch **Leave my height here**. The Lens says "Left here. Step back to see it." Step back: a plain figure as tall as your head stands there with its own answer beside it, "0.87 m, HIDDEN from the driver's seat", and your own tag is headed "You:". The Lens then says "Now go to the driver's seat: the yellow ring.", and a yellow ring marks the driver's eyes.
6. Walk forward through the stand-in to the yellow ring and look ahead from it. You are behind the wheel and dashboard, looking down a bonnet with nothing showing over it, and the line above the edge says the figure is hidden. Press and hold **Hold to see through the bonnet**: the bonnet alone turns see-through and the figure is standing there, 1 m beyond the edge, with a green line where a two-year-old would first show, 2.8 m out. The dashboard and wheel stay solid in front of it. Let go and the bonnet is solid again.
7. Go back, stand at full height, pinch **Leave my height here** again, and return to the seat. The top of the figure now shows.
8. Back in front, at the age-2 height, walk away with S. The tag flips to SEEN about 2.8 m from the edge.
9. Back in front with a figure left, pinch **Switch vehicle**. You and the figure stay where you are; the mid-size hatchback takes the pickup's place, and the same figure now reads "SEEN, top 29 cm". Its driver sits lower: go to the yellow ring again to see the child's head over the bonnet.
10. Drag a bonnet-edge handle, and pinch **Summary**.

## How it was planned and built

- Plan: the Devpost Learn skill pack (its plan-lens skill, in `.agents/skills/plan-lens/`) produced [devpost/design-brief.md](devpost/design-brief.md) (approved; later approved changes are listed at its end). Every number's source is in [devpost/sources.md](devpost/sources.md).
- Build: one person with a coding agent, using Snap's CLAD plugin (ls-clad 1.1.0) and the Lens Studio MCP server. Scene edits, compiles, camera moves, hand simulation, captures and LEAF runs all went through the MCP.
- Interaction: Spectacles Interaction Kit and UI Kit.
- CLAD skills used, as named in the plugin, and the Lens Studio MCP tools they called:

| CLAD skill | What it was used for here | MCP tools it called | Where the result is |
|---|---|---|---|
| `specs-project-init`, `specs-leaf-install-packages` | Check the Specs template project; install LEAF 2.0.2 after LEAF 4.0 failed to compile against the template's Interaction Kit | `ExecuteEditorCode`, `RecompileTypeScriptTool` | `Packages/`, `Assets/Tests/LeafIndex.ts` |
| `specs-build-ui`, `editor-api` | Scene-authored buttons, plates and labels; wiring every script input; the Lens name | `scene-graphql`, `asset-graphql`, `ExecuteEditorCode` | `Assets/Scene.scene`, `Assets/Scripts/*UI.ts` |
| `verify-preview`, `specs-preview-interaction` | The look-and-fix loop after every change: move the head, pinch and drag, read the runtime scene, read the console | `MovePreviewCamera`, `PreviewInteractTool`, `InjectPreviewGesture`, `QueryRuntimeSceneTool`, `RunAndCollectLogsTool`, `PreviewPanelTool` | `devpost/images/` (every frame is a preview capture) |
| `specs-leaf-write-scenarios`, `specs-leaf-run-in-preview` | One scenario per done criterion and per bug; every run on the final build of its round | `list_leaf_scenarios`, `run_leaf_scenario` | `Assets/Tests/`, `tests/leaf-results.md` |

  One example of that loop: `run_leaf_scenario` on the handle-drag scenario failed once; twenty counted runs through the MCP gave 4 of 10, then a per-frame log of the handle showed it swinging away from the hand at low frame rates; after the fix it was 10 of 10.
- Pre-existing work: the project started from Lens Studio's Specs Base Template, with its Spectacles Interaction Kit 0.18 and Spectacles UI Kit packages, plus the LEAF 2.0.2 package for the tests. Nothing else existed before the submission period: every file in `Assets/Scripts/`, `Assets/Tests/`, `Assets/OverTheBonnet/`, `tests/`, `tools/` and `devpost/` was written for this entry, from 29 November 2026.
- Video: real-time screen recordings of the Lens Studio preview while the camera, pinches and a handle drag were sent through the MCP. The narration is a synthetic voice: Piper `en_US-ljspeech-high`, trained on the LJ Speech dataset, which its model card lists as public domain.
- The driver's eyes going out of sight as you crouch is not scripted either: from the front the bonnet is solid, and the driver, the eye point and the line behind the edge are simply hidden by it. A LEAF scenario checks that the straight line from your head to the driver's eye is blocked by the drawn bonnet exactly when the tag reads HIDDEN.
- The grille, lamps, bumper, mirrors, windscreen frame, pillars, dashboard strip and wheel rim are dressing made from primitives. They are not part of the sight-line model.
- The figure is hidden by the bonnet itself (the depth buffer), not by a script. The sentence above the edge comes from the same sight-line calculation as the tag. "See through the bonnet" only swaps the bonnet's material while it is held, and says "Not what the driver sees".

## Tests

LEAF 2.0.2 scenarios in `Assets/Tests/`, run one at a time in the preview on the current build (Run 14, 2 December). 22 of 22 pass, all at the first attempt.

| Scenario | What it checks | Result |
|---|---|---|
| 1 | Large pickup in place; switching swaps the vehicle | pass |
| 2 | Save my eye | pass |
| 3 | Crouching flips SEEN to HIDDEN, rising flips it back | pass |
| 4 | Backing away flips at the my-height mark (282 cm) | pass |
| 5 | Stepping sideways at 0.87 m: still HIDDEN 1.10 m from the centre, "NOT CHECKED HERE" at 1.60 m, a real answer again in front | pass |
| 6 | Hatchback flips only below the sight line (57.6 cm at 1 m) | pass |
| 7 | Dragging a handle updates the line, strip and numbers | pass |
| 8 | Summary numbers | pass |
| 9 | From the seat: the 0.87 m figure hidden, the 1.50 m figure's top seen; the figure measures 87.1 cm and 150.0 cm | pass |
| 10 | First launch, no pinch: crouching in front shows HIDDEN | pass |
| Reach | LEAF's simulated arm reaches **Leave my height here** (crouched) and **Summary** (standing) | pass |
| Bug: handle limits | A dragged handle stops at sensible limits (it could go under the floor or above the eye) | pass |
| Bug: "no end" text | An edge above the eye reads "hidden at any distance" | pass |
| Bug: save eye again | Save my eye can be used a second time | pass |
| Bug: seat after a drag | From the seat, the sentence and the picture agree after the edge is dragged | pass |
| See through the bonnet | In the seat, holding the button makes the bonnet see-through and shows a hint; letting go makes it solid; the sentence never changes | pass |
| The figure's own answer | From in front, the figure's plate reads HIDDEN at 0.87 m and SEEN with "top 44 cm" at 1.50 m, and follows a dragged edge or a saved eye; the wearer's tag is headed "You:"; from the seat the plate is off | pass |
| The driver's eyes out of sight | The line from the wearer's head to the driver's eye is blocked by the drawn bonnet exactly when the tag reads HIDDEN: both vehicles, 1 m and 2.5 m, a dragged edge, a saved eye, 50 cm to the side | pass |
| The handover | After the pinch: "Left here. Step back to see it."; a step back: "Now go to the driver's seat: the yellow ring." and a ring at the driver's eyes; in the seat both go, the wheel is centred on the eye and the dashboard is drawn; Start again clears everything | pass |
| Switch in place | With a 0.87 m figure 1 m in front: HIDDEN on the pickup; one pinch of Switch vehicle, wearer and figure unmoved, and it reads SEEN with the top 29 cm on the hatchback; from the hatchback's seat the sentence says its top shows; switching back from the seat says hidden | pass |
| Hand lost mid-pinch | A press whose hand leaves the view is not counted; a hint shows; retry works | pass |
| Hand lost mid-drag | The handle stays where it was last validly held; a hint shows; retry works | pass |

Scenarios 1 to 10 are done criteria 1 to 10 in the design brief (eight written before the build, 9 and 10 added on 29 November); criteria 11 to 15, added on 1 and 2 December, are the see-through scenario, the figure's own answer, the driver's eyes going out of sight, the handover and switching in place. So: eight criteria before the build, seven added later, each dated in the brief. The bugs came from a sweep of every path with the console read after each, and from reviews by AI agents that I ran as mock judges (the seat view after a drag: the sentence said a marker was hidden while its top showed). In Run 3 the reach check failed; the cause was in the test (the first reach of a newly made simulated arm fails on any button), not in the Lens.

Scenario 5 follows done criterion 5 as rewritten on 1 December. The tag reads SEEN or HIDDEN wherever the driver's line of sight to your head crosses the bonnet's front edge. Where that line passes beside the end of the edge, it reads "NOT CHECKED HERE", because the vehicle's sides are not modelled and a SEEN there would be a false all-clear. The maths test checks this boundary at 16,920 head positions.

Two scenarios had failed now and then in earlier runs, so each was run ten times at normal preview speed and ten times with the preview slowed (300 ms of extra work a frame):

| Scenario | Normal | Slowed |
|---|---|---|
| Handle drag, Lens and test as they were | 4 of 10 | 0 of 10 |
| Handle drag, Lens fixed | 10 of 10 | 0 of 10 |
| Handle drag, Lens fixed and the test waits for the handle to settle | 10 of 10 | 10 of 10 |
| Hand lost mid-pinch, test as it was | 0 of 10 | 0 of 10 |
| Hand lost mid-pinch, test fixed | 10 of 10 | 10 of 10 |

The handle drag was a real fault in the Lens: at low frame rates the Interaction Kit's smoothing of a far drag overshoots, so a held handle swung along the hand's ray while the hand stood still. The handle now follows the hand's own point. The test also allowed a fixed 600 ms, too short for a slow preview. The lost-hand failures were the test's alone: LEAF's idle left hand was still in view, and the Lens rightly asks for a hand only when neither is tracked. Full log of all fourteen runs: [tests/leaf-results.md](tests/leaf-results.md).

To run them: tick the `TestTools` object on in the Scene Hierarchy (it is off in the shipped Lens, so no test code runs for a user), then use the LEAF panel.

Maths test, outside Lens Studio (22 checks pass):

```
node --test tests/sightline.test.mjs
```

## Where the numbers come from

Every vehicle number lives in `Assets/Scripts/VehicleConfig.ts` with its source number; a check script (`python3 tests/check_config.py`) fails if any other script repeats one. Bonnet heights are published (Sources 1, 7). Eye heights (Source 6) and the eye-to-edge distance (Source 5) are typical values for a class of vehicle, not either vehicle's own seat, so the Lens shows a range across the published eye heights beside each headline distance. See [devpost/sources.md](devpost/sources.md).

## Not proven

- No person other than me has tried it. Every "review" mentioned here or in `devpost/` was run by AI agents acting as judges, not by people.
- It has never run on Spectacles. Carrying the saved eye point from the seat to the bonnet depends on tracking that the preview makes perfect.
- Real hands are untested. The reach and lost-hand checks use LEAF's simulated arm in the preview.
- The Lens size and its frame rate on Spectacles were not measured. `Assets/` is 2.3 MB and `Packages/` 4.1 MB on disk; the limit for a Spectacles Lens is 25 MB.
- The hidden distances model a class of vehicle; they do not measure one. No source found gives a measured front blind zone together with the same vehicle's bonnet and eye heights, so there is no like-for-like check. Against published class figures the model sits above one tester's range (1.5 to 3.0 m for most SUVs, minivans and pickups with a 29-inch cone, where the model gives 4.2 m) and inside another's (up to 4.6 m for a full-size pickup). It may overstate the distance for a typical vehicle; the likely causes are in [devpost/sources.md](devpost/sources.md).
- Sources 6 and 10 were opened once and could not be downloaded a second time to re-check the quoted words.
- The range beside each distance is not a statistical interval. It is the distance worked out at three published eye heights for the class (a 15th percentile, a mean, and the mean of another study), and it covers eye height only. The eye-to-edge distance is fixed at 8 feet, which Source 5 gives as an upper limit, so every distance here is the long end.
- "Your head" is the height of the glasses, which sit at the eyes. The top of a real head is higher, so close to the line a head the Lens calls hidden may show its top.
- The eye point sits on the vehicle's centreline, not offset to a driver's seat. The model is a side-on section and ignores that offset. The vehicle's sides, wings and pillars are not modelled either.
- The floor is taken as 1.50 m below where the head starts, which is how the Lens Studio preview begins. Finding the floor on glasses is not built.
- The white ruler reads weakly against the solid bonnet face (3.1 to 3.8:1, and 2.3 to 2.6:1 over a grille bar).
- The plates behind the text are dark, and a Spectacles display adds light: on glasses a dark plate will not darken what is behind it. The contrast figures here were measured in the preview's grey room only.
- It is geometry, not a safety system. It does not replace looking.

## File map

- `Assets/Scripts/`: `OverTheBonnetMain.ts` (flow), `SightLine.ts` (all maths, no Lens Studio imports), `VehicleConfig.ts`, `StandInBuilder.ts`, `OverlayVisuals.ts`, `SideViewDiagram.ts`, `BonnetControlsUI.ts`, `BonnetLabelsUI.ts`, `SummaryCardUI.ts`, `SceneUtil.ts`, `LensDefaults.ts`
- `Assets/Tests/`: `LeafIndex.ts`, `OtbC1`–`OtbC10` scenarios, `OtbReachIK.ts`, four `OtbBug*` and two `OtbHandLost*` scenarios, `OtbSeatSeeThrough.ts`, `OtbFigureAnswer.ts`, `OtbDriverOutOfSight.ts`, `OtbHandover.ts`, `OtbSwitchInPlace.ts`, `OtbLeafHelpers.ts`
- `tests/`: `sightline.test.mjs` (Node maths test), `check_config.py` (one config file holds the numbers), `leaf-results.md` (the fourteen LEAF runs)
- `devpost/`: brief, sources, description, `images/` (twenty preview frames)
- `tools/make_icon.py`: draws the Lens icon from plain shapes
