# LEAF results: Over the Bonnet (preview, 29 Nov 2026)

Setup: LEAF 2.0.2 (`Leaf.lspkg`, built for SpectaclesInteractionKit 2.0.0 = this project's SIK 0.18 code), Lens Studio 5.23.2, global "[ChatTool] LEAF Plugin" 5.23.0 panel. Scenarios in `Assets/Tests/` (moved from `tests/leaf/`), registered by `Assets/Tests/LeafIndex.ts` on a root scene object `LeafIndex`. Run with `run_leaf_scenario` (target: preview), one at a time, each after a Lens reset by LEAF. Pass/fail below is the Lens-side `DefaultLeafScenarioManager` line (the authoritative one), with its run time.

## Run 1 (15:46 to 16:11 IST, Lens Studio log times; build as of step 5)

| Scenario | Done criterion | Result | Lens-side line (time, duration) | What it asserts |
|---|---|---|---|---|
| otb-c1-choose-and-swap | 1 | pass | 15:46:59 PASSED, 9.0 s | Chooser shown and no stand-in at start; pinching Tall pickup shows the pickup stand-in (not the hatchback), eye marker and edge line on, eye label = "driver's eye 140.2 cm [6]" and edge label = "bonnet edge 115.6 cm [1]" (built from VehicleConfig), chooser hidden; Summary -> Switch vehicle -> Hatchback swaps to the hatchback with "driver's eye 117.3 cm [6]" / "bonnet edge 75.0 cm [7]". |
| otb-c2-save-eye | 2 | pass | 15:48:50 PASSED, 4.3 s | Save my eye hidden until the head is in the seat; with the head 6 cm right, 8.2 cm below and 5.8 cm ahead of the published eye point it shows; pinching it saves the eye, the eye marker is at the head (within 0.1 cm), the label reads "driver's eye 132.0 cm (set by you)", and the button hides. |
| otb-c3-crouch-flip | 3 | pass | 15:51:06 PASSED, 23.1 s | 1 m in front at 150 cm: tag shown, SEEN, numbers "your head 150.0 cm / hidden below 105.5 cm here / [1, 5, 6]"; sinking 1 cm a frame to 87.1 cm (holding Q): flips to HIDDEN between 104.4 and 105.6 cm, ends HIDDEN, the sight line's height at the head is above the head, the sight line is drawn; rising to 120 cm: SEEN. |
| otb-c4-back-away-282 | 4 | pass | 15:53:39 PASSED, 40.6 s | At 87.1 cm, 1 m in front: HIDDEN; my-height label "your height now first shows here / 282 cm from the edge [1, 5, 6]" and the mark 282.45 cm from the edge (to 0 decimals); backing away 1 cm a frame from 100 cm, the first SEEN is at 283 cm (HIDDEN at 282). |
| otb-c5-step-past-end | 5 | pass | 15:55:47 PASSED, 11.6 s | At 87.1 cm, 1 m in front: HIDDEN; stepping sideways 5 cm a frame to 1 m past the right end: SEEN, numbers "your head 87.1 cm / past the bonnet's end: / nothing here is hidden". |
| otb-c6-hatchback-57-6 | 6 | pass | 15:58:01 PASSED, 13.1 s (MCP call timed out at 120 s, see note); rerun 16:00:33 PASSED, 13.0 s (MCP: succeeded) | Hatchback, 1 m in front at 87.1 cm: SEEN, "your head 87.1 cm / hidden below 57.6 cm here / [5, 6, 7]"; never HIDDEN while sinking to 57.7 cm; HIDDEN at 57.5 cm. |
| otb-c7-drag-handle | 7 | pass | 16:02:43 PASSED, 9.5 s | Head 87.1 cm, 1 m in front, 60 cm right; edge label "bonnet edge 115.6 cm [1]", edge not set by you; LEAF drags the right handle up 10 cm: edge set by you, edge label contains "(set by you)", sight-line height at the head went up, the hidden strip's far corner moved, tag numbers changed and contain "edge set by you"; dragging 20 cm down lowers the line again. |
| otb-c8-summary | 8 | pass | 16:04:51 PASSED, 13.6 s | Summary opens the card; pickup rows contain "the ground: 1,146 cm [1, 5, 6]", "a 30 cm thing: 848 cm [1, 5, 6]", "a 50 cm thing: 650 cm [1, 5, 6]", "a standing two-year-old [8]: 282 cm [1, 5, 6]"; Summary again hides it; Switch vehicle -> Hatchback -> Summary: "432 cm [5, 6, 7]", "259 cm [5, 6, 7]", "144 cm [5, 6, 7]", "never fully hidden"; Start again hides the card and shows the chooser. |
| otb-reach-ik | reach check (no criterion) | fail, then pass after a fix | 16:07:08 FAILED, 12.5 s: `Error: [IK right] ray failed to converge on "TallPickupButton"`; after the fix 16:11:23 PASSED, 6.7 s | An inverse-kinematics arm and head (Bitmoji avatar) reach for and pinch the Tall pickup button from the start pose the way a standing wearer would; the pickup stand-in then shows. |

Notes
- The IK failure was a real Lens issue: after Start again the chooser re-placed itself in front of the head every frame for 10 frames, so when the IK head turned toward the button inside that window the panel (and the button) moved with it and the arm's ray never converged. Fixed in `OverTheBonnetMain.ts`: that settle window now runs only at Lens start; Start again places the chooser once (it still re-centres if it ends up more than 16 degrees off the view). Rerun passed.
- Every run spends ~105-115 s in the LEAF plugin between "Running scenario" and the Lens-side RUNS line. With a 120 s timeout, C6 passed Lens-side 5 s after the MCP call had given up; reruns used 300 s.
- No criterion is without a test; criteria 1-8 each have one scenario. Scenarios drive the head the way WASD / Q / E do (camera DeviceTracking off, camera moved) and pinch / drag through LEAF's DefaultLeafInteractor; only otb-reach-ik uses a simulated arm.

## Run 2 (17:08 to 17:19 IST, Lens Studio log times; build after session 3 steps 1 to 3)

Build under test: the live side view on the bonnet front (`SideView` under `StateTag`, `SideViewDiagram.ts`, `SightLine.sideView()`), the tag moved to the right of where the sight line crosses the front face (`OverTheBonnetMain.layoutFront`), narrower tag text boxes, the age label kept at most its authored size, and the restyled stand-ins (windscreen panes, cab / glass materials). Same scenarios as Run 1, unchanged; same plugin, target preview, one at a time, `__leaf__timeout_secs` 300 for each.

| Scenario | Done criterion | Result | Lens-side line (time, duration) |
|---|---|---|---|
| otb-c1-choose-and-swap | 1 | pass (2nd attempt) | 1st attempt: 17:08:46 RUNS, then three Lens resets at 17:08:49 and no PASSED/FAILED line; the MCP call timed out at 300 s. 2nd attempt: 17:14:42 PASSED, 5.3 s |
| otb-c2-save-eye | 2 | pass | 17:15:05 PASSED, 3.6 s |
| otb-c3-crouch-flip | 3 | pass | 17:15:41 PASSED, 16.8 s |
| otb-c4-back-away-282 | 4 | pass | 17:16:30 PASSED, 27.4 s |
| otb-c5-step-past-end | 5 | pass | 17:16:59 PASSED, 8.3 s |
| otb-c6-hatchback-57-6 | 6 | pass | 17:17:30 PASSED, 7.9 s |
| otb-c7-drag-handle | 7 | pass | 17:18:01 PASSED, 5.8 s |
| otb-c8-summary | 8 | pass | 17:18:32 PASSED, 8.2 s |
| otb-reach-ik | reach check (no criterion) | pass | 17:19:05 PASSED, 7.4 s |

Notes
- Result: 9 of 9 pass; all 8 done criteria pass. No scenario and no Lens code was changed for this run: none failed because of the session-3 changes, and none of the expected strings changed (the tag's words and numbers are the same strings; only their text boxes and place on the bonnet front changed).
- The c1 first attempt was aborted from outside, not failed: at 17:08:46, the same second as the RUNS line, Lens Studio refreshed its login tokens (`OAuthController ... Authorized`), the scene editor rebuilt its scene listener, and the preview Lens reset three times at 17:08:49, killing the run (the skill's "aborted by scene reset" pattern). Rerun once, unchanged: passed.
- The wait between the plugin's "Running scenario" and the Lens-side RUNS line was ~13 to 19 s in this run where I checked it (c1 first attempt, c5 to otb-reach-ik); it was ~105 to 115 s in Run 1.
- After Run 2, three display-only changes were made while recapturing (session 3 step 5): the side view's "you" label is near-white, its shaded region alpha 0.3 -> 0.2, and the ruler's age label moves to the bar's outer side when the tag reaches down to its height (`OverlayVisuals.setRuler`, `Main.placeRuler`). Smoke reruns on that final build: otb-c3-crouch-flip 17:31:44 PASSED, 16.7 s; otb-c5-step-past-end 17:32:15 PASSED, 7.6 s. The other seven were not rerun on it.

## Run 3 (00:06 to 00:17 IST on 30 Nov, Lens Studio log times; final build after session 5 steps 4 to 7)

Build under test: the driver's-seat return (opaque `OTB_BodySolid`, no marker label in the seat view), the step 5 layout (two-line eye and edge labels left of the sight line, smaller front group, 1 m ruler, age label and tick kept off the tag and its buttons, side view "age 2" on the right) and the step 7 tick fix. Scenarios updated for the new words and flow (large pickup in place, corner Switch vehicle, metres, "Source N"); two added: `otb-c9-seat-return` and `otb-c10-first-launch`. Same plugin (LEAF 2.0.2), target preview, one at a time, `__leaf__timeout_secs` 300 for each. The panel's scenario list was stale (old ids) but the Lens registered the new ids (log: `Register scenario: otb-c9-seat-return`, `otb-c10-first-launch`) and `run_leaf_scenario` ran them by id. Lens-side lines from `DefaultLeafScenarioManager`:

| Scenario | Done criterion | Result | Lens-side line (time, duration) |
|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | 00:06:20.508 PASSED: otb-c1-pickup-and-swap (4.927 s) |
| otb-c2-save-eye | 2 | pass | 00:07:06.194 PASSED: otb-c2-save-eye (2.638 s) |
| otb-c3-crouch-flip | 3 | pass | 00:08:14.162 PASSED: otb-c3-crouch-flip (16.289 s) |
| otb-c4-back-away-282 | 4 | pass | 00:09:29.632 PASSED: otb-c4-back-away-282 (28.917 s) |
| otb-c5-step-past-end | 5 | pass | 00:10:27.786 PASSED: otb-c5-step-past-end (7.129 s) |
| otb-c6-hatchback-57-6 | 6 | pass | 00:11:26.842 PASSED: otb-c6-hatchback-57-6 (8.052 s) |
| otb-c7-drag-handle | 7 | pass | 00:12:24.393 PASSED: otb-c7-drag-handle (5.020 s) |
| otb-c8-summary | 8 | pass | 00:13:28.793 PASSED: otb-c8-summary (6.087 s) |
| otb-c9-seat-return | 9 | pass | 00:14:28.349 PASSED: otb-c9-seat-return (6.525 s) |
| otb-c10-first-launch | 10 | pass | 00:15:41.984 PASSED: otb-c10-first-launch (19.268 s) |
| otb-reach-ik | reach check (no criterion) | **fail** | 00:16:52.553 FAILED: otb-reach-ik - Error: [IK right] ray failed to converge on "LeaveHeightButton" (9.689 s) |

Notes
- An earlier pass on the same Lens code (23:45 to 23:53) gave the same eleven results. Between the two I tried a fix for the reach check and took it out again (below), so the final pass above was rerun on the build as it now stands.
- The reach check is open. The inverse-kinematics arm's targeting ray never settles on the button row under the tag. I tried four things: crouched at 87.1 cm with the head on the bonnet face (fails), crouched looking at the button (fails), the Summary button instead (fails: `ray failed to converge on "SummaryButton"`), and standing at 150 cm (fails). The button's own child collider is registered with SIK (descendant colliders are), so that is not it. I also tried holding the front group still while a row button is hovered (the group follows the head). It did not change the result, so I took it out. The same buttons work with LEAF's default interactor (C1, C8, C9 pinch them) and with the preview hand by world position (session 5, steps 4 and 7). Not yet known: whether the IK ray is blocked or mis-aimed by something in this scene (LEAF's IK also adds its own third-person camera), or whether a real hand would have trouble. Worth checking on device.


## Run 4 (02:40 to 03:18 IST on 30 Nov, Lens Studio log times; final build after session 5's hardening pass)

Build under test: the build after the hardening pass of 30 Nov, with
- handle limits; "hidden at any distance" wording; Save my eye again;
- the smaller seat-view Save my eye, off the marker's bearing, and the eye label stepping back in the seat;
- Spectacles fit: colliders 1.12 x visual, 1-degree gaps, a corner button that grows with distance, 8 cm handles, grey backgrounds on floating text, the first line raised;
- lost-hand hint and state keeping;
- `v1.0.0` on the card and in the start log.

Test-only objects under the `TestTools` root, switched on for this run. LEAF 2.0.2, target preview, one scenario at a time, `__leaf__timeout_secs` 300 each. The test helper's look-at now keeps world up (`quat.lookAt`), and the reach check creates its IK body first (cause: a new IK body was used on its first frames, before its model had loaded). Lens-side lines from `DefaultLeafScenarioManager` (no FAILED line, no error, no IK diagnostic summary in the run):

| Scenario | Done criterion / purpose | Result | Lens-side line (time, duration) |
|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | 02:40:27.091 PASSED: otb-c1-pickup-and-swap (7.178 s) |
| otb-c2-save-eye | 2 | pass | 02:42:57.388 PASSED: otb-c2-save-eye (5.187 s) |
| otb-c3-crouch-flip | 3 | pass | 02:45:27.304 PASSED: otb-c3-crouch-flip (19.056 s) |
| otb-c4-back-away-282 | 4 | pass | 02:48:13.216 PASSED: otb-c4-back-away-282 (28.574 s) |
| otb-c5-step-past-end | 5 | pass | 02:50:52.683 PASSED: otb-c5-step-past-end (9.773 s) |
| otb-c6-hatchback-57-6 | 6 | pass | 02:53:18.456 PASSED: otb-c6-hatchback-57-6 (10.070 s) |
| otb-c7-drag-handle | 7 | pass | 02:55:41.374 PASSED: otb-c7-drag-handle (7.324 s) |
| otb-c8-summary | 8 | pass | 02:58:06.328 PASSED: otb-c8-summary (9.118 s) |
| otb-c9-seat-return | 9 | pass | 03:00:21.946 PASSED: otb-c9-seat-return (9.355 s) |
| otb-c10-first-launch | 10 | pass | 03:02:58.848 PASSED: otb-c10-first-launch (21.350 s) |
| otb-reach-ik | reach check | pass | 03:05:30.704 PASSED: otb-reach-ik (16.612 s) |
| otb-bug-handle-limits | bug: handle limits | pass | 03:08:00.326 PASSED: otb-bug-handle-limits (15.823 s) |
| otb-bug-no-end-text | bug: "no end" text | pass | 03:21:02.218 PASSED: otb-bug-no-end-text (7.013 s) (re-run; see notes) |
| otb-bug-save-eye-again | bug: second Save my eye | pass | 03:23:21.194 PASSED: otb-bug-save-eye-again (6.677 s) (re-run; see notes) |
| otb-hand-lost-pinch | lost hand mid-pinch | pass | 03:15:07.425 PASSED: otb-hand-lost-pinch (11.216 s) |
| otb-hand-lost-drag | lost hand mid-drag | pass | 03:17:38.735 PASSED: otb-hand-lost-drag (14.323 s) |

Notes
- 16 of 16 passed. The ten criterion scenarios are unchanged in what they assert, apart from the shared look-at fix in `OtbLeafHelpers.setHead`. The reach check now reaches two buttons (Leave my height here crouched, Summary standing) instead of one.
- `otb-hand-lost-pinch` failed twice during development (earlier versions, at the hint check). This run is its third pass. At the preview's 5 to 9 fps it may be timing-sensitive.
- After the run, `python3 tests/check_config.py` flagged a vehicle figure (115.6) in a comment of `OtbBugNoEndText.ts`, and `OtbBugSaveEyeAgain.ts` held a literal eye label derived from a published figure. Both scenarios now derive the values from the helpers and the config (test files only; no Lens change). Both were re-run on this final state: `03:21:02.218 PASSED: otb-bug-no-end-text (7.013 s)` and `03:23:21.194 PASSED: otb-bug-save-eye-again (6.677 s)`. Their first Run 4 passes, before the edit, were 03:10:15.845 and 03:12:42.312.

## Run 5 (07:10 to 08:17 IST on 30 Nov, Lens Studio log times; final build after the judge-panel fix pass)

Build under test: the Run 4 build, with
- the whole tag (word, "from the driver's seat", its lines) on one rounded grey plate with a bar in the state's colour along its top, brighter word colours, and the tag column moved half a centimetre (tag scale) further from the sight line; the age tick stops short of the plate;
- the driver's eye dot shrinking within 1 m of the head and gone within 45 cm;
- past the end of the bonnet edge, the tag's lines reading "past the bonnet's end: / the sides are not modelled", and the seat line saying the same for a marker left there (it said "You can see all of ...");
- from the seat after a dragged edge, the solid body standing on the edge the calculation uses; the marker's cap with its top (not its centre) at the marker's height.

Test changes: `otb-bug-seat-after-drag` is new; `otb-c5-step-past-end` expects the new line; `otb-hand-lost-drag` looks every frame (not every 0.3 s) for the start of the drag, and `otb-hand-lost-pinch` logs the left hand too (both after a failed first attempt, see notes). Nothing in the Lens changed during the run.

Test-only objects under the `TestTools` root, switched on for this run. LEAF 2.0.2, target preview, one scenario at a time, `__leaf__timeout_secs` 300 each. Lens-side lines from `DefaultLeafScenarioManager` (no other error line in the run):

| Scenario | Done criterion / purpose | Result | Lens-side line (time, duration) |
|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | 07:10:13.077 PASSED: otb-c1-pickup-and-swap (4.682 s) |
| otb-c2-save-eye | 2 | pass | 07:12:47.138 PASSED: otb-c2-save-eye (5.966 s) |
| otb-c3-crouch-flip | 3 | pass | 07:15:31.205 PASSED: otb-c3-crouch-flip (18.531 s) |
| otb-c4-back-away-282 | 4 | pass | 07:18:28.704 PASSED: otb-c4-back-away-282 (24.818 s) |
| otb-c5-step-past-end | 5 | pass | 07:21:07.241 PASSED: otb-c5-step-past-end (10.190 s) |
| otb-c6-hatchback-57-6 | 6 | pass | 07:23:40.607 PASSED: otb-c6-hatchback-57-6 (11.128 s) |
| otb-c7-drag-handle | 7 | pass | 07:26:21.322 PASSED: otb-c7-drag-handle (8.181 s) |
| otb-c8-summary | 8 | pass | 07:29:02.382 PASSED: otb-c8-summary (6.084 s) |
| otb-c9-seat-return | 9 | pass | 07:31:47.181 PASSED: otb-c9-seat-return (6.295 s) |
| otb-c10-first-launch | 10 | pass | 07:34:41.810 PASSED: otb-c10-first-launch (21.110 s) |
| otb-reach-ik | reach check | pass | 07:37:43.230 PASSED: otb-reach-ik (17.866 s) |
| otb-bug-handle-limits | bug: handle limits | pass | 07:40:42.422 PASSED: otb-bug-handle-limits (16.465 s) |
| otb-bug-no-end-text | bug: "no end" text | pass | 07:43:27.704 PASSED: otb-bug-no-end-text (7.591 s) |
| otb-bug-save-eye-again | bug: second Save my eye | pass | 07:46:15.909 PASSED: otb-bug-save-eye-again (3.371 s) |
| otb-bug-seat-after-drag | seat sentence and picture agree after a drag | pass | 07:49:24.347 PASSED: otb-bug-seat-after-drag (23.922 s) |
| otb-hand-lost-pinch | lost hand mid-pinch | pass on the second attempt | 08:17:14.234 PASSED: otb-hand-lost-pinch (15.190 s) (first attempt FAILED; see notes) |
| otb-hand-lost-drag | lost hand mid-drag | pass on the second attempt | 08:07:37.745 PASSED: otb-hand-lost-drag (18.709 s) (first attempt FAILED; see notes) |

Notes
- 17 of 17 have a PASSED line on the final build; 15 at the first attempt.
- `otb-hand-lost-pinch` is intermittent. First attempt: `07:52:12.763 FAILED: otb-hand-lost-pinch - AssertionError: Expected: "true" - Received: "false"` (the "Raise your hand" hint did not show in 3 s, with the right hand lost and still pressing). Then, with one more field in its log line, five passes in a row: 07:57:00.241 (15.022 s), 08:03:12.207 (15.189 s), 08:10:57.137 (11.050 s), 08:14:06.261 (16.443 s), 08:17:14.234 (15.190 s). The cause is not proven: in the Lens the hint is hidden while either hand is tracked, so the left hand probably counted as tracked in that run, but the failed run did not log it. In the five passing runs the Lens logged "press not counted, the hand was lost"; in the failed run no marker had been left when it stopped. The log of its development shows three earlier failures (02:15:40, 02:18:48, 02:21:54), one more than the Run 4 note says.
- `otb-hand-lost-drag`, first attempt: `08:00:10.736 FAILED: otb-hand-lost-drag - AssertionError: Expected: "false" - Received: "true"`. LEAF's hand had carried itself out of view between two of the test's 0.3 s samples, before the test turned the head; the Lens had already shown the hint, as it should. The test now samples every frame.
- `otb-bug-seat-after-drag` failed on the build before its fix (`06:51:29.608 FAILED`): with the right handle dragged up, the seat line said a 1.15 m marker was hidden while the top 9.5 cm of it showed over the body. Now, cm of the marker's top that the sentence gives / that the picture shows: edge up, 0.87 m 0.0 / 0.0; 1.15 m 0.0 / 0.0; 1.50 m 25.3 / 25.5; 1.50 m to the right 16.6 / 17.0; edge down, 1.00 m 61.7 / 62.0; to the right 91.8 / 92.0; published edge, 1.50 m 44.5 / 44.5. Past the published edge's end the body's side hides all of a 0.87 m marker, and the seat line now makes no claim there.

## Run 6 (10:40 to 11:36 IST on 30 Nov, Lens Studio log times; final build after the second judge-panel fix pass)

Build under test: the Run 5 build, with
- past the end of the bonnet edge, a neutral state instead of SEEN: the tag reads "NO ANSWER HERE" in white with a grey bar over "past the bonnet's end: / the sides are not modelled", with no "from the driver's seat", no head height and no "hidden below"; the 3-D sight line, the my-height mark and, in the side view, the line, "you" and the age-2 tick are not drawn there;
- the tag's dark plate also behind the side view and its "line lands at" lines, and behind the driver's-eye, bonnet-edge and age-2 labels; the side view's small texts and the age-2 labels lighter, its hidden region a deeper, fainter red; the edge label 1.8 cm (label scale) higher, the eye label clear of it, the age-2 label a little further from the ruler.

Test changes: `otb-c5-step-past-end` expects the neutral state (HIDDEN, then NO ANSWER HERE, never SEEN, while stepping out at 0.87 m; no answer at 1.50 m either; back in front SEEN at 1.50 m and HIDDEN at 0.87 m). The other 16 scenarios are unchanged. Nothing in the Lens changed during the run.

Test-only objects under the `TestTools` root, switched on for this run. LEAF 2.0.2, target preview, one scenario at a time, `__leaf__timeout_secs` 300 each. Lens-side lines from `DefaultLeafScenarioManager` (no error line in the run):

| Scenario | Done criterion / purpose | Result | First attempt | Lens-side line (time, duration) |
|---|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | yes | 10:41:04.230 PASSED: otb-c1-pickup-and-swap (4.680 s) |
| otb-c2-save-eye | 2 | pass | yes | 10:44:26.751 PASSED: otb-c2-save-eye (7.466 s) |
| otb-c3-crouch-flip | 3 | pass | yes | 10:47:48.499 PASSED: otb-c3-crouch-flip (19.629 s) |
| otb-c4-back-away-282 | 4 | pass | yes | 10:51:21.722 PASSED: otb-c4-back-away-282 (29.664 s) |
| otb-c5-step-past-end | 5 (now expects no answer past the end) | pass | yes | 10:54:35.117 PASSED: otb-c5-step-past-end (7.200 s) |
| otb-c6-hatchback-57-6 | 6 | pass | yes | 10:58:08.969 PASSED: otb-c6-hatchback-57-6 (7.188 s) |
| otb-c7-drag-handle | 7 | pass | yes | 11:01:23.983 PASSED: otb-c7-drag-handle (9.272 s) |
| otb-c8-summary | 8 | pass | yes | 11:04:44.595 PASSED: otb-c8-summary (6.124 s) |
| otb-c9-seat-return | 9 | pass | yes | 11:08:06.273 PASSED: otb-c9-seat-return (10.884 s) |
| otb-c10-first-launch | 10 | pass | yes | 11:11:34.267 PASSED: otb-c10-first-launch (17.355 s) |
| otb-reach-ik | reach check | pass | yes | 11:15:03.950 PASSED: otb-reach-ik (13.788 s) |
| otb-bug-handle-limits | bug: handle limits | pass | yes | 11:18:35.977 PASSED: otb-bug-handle-limits (12.703 s) |
| otb-bug-no-end-text | bug: "no end" text | pass | yes | 11:21:56.468 PASSED: otb-bug-no-end-text (8.946 s) |
| otb-bug-save-eye-again | bug: second Save my eye | pass | yes | 11:25:15.933 PASSED: otb-bug-save-eye-again (3.396 s) |
| otb-bug-seat-after-drag | seat sentence and picture agree after a drag | pass | yes | 11:28:57.899 PASSED: otb-bug-seat-after-drag (29.387 s) |
| otb-hand-lost-pinch | lost hand mid-pinch | pass | yes | 11:32:22.068 PASSED: otb-hand-lost-pinch (11.157 s) |
| otb-hand-lost-drag | lost hand mid-drag | pass | yes | 11:35:55.987 PASSED: otb-hand-lost-drag (14.325 s) |

Notes
- 17 of 17 passed, each at the first attempt (one RUNS line per scenario in the log).
- `otb-c5-step-past-end` logged: "stepping out: HIDDEN -> NO ANSWER HERE".
- `otb-bug-seat-after-drag`, a 0.87 m marker past the end: the picture shows 0.0 cm of it, and the seat line reads "Your 0.87 m marker is past / the bonnet's end: the sides / are not modelled." (no claim, as before).
- `otb-hand-lost-pinch` and `otb-hand-lost-drag` (both needed a second attempt in Run 5) passed at the first here. The cause of the Run 5 pinch failure is still not proven.

## Run 7 (04:15 to 05:41 IST on 1 Dec, Lens Studio log times; final build after the wording change of the third tag state)

Build under test: the Run 6 build, with the tag's third state worded "NOT CHECKED HERE" (it read "NO ANSWER HERE"). Same look, same two lines under it ("past the bonnet's end: / the sides are not modelled"), and it still shows only where the driver's line of sight to the wearer's head passes beside an end of the bonnet edge. Nothing else in the Lens changed.

Test changes: `otb-c5-step-past-end` asserts the new word and the boundary as a wearer meets it, 1 m in front with the head at 0.87 m: HIDDEN still at 1.10 m from the centre, NOT CHECKED HERE at 1.60 m, its first step at 1.35 m (the first 5 cm step past the 1.335 m worked out from the eye, the edge and similar triangles), SEEN never; stepping back gives HIDDEN at 1.10 m and in front, and rising gives SEEN. The other 16 scenarios are unchanged. Nothing in the Lens or the scenarios changed during the run. The pure-maths test has one more check, 22 in all.

Test-only objects under the `TestTools` root, switched on for this run. LEAF 2.0.2, target preview, one scenario at a time, `__leaf__timeout_secs` 300 each. Lens-side lines from `DefaultLeafScenarioManager`:

| Scenario | Done criterion / purpose | Result | First attempt | Lens-side line (time, duration) |
|---|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | yes | 04:15:51.833 PASSED: otb-c1-pickup-and-swap (6.551 s) |
| otb-c2-save-eye | 2 | pass | yes | 04:19:41.661 PASSED: otb-c2-save-eye (9.150 s) |
| otb-c3-crouch-flip | 3 | pass | yes | 04:24:05.253 PASSED: otb-c3-crouch-flip (32.264 s) |
| otb-c4-back-away-282 | 4 | pass | yes | 04:28:40.717 PASSED: otb-c4-back-away-282 (54.133 s) |
| otb-c5-step-past-end | 5 (now asserts the boundary and NOT CHECKED HERE) | pass | yes | 04:32:30.909 PASSED: otb-c5-step-past-end (13.836 s) |
| otb-c6-hatchback-57-6 | 6 | pass | yes | 04:36:32.700 PASSED: otb-c6-hatchback-57-6 (16.974 s) |
| otb-c7-drag-handle | 7 | pass | **no, second** (note below) | 04:48:24.247 PASSED: otb-c7-drag-handle (9.714 s) |
| otb-c8-summary | 8 | pass | yes | 04:52:27.998 PASSED: otb-c8-summary (12.427 s) |
| otb-c9-seat-return | 9 | pass | yes | 04:56:31.408 PASSED: otb-c9-seat-return (13.850 s) |
| otb-c10-first-launch | 10 | pass | yes | 05:01:13.544 PASSED: otb-c10-first-launch (27.501 s) |
| otb-reach-ik | reach check | pass | yes | 05:05:31.644 PASSED: otb-reach-ik (22.044 s) |
| otb-bug-handle-limits | bug: handle limits | pass | yes | 05:09:46.333 PASSED: otb-bug-handle-limits (19.991 s) |
| otb-bug-no-end-text | bug: "no end" text | pass | yes | 05:14:06.452 PASSED: otb-bug-no-end-text (10.864 s) |
| otb-bug-save-eye-again | bug: second Save my eye | pass | yes | 05:18:17.811 PASSED: otb-bug-save-eye-again (10.178 s) |
| otb-bug-seat-after-drag | seat sentence and picture agree after a drag | pass | yes | 05:22:57.763 PASSED: otb-bug-seat-after-drag (33.818 s) |
| otb-hand-lost-pinch | lost hand mid-pinch | pass | yes | 05:27:46.506 PASSED: otb-hand-lost-pinch (18.316 s) |
| otb-hand-lost-drag | lost hand mid-drag | pass | yes | 05:32:23.184 PASSED: otb-hand-lost-drag (21.300 s) |

Notes
- 17 of 17 have a PASSED line on the final build; 16 at the first attempt.
- `otb-c7-drag-handle`, first attempt: `04:40:26.522 FAILED: otb-c7-drag-handle - AssertionError: Expected: "> 105.50976069485958" - Received: "105.4873860131527"` (after a 10 cm upward drag of the right handle, the sight line at the head was 0.02 cm lower instead of higher; the Lens had logged "edge set by you", so the handle had moved). Scenario and Lens unchanged, then three passes in a row: 04:48:24.247 (9.714 s, log level DEBUG), 05:37:16.247 (11.642 s) and 05:41:36.818 (5.519 s): 3 of 4. The cause is not proven. The preview ran slower in this run than in Run 6 (for example c3 32.3 s against 19.6 s, c4 54.1 s against 29.7 s), and a 600 ms LEAF drag at a few frames per second has fallen short of its movement before.
- `otb-c5-step-past-end` logged: "stepping out: HIDDEN -> NOT CHECKED HERE; 1.10 m: HIDDEN; 1.60 m: NOT CHECKED HERE; first NOT CHECKED HERE at 135 cm".
- Before the run, on the same Lens code, a temporary block in that scenario (removed before the run) put the head at 783 places in front of the pickup (9 distances from 0.25 to 4.99 m, out to 3.5 m each side, heads at 0.50, 0.87 and 1.50 m) and compared the tag with plain geometry: no wrong word wherever the tag showed (513 places: 177 HIDDEN, 228 SEEN, 108 NOT CHECKED HERE). At 24 places an answer is computed and the tag is off: 4 m or more in front and more than 1.5 m past an end of the edge, the sides of the zone the overlays show in.


## Run 8 (17:28 to 17:51 IST on 1 Dec, Lens Studio log times; final build with the standing figure and "See through the bonnet")

Build under test: the Run 7 build with these changes. The marker left by "Leave my height here" is a plain white standing figure (a round head and a rounded body) instead of a pole with a ball; the top of its head is the marker's height. In the driver's seat with a marker left there is one press-and-hold button, "See through the bonnet": while it is held the body is drawn see-through and "Not what the driver sees" shows; let go, or with the hand lost, it is solid again; the seat sentence does not change. A held bonnet-edge handle follows the hand directly (in a slow preview it could swing along the hand's ray). The tag shows wherever the Lens computes an answer within 5 m in front, also more than 1.5 m past an end of the edge. With a marker left, the buttons and the side view's lines draw over the figure.

Test changes: `otb-seat-see-through` is new. `otb-c9-seat-return` measures the figure (feet on the floor, top of the head at the marker's height, every part drawn). The shared drag step lasts as many frames as the drag needs and then waits until the handle is still (it was a fixed 600 ms). The two lost-hand scenarios first put LEAF's idle left hand out of view. The other scenarios are unchanged. Nothing in the Lens or the scenarios changed during the run (same file hashes before and after). The pure-maths test still has 22 checks; its grid of 16,920 positions now also asserts that the tag shows at every position with an answer.

Test-only objects under the `TestTools` root, switched on for this run. LEAF 2.0.2, target preview, one scenario at a time, one RUNS line each, `__leaf__timeout_secs` 300 each. Lens-side lines from `DefaultLeafScenarioManager`:

| Scenario | Done criterion / purpose | Result | First attempt | Lens-side line (time, duration) |
|---|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | yes | 17:28:14.351 PASSED: otb-c1-pickup-and-swap (5.104 s) |
| otb-c2-save-eye | 2 | pass | yes | 17:28:52.298 PASSED: otb-c2-save-eye (2.812 s) |
| otb-c3-crouch-flip | 3 | pass | yes | 17:33:38.266 PASSED: otb-c3-crouch-flip (15.407 s) |
| otb-c4-back-away-282 | 4 | pass | yes | 17:34:53.599 PASSED: otb-c4-back-away-282 (26.154 s) |
| otb-c5-step-past-end | 5 | pass | yes | 17:35:50.613 PASSED: otb-c5-step-past-end (7.777 s) |
| otb-c6-hatchback-57-6 | 6 | pass | yes | 17:36:46.752 PASSED: otb-c6-hatchback-57-6 (7.356 s) |
| otb-c7-drag-handle | 7 (the drag now waits for the handle to settle) | pass | yes | 17:37:43.605 PASSED: otb-c7-drag-handle (5.685 s) |
| otb-c8-summary | 8 | pass | yes | 17:38:58.405 PASSED: otb-c8-summary (6.220 s) |
| otb-c9-seat-return | 9 (now measures the figure) | pass | yes | 17:40:00.635 PASSED: otb-c9-seat-return (7.080 s) |
| otb-c10-first-launch | 10 | pass | yes | 17:41:15.977 PASSED: otb-c10-first-launch (18.125 s) |
| otb-reach-ik | reach check | pass | yes | 17:42:25.376 PASSED: otb-reach-ik (16.861 s) |
| otb-bug-handle-limits | bug: handle limits | pass | yes | 17:43:39.961 PASSED: otb-bug-handle-limits (14.519 s) |
| otb-bug-no-end-text | bug: "no end" text | pass | yes | 17:44:37.622 PASSED: otb-bug-no-end-text (4.441 s) |
| otb-bug-save-eye-again | bug: second Save my eye | pass | yes | 17:46:21.988 PASSED: otb-bug-save-eye-again (3.896 s) |
| otb-bug-seat-after-drag | seat sentence and picture agree after a drag | pass | yes | 17:47:43.807 PASSED: otb-bug-seat-after-drag (25.168 s) |
| otb-hand-lost-pinch | lost hand mid-pinch (idle hand out of view first) | pass | yes | 17:48:55.164 PASSED: otb-hand-lost-pinch (13.079 s) |
| otb-hand-lost-drag | lost hand mid-drag (idle hand out of view first) | pass | yes | 17:50:10.270 PASSED: otb-hand-lost-drag (16.650 s) |
| otb-seat-see-through | "See through the bonnet" (new) | pass | yes | 17:51:33.767 PASSED: otb-seat-see-through (22.416 s) |

Notes
- 18 of 18 passed, each at the first attempt.
- The preview ran at about 0.07 s a frame (14 frames a second), faster than in Run 7.
- `otb-c9-seat-return` logged the figure from 0.00 to 87.10 cm above the floor at 87.1 cm and from 0.00 to 150.00 cm at 150 cm, 9 of 9 parts drawn.
- `otb-seat-see-through` logged: edge 5.76 degrees below eye level, the figure's head 8.78 degrees; button 6.5 x 4.2 degrees, 1.61 degrees above Save my eye, collider 1.12 times; held: the see-through material, "Not what the driver sees", the sentence unchanged; released, hand lost and hand back: the solid material.
- Counts made before the run, ten runs each, with a temporary scenario that repeats the steps and logs the handle and LEAF's hand on every frame (removed before the run); "slowed" is 300 ms of busy work added to every frame:
  - `otb-c7-drag-handle`, Lens and test as in Run 7: normal speed (then 0.13 to 0.15 s a frame) 4 of 10, slowed (0.45 s) 0 of 10. The handle swung along the hand's ray while LEAF's hand stood still: a fault of the Lens's use of the toolkit, whose smoothing overshoots above 1/15 s a frame.
  - the same with the Lens fixed and the test still at 600 ms: normal 10 of 10, slowed 0 of 10 (LEAF's hand never moved: no drag update fits in 600 ms).
  - the same with the test also waiting: normal (0.07 s a frame) 10 of 10, slowed (0.38 s) 10 of 10.
  - `otb-hand-lost-pinch`, unchanged: normal 0 of 10, slowed 0 of 10, always because LEAF's idle left hand was in view and tracked when the head turned (the Lens asks for a hand only while neither is tracked; it rightly did not count the press). With the idle hand put out of view: normal 10 of 10, slowed 10 of 10. The Lens was not changed for this.
  - `otb-hand-lost-drag`, scenario unchanged but run after the above in the same session: normal 10 of 10, slowed 10 of 10.


## Run 9 (18:44 to 19:19 IST on 1 Dec, Lens Studio log times; final build with the figure's own answer)

Build under test: the Run 8 build with these changes. The standing figure has its own plate beside its head, in the tag's style: its height and its answer from the driver's seat, worked out by the same calculation as the seat sentence (HIDDEN; SEEN and how much of its top; NOT CHECKED HERE past an end of the edge), and its body is in the colour of that plate's bar. The plate is off in the driver's seat and behind the summary card. While a figure is left, the wearer's own tag is headed "You:" and the floor plate "your height now" (with its short mark) is off; the red strip and its metre marks stay. The Lens's sentences say "figure" instead of "marker", and the seat's button reads "Hold to see through the bonnet". In the side view, "you" and "age 2" keep clear of the yellow sight line.

Test changes: `otb-figure-answer` is new. `otb-c9-seat-return` and `otb-seat-see-through` expect the new sentences. The other scenarios are unchanged. Nothing in the Lens or the scenarios changed during the run (same file hashes before and after). The pure-maths test still has 22 checks, all passing.

Test-only objects under the `TestTools` root, switched on for this run. LEAF 2.0.2, target preview, one scenario at a time, one RUNS line each, `__leaf__timeout_secs` 300 each. Lens-side lines from `DefaultLeafScenarioManager`:

| Scenario | Done criterion / purpose | Result | First attempt | Lens-side line (time, duration) |
|---|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | yes | 18:44:25.116 PASSED: otb-c1-pickup-and-swap (5.820 s) |
| otb-c2-save-eye | 2 | pass | yes | 18:45:46.607 PASSED: otb-c2-save-eye (3.638 s) |
| otb-c3-crouch-flip | 3 | pass | yes | 18:47:22.674 PASSED: otb-c3-crouch-flip (16.528 s) |
| otb-c4-back-away-282 | 4 | pass | yes | 18:49:03.164 PASSED: otb-c4-back-away-282 (26.970 s) |
| otb-c5-step-past-end | 5 | pass | yes | 18:50:49.507 PASSED: otb-c5-step-past-end (9.039 s) |
| otb-c6-hatchback-57-6 | 6 | pass | yes | 18:53:26.899 PASSED: otb-c6-hatchback-57-6 (7.973 s) |
| otb-c7-drag-handle | 7 | pass | yes | 18:55:44.512 PASSED: otb-c7-drag-handle (5.932 s) |
| otb-c8-summary | 8 | pass | yes | 18:57:37.294 PASSED: otb-c8-summary (6.602 s) |
| otb-c9-seat-return | 9 (the sentences now say "figure") | pass | yes | 18:59:54.412 PASSED: otb-c9-seat-return (6.905 s) |
| otb-c10-first-launch | 10 | pass | yes | 19:02:02.833 PASSED: otb-c10-first-launch (18.905 s) |
| otb-reach-ik | reach check | pass | yes | 19:03:58.303 PASSED: otb-reach-ik (17.399 s) |
| otb-bug-handle-limits | bug: handle limits | pass | yes | 19:05:52.800 PASSED: otb-bug-handle-limits (15.826 s) |
| otb-bug-no-end-text | bug: "no end" text | pass | yes | 19:07:36.372 PASSED: otb-bug-no-end-text (5.461 s) |
| otb-bug-save-eye-again | bug: second Save my eye | pass | yes | 19:09:09.473 PASSED: otb-bug-save-eye-again (4.903 s) |
| otb-bug-seat-after-drag | seat sentence and picture agree after a drag | pass | yes | 19:11:24.093 PASSED: otb-bug-seat-after-drag (26.950 s) |
| otb-hand-lost-pinch | lost hand mid-pinch | pass | yes | 19:13:18.042 PASSED: otb-hand-lost-pinch (13.092 s) |
| otb-hand-lost-drag | lost hand mid-drag | pass | yes | 19:15:08.785 PASSED: otb-hand-lost-drag (16.277 s) |
| otb-seat-see-through | "Hold to see through the bonnet" (the sentence now says "figure") | pass | yes | 19:17:04.913 PASSED: otb-seat-see-through (22.332 s) |
| otb-figure-answer | the figure's own answer (new) | pass | yes | 19:19:17.867 PASSED: otb-figure-answer (28.469 s) |

Notes
- 19 of 19 passed, each at the first attempt of this run. While it was being written, before the run, `otb-figure-answer` failed once (18:32:08.304, the scenario measured a tilted arm as one box and counted the hand; now slice by slice) and then passed (18:34:32.523) on the same Lens code.
- `otb-figure-answer` logged: from in front, "0.87 m / HIDDEN / from the driver's seat" while the wearer's tag read "You: SEEN", and "1.50 m / SEEN / from the driver's seat: / top 44 cm"; the plate 0.30 to 4.06 degrees clear of the figure from nine places (0.87 m: six, 1.50 m: three); in the seat the plate off and the figure still in its colour. The right handle dragged down: the 0.87 m figure went from HIDDEN to SEEN, top 49 cm. An eye saved 35 cm higher: a 1.00 m figure went from HIDDEN to SEEN, top 9 cm. Past an end of the edge: "0.87 m / NOT CHECKED HERE". After Start again the heading and the plate are gone and "your height now" is back. Side view: 120 label places (both vehicles, six distances, five heights), the nearest 1.05 cm from the line's middle (the labels are 1.8 cm tall).
- `otb-seat-see-through` logged the button unchanged in size: 6.5 x 4.2 degrees, 1.61 degrees above Save my eye, collider 1.12 times.


## Run 10 (20:55 to 21:15 IST on 1 Dec, Lens Studio log times; final build with the driver and the solid bonnet)

Build under test: the Run 9 build with these changes. A driver, a plain head and shoulders in the eye marker's yellow with the eye dot on the front of the head, stands at the driver's eye point in use. From anywhere in front of the vehicle, outside the seat view, the bonnet and nose are solid and write depth, from the edge in use back to the windscreen's base; the driver, the eye dot and the sight line's stretch from the eye to the edge are drawn after it and depth tested, so they go out of sight behind the edge as the head sinks under the sight line. Beside or behind the vehicle the body is see-through as before. The eye label ends clear of the driver's head, and while the tag reads HIDDEN its bottom is above the height of the cab's roof. Dressing that is no part of the sight line: a front face with grille bars, headlights and a bumper, a windscreen frame, door mirrors, and, in the seat view only, the top arc of a steering wheel, a dashboard strip and two windscreen pillars. The stand-ins' ground clearance (a look proportion) is larger, so the wheels show. No number, sentence, state or control changed.

Test changes: `otb-driver-out-of-sight` is new. No other scenario changed (none depended on the body being see-through from the front). Nothing in the Lens or the scenarios changed during the run (same file hashes before and after). The pure-maths test still has 22 checks, all passing.

Test-only objects under the `TestTools` root, switched on for this run. LEAF 2.0.2, target preview, one scenario at a time, one RUNS line each, `__leaf__timeout_secs` 600 each. Lens-side lines from `DefaultLeafScenarioManager`:

| Scenario | Done criterion / purpose | Result | First attempt | Lens-side line (time, duration) |
|---|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | yes | 20:55:32.228 PASSED: otb-c1-pickup-and-swap (4.181 s) |
| otb-c2-save-eye | 2 | pass | yes | 20:56:13.286 PASSED: otb-c2-save-eye (2.432 s) |
| otb-c3-crouch-flip | 3 | pass | yes | 20:57:06.480 PASSED: otb-c3-crouch-flip (12.482 s) |
| otb-c4-back-away-282 | 4 | pass | yes | 20:58:06.863 PASSED: otb-c4-back-away-282 (20.263 s) |
| otb-c5-step-past-end | 5 | pass | yes | 20:58:54.534 PASSED: otb-c5-step-past-end (6.443 s) |
| otb-c6-hatchback-57-6 | 6 | pass | yes | 20:59:44.633 PASSED: otb-c6-hatchback-57-6 (5.950 s) |
| otb-c7-drag-handle | 7 | pass | yes | 21:00:32.461 PASSED: otb-c7-drag-handle (4.965 s) |
| otb-c8-summary | 8 | pass | yes | 21:01:26.027 PASSED: otb-c8-summary (5.472 s) |
| otb-c9-seat-return | 9 | pass | yes | 21:02:16.737 PASSED: otb-c9-seat-return (5.924 s) |
| otb-c10-first-launch | 10 | pass | yes | 21:03:19.986 PASSED: otb-c10-first-launch (14.049 s) |
| otb-reach-ik | reach check | pass | yes | 21:04:41.430 PASSED: otb-reach-ik (13.238 s) |
| otb-bug-handle-limits | bug: handle limits | pass | yes | 21:05:43.970 PASSED: otb-bug-handle-limits (13.170 s) |
| otb-bug-no-end-text | bug: "no end" text | pass | yes | 21:06:40.335 PASSED: otb-bug-no-end-text (3.508 s) |
| otb-bug-save-eye-again | bug: second Save my eye | pass | yes | 21:07:36.110 PASSED: otb-bug-save-eye-again (3.115 s) |
| otb-bug-seat-after-drag | seat sentence and picture agree after a drag | pass | yes | 21:08:52.952 PASSED: otb-bug-seat-after-drag (22.370 s) |
| otb-hand-lost-pinch | lost hand mid-pinch | pass | yes | 21:09:55.055 PASSED: otb-hand-lost-pinch (12.794 s) |
| otb-hand-lost-drag | lost hand mid-drag | pass | yes | 21:11:03.285 PASSED: otb-hand-lost-drag (15.771 s) |
| otb-seat-see-through | "Hold to see through the bonnet" | pass | yes | 21:12:17.884 PASSED: otb-seat-see-through (21.426 s) |
| otb-figure-answer | the figure's own answer | pass | yes | 21:13:35.726 PASSED: otb-figure-answer (23.073 s) |
| otb-driver-out-of-sight | the driver goes out of sight as the wearer crouches (new) | pass | yes | 21:15:01.391 PASSED: otb-driver-out-of-sight (25.955 s) |

Notes
- 20 of 20 passed, each at the first attempt of this run. A complete run just before it (20:25 to 20:39, also 20 of 20 at the first attempt) is not listed: the build was changed after it, because the seat sentence's plate overlapped a windscreen pillar with a tall figure left and the eye label covered the edge of the driver's head.
- While it was being written, `otb-driver-out-of-sight` passed as first written (19:56:29.045, the driver and the bonnet only); then it failed four times: 20:08:39.948 (the preview camera had been left at the seat, so the Lens had placed the vehicle elsewhere; not the Lens), 20:09:22.816 and 20:10:29.333 (a fault of the Lens: a windscreen pillar crossed the line from the eye to the raised end of a dragged edge), 20:49:25.580 (a fault of the Lens, found when the seat sentence was added to the check: with a tilted edge the dashboard strip reached the sentence's corner). Both faults were fixed; it passed at 20:12:12.842, 20:51:18.166 and, with a saved eye added, 20:54:10.168.
- `otb-driver-out-of-sight` logged, for the straight line from the wearer's head to the driver's eye point against the bonnet's box as it stands in the scene: blocked 0.5 cm under the sight line and clear 0.5 cm over it, exactly as the tag reads, on the middle of the edge and 50 cm to the right of it. Sight line at the head's spot: large pickup 105.51 cm at 1 m and 90.37 cm at 2.5 m; with the right handle dragged up 119.33 cm (124.50 cm to the right) at 1 m and 110.22 cm (115.40 cm) at 2.5 m; with an eye saved 8 cm higher and 10 cm to a side 102.23 cm at 1 m; hatchback 57.65 cm and 31.62 cm. At 1.50 m SEEN and clear everywhere; at 0.87 m HIDDEN and blocked for the pickup, SEEN and clear for the hatchback. The bonnet's top edge 0.000 cm off the handles. Seat: 77 to 192 lines from the eye point to the edge, the showing part of the figure, the two buttons, the sentence and the hint, none meeting the wheel, the dashboard or the pillars, in five situations (both vehicles, a dragged edge, a figure to either side).
- Frame time, from this scenario's own lines (ten frames between them in front of the pickup): about 0.056 s a frame both before the front details and the seat dressing were added (19:56) and with them (21:14). Scenario durations were no longer than in Run 9 (for example `otb-c3-crouch-flip` 12.482 s against 16.528 s), but Lens Studio had been relaunched in between, so that is not a like-for-like measurement of this change.


## Run 11 (00:03 to 01:09 IST on 2 Dec, Lens Studio log times; final build: the driver's eyes, the headline distance, the fixed seat, the side view that reads)

Build under test: the Run 10 build with these changes. The driver's single eye dot is now a pair of white eyes with dark rims and pupils on a darker head, their middles exactly at the height of the eye the calculation uses; the eye dot itself is drawn only within a metre of the eye point, where the driver is not drawn. The yellow line starts just in front of the face and thins as it passes the wearer's head, so it stays between the eyes; the eye label's thin stalk starts at the top of the driver's head. The side view's caption is the child's answer ("a two-year-old is hidden out to 2.8 m" with its range under it; "a two-year-old is never fully hidden here" for the hatchback; the live number and the sources with "set by you" after a drag or a saved eye), worked out as the summary card does, in place of where the line lands on the ground; on one line while a figure is left. The summary card shows the standing two-year-old first and largest, then 0.50 m, 0.30 m and the ground. The seat's dashboard strip, pillars and wheel have one fixed place each, from the eye point and the edge in use only, and are there whenever the head is at the eye point, with a figure left or without. The side view draws a plain vehicle (nose, bonnet, windscreen, roof, a wheel) behind the edge post, the driver's head with the same eyes, and the wearer as a small standing figure in the state's colour; its caption is at the top right. The figure's own plate avoids the side view as strongly as the tag. No number, no calculation, no state and no control changed.

Test changes: `otb-driver-out-of-sight` also checks that the middles of both drawn eyes are at the eye height used (both vehicles, a dragged edge, a saved eye), that all of both eyes is blocked 3 cm under the line and in sight 3 cm over it, that the drawn line stays in the gap between them, and that the seat's dressing is clear of the edge and of the head of a 1.50 m figure standing 1 m beyond it, in both vehicles; `otb-c9-seat-return` that the strip, pillars and wheel stand in the same place with no figure, a hidden one and a showing one; `otb-c8-summary`, `otb-c7-drag-handle`, `otb-c2-save-eye` and `otb-bug-no-end-text` read the new texts; `otb-figure-answer` that nothing drawn in the side view reaches its caption or the lines under it. The pure-maths test reads the summary rows in their new order: still 22 checks, all passing, the same numbers. Nothing in the Lens or the scenarios changed during the run (same file hashes before and after).

Test-only objects under the `TestTools` root, switched on for this run. LEAF 2.0.2, target preview, one scenario at a time, one RUNS line each, `__leaf__timeout_secs` 600 each. Lens-side lines from `DefaultLeafScenarioManager`:

| Scenario | Done criterion / purpose | Result | First attempt | Lens-side line (time, duration) |
|---|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | yes | 00:04:00.764 PASSED: otb-c1-pickup-and-swap (7.783 s) |
| otb-c2-save-eye | 2 (and the child's answer from a saved eye, "set by you") | pass | yes | 00:06:25.343 PASSED: otb-c2-save-eye (3.008 s) |
| otb-c3-crouch-flip | 3 | pass | yes | 00:09:12.462 PASSED: otb-c3-crouch-flip (21.794 s) |
| otb-c4-back-away-282 | 4 | pass | yes | 00:12:17.485 PASSED: otb-c4-back-away-282 (37.748 s) |
| otb-c5-step-past-end | 5 | pass | yes | 00:15:02.203 PASSED: otb-c5-step-past-end (12.547 s) |
| otb-c6-hatchback-57-6 | 6 | pass | yes | 00:18:15.751 PASSED: otb-c6-hatchback-57-6 (11.905 s) |
| otb-c7-drag-handle | 7 (and the child's answer from a dragged edge, "set by you") | pass | yes | 00:21:02.570 PASSED: otb-c7-drag-handle (6.602 s) |
| otb-c8-summary | 8 (two-year-old first and largest, ground last; the side view's caption for both vehicles) | pass | yes | 00:24:13.503 PASSED: otb-c8-summary (11.999 s) |
| otb-c9-seat-return | 9 (and the fixed seat: same places with no, a hidden and a showing figure, both vehicles) | pass | yes | 00:27:14.937 PASSED: otb-c9-seat-return (19.891 s) |
| otb-c10-first-launch | 10 | pass | yes | 00:30:20.334 PASSED: otb-c10-first-launch (25.082 s) |
| otb-reach-ik | reach check | pass | yes | 00:33:51.473 PASSED: otb-reach-ik (17.242 s) |
| otb-bug-handle-limits | bug: handle limits | pass | yes | 00:36:57.717 PASSED: otb-bug-handle-limits (18.444 s) |
| otb-bug-no-end-text | bug: "no end" text (caption and headline too) | pass | yes | 00:40:03.435 PASSED: otb-bug-no-end-text (7.792 s) |
| otb-bug-save-eye-again | bug: second Save my eye | pass | yes | 00:43:05.766 PASSED: otb-bug-save-eye-again (7.228 s) |
| otb-bug-seat-after-drag | seat sentence and picture agree after a drag | pass | yes | 00:46:54.394 PASSED: otb-bug-seat-after-drag (31.504 s) |
| otb-hand-lost-pinch | lost hand mid-pinch | pass | yes | 00:49:16.051 PASSED: otb-hand-lost-pinch (17.124 s) |
| otb-hand-lost-drag | lost hand mid-drag | pass | yes | 00:52:53.513 PASSED: otb-hand-lost-drag (20.076 s) |
| otb-seat-see-through | "Hold to see through the bonnet" | pass | yes | 00:58:53.501 PASSED: otb-seat-see-through (27.006 s) |
| otb-figure-answer | the figure's own answer (and: nothing drawn in the side view reaches its caption) | pass | yes | 01:04:19.306 PASSED: otb-figure-answer (45.088 s) |
| otb-driver-out-of-sight | the driver's eyes go out of sight as the wearer crouches (and the seat's dressing) | pass | yes | 01:09:10.398 PASSED: otb-driver-out-of-sight (61.865 s) |

Notes
- 20 of 20 passed, each at the first attempt of this run. A complete run just before it (22:59 to 23:46, also 20 of 20 at the first attempt) is not counted: the build was changed after it, because the side view set its two captions' boxes every frame (a text layout each frame for nothing); they are now set only when something changes.
- While the scenarios were being changed, three runs failed, each because of the new check and not the Lens: `otb-c7-drag-handle` 21:59:32 (it expected a distance after the edge had been dragged below the child's height, where the Lens rightly says never), `otb-figure-answer` 22:39:32 (it took the whole box of the sloping line) and 22:41:38 (no rounding tolerance).
- `otb-driver-out-of-sight` logged: eye used and both drawn eyes' middles 140.200 cm (large pickup, and again with the edge dragged), 148.200 cm (saved eye), 117.300 cm (hatchback); blocked 0.5 cm under the sight line and clear 0.5 cm over it, exactly as the tag reads, at 105.51 cm (1 m) and 90.37 cm (2.5 m) for the pickup and 57.65 and 31.62 cm for the hatchback; within 3 cm of the line, the drawn line at most 48 % of the gap between the eyes at 1 m and 67 % at 2.5 m. Seat: 92 to 327 lines from the eye point, none meeting the wheel, the strip or the pillars, in seven situations.
- `otb-c9-seat-return` logged the strip, both pillars and the wheel 0.0000 cm from where they stood with no figure: pickup with the 0.87 m and the 1.50 m figure; hatchback with a 0.55 m one (hidden) and 1.50 m ones in the middle and 70 cm to either side.
- The child's answer logged: 2.8 m (2.1 to 4.7 m) published; 4.1 m with the eye saved at 132.0 cm (worked out 4.136 m); 6.3 m with the edge dragged up (worked out 6.309 m) and "never fully hidden here" with it dragged below the child's height. On the card a line of the two-year-old's is 2.80 cm tall, the rows' 1.73, the title's 2.01.
- `otb-figure-answer` logged 64 side-view drawings inside their box (both vehicles, six distances, five heights, an eye saved 35 cm higher, past the end) and 120 label places clear of the line.
- Durations are longer than Run 10's (for example `otb-c3-crouch-flip` 21.794 s against 12.480 s). The plugin's own wait before each scenario grew all through the same Lens Studio session (8 s at 19:56, 35 s at 20:55, before any of these changes; 50 s at 21:58, 100 s at 23:00, over 150 s in this run), so the editor had slowed down and the two are not a like-for-like comparison; the frame cost of this change alone was not measured.

## Run 12 (02:47 to 03:38 IST on 2 Dec, Lens Studio log times; final build: the handover, the seat that agrees with the front, the quieter close view)

Build under test: the Run 11 build with these changes. After "Leave my height here" the line under the tag reads "Left here. Step back to see it." until the wearer is 0.6 m from the figure, then "Now go to the driver's seat: the yellow ring." (broken after its colon, as large as the tag's numbers, in the ring's yellow). From then on a seat marker stands at the eye point in use: a flat yellow ring on the ground under it, 60 cm across, a thin post, a yellow ring round the eye point turned to the wearer with its middle at the eye height, and the line "driver's seat: look from here" over it; all off in the seat view, with no figure left and after Start again. The steering wheel's rim is a whole ring straight ahead of the driver, there always: before the driver's chest seen from the front, low in the middle seen from the seat. Under the dashboard strip a plain mid-toned dashboard face fills the view down to the bottom, covering what the solid body covers as the eye sees it; while "Hold to see through the bonnet" is held it goes see-through with the body. Within 2 m of the bonnet edge, in front, the "driver's eye" and "bonnet edge" plates are off, except while a handle is held and for 10 s after the eye was saved. While the seat marker shows, those two plates keep left of its ring. No calculation, state or control changed.

Test changes: new `otb-handover`; `otb-driver-out-of-sight` also checks that every point of the wheel's rim is under the lines from the eye to the edge, below the eyes as seen from every head position it tests in front, and below the dashboard strip's top from the seat, for both vehicles, and that the dashboard face and the wheel are clear of every line it draws and drawn before the figure and the buttons; `otb-c9-seat-return` reads the new line and includes the face; `otb-c4-back-away-282`, `otb-c7-drag-handle` and `otb-c2-save-eye` check the eye and edge plates. The pure-maths test is unchanged: 22 checks, all passing. Nothing in the Lens or the scenarios changed during the run (same file hashes before and after).

Test-only objects under the `TestTools` root, switched on for this run. LEAF 2.0.2, target preview, one scenario at a time, one RUNS line each, `__leaf__timeout_secs` 600 each. Lens-side lines from `DefaultLeafScenarioManager`:

| Scenario | Done criterion / purpose | Result | First attempt | Lens-side line (time, duration) |
|---|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | yes | 02:47:10.193 PASSED: otb-c1-pickup-and-swap (7.433 s) |
| otb-c2-save-eye | 2 (and: the eye and edge plates, off 1 m in front, are on there just after a save and off again later) | pass | yes | 02:49:27.322 PASSED: otb-c2-save-eye (14.098 s) |
| otb-c3-crouch-flip | 3 | pass | yes | 02:51:56.832 PASSED: otb-c3-crouch-flip (25.380 s) |
| otb-c4-back-away-282 | 4 (and: the eye and edge plates off up to 2 m from the edge, on beyond, off again at 1 m) | pass | yes | 02:55:01.468 PASSED: otb-c4-back-away-282 (47.315 s) |
| otb-c5-step-past-end | 5 | pass | yes | 02:57:23.960 PASSED: otb-c5-step-past-end (16.729 s) |
| otb-c6-hatchback-57-6 | 6 | pass | yes | 02:59:59.716 PASSED: otb-c6-hatchback-57-6 (12.429 s) |
| otb-c7-drag-handle | 7 (and: the eye and edge plates on while a handle is held 1 m in front, off after) | pass | yes | 03:02:31.230 PASSED: otb-c7-drag-handle (11.915 s) |
| otb-c8-summary | 8 | pass | yes | 03:04:44.700 PASSED: otb-c8-summary (11.860 s) |
| otb-c9-seat-return | 9 (and the fixed seat, the dashboard face too; the new "Left here" line) | pass | yes | 03:07:57.241 PASSED: otb-c9-seat-return (29.438 s) |
| otb-c10-first-launch | 10 | pass | yes | 03:12:10.851 PASSED: otb-c10-first-launch (27.766 s) |
| otb-reach-ik | reach check | pass | yes | 03:14:39.068 PASSED: otb-reach-ik (17.873 s) |
| otb-bug-handle-limits | bug: handle limits | pass | yes | 03:16:47.606 PASSED: otb-bug-handle-limits (17.129 s) |
| otb-bug-no-end-text | bug: "no end" text | pass | yes | 03:18:44.032 PASSED: otb-bug-no-end-text (6.050 s) |
| otb-bug-save-eye-again | bug: second Save my eye | pass | yes | 03:20:48.524 PASSED: otb-bug-save-eye-again (5.061 s) |
| otb-bug-seat-after-drag | seat sentence and picture agree after a drag | pass | yes | 03:23:20.144 PASSED: otb-bug-seat-after-drag (29.421 s) |
| otb-hand-lost-pinch | lost hand mid-pinch | pass | yes | 03:25:26.693 PASSED: otb-hand-lost-pinch (15.335 s) |
| otb-hand-lost-drag | lost hand mid-drag | pass | yes | 03:27:44.353 PASSED: otb-hand-lost-drag (18.268 s) |
| otb-seat-see-through | "Hold to see through the bonnet" | pass | yes | 03:30:05.573 PASSED: otb-seat-see-through (24.573 s) |
| otb-figure-answer | the figure's own answer | pass | yes | 03:32:49.206 PASSED: otb-figure-answer (36.127 s) |
| otb-driver-out-of-sight | the driver's eyes go out of sight as the wearer crouches; the wheel under the eyes' line to the edge from the front and from the seat, both vehicles; the seat's dressing | pass | yes | 03:36:12.305 PASSED: otb-driver-out-of-sight (65.470 s) |
| otb-handover | new: the handover from child to driver | pass | yes | 03:38:42.489 PASSED: otb-handover (20.863 s) |

Notes
- 21 of 21 passed, each at the first attempt of this run. A complete run just before it (02:05 to 02:33, also 21 of 21 at the first attempt) is not counted: the build was changed after it, because beyond 2 m the bonnet-edge plate covered a corner of the seat marker's ring and half of the wheel.
- While that was being fixed one run failed: `otb-handover` 02:35:58, on its new check that no plate covers the ring. The check was right: 0.6 m to the side of the middle the plate was still 0.3 degrees over the ring. Fixed, and passed at 02:38:45 and in this run.
- `otb-handover` logged: "Left here" at the figure and 0.55 m from it, the second line and the marker from 1 m on (and, once there, still back at the figure); ground ring 60.0 cm across, 0.000 cm off the eye point's foot; the upper ring's middle at 140.20 cm (large pickup), 148.20 cm (saved eye), 117.30 cm (hatchback). From a standing head 3 m in front the bonnet stands before 0 of 16 points of the upper ring and 16 of 16 of the ground ring: from the front the solid bonnet hides the ring on the ground, as it would; the upper ring and the plate are what shows through the glass. In the seat the wheel's middle is 0.000 cm to the side of the eye, 45.0 cm ahead and 30.6 cm under it (both vehicles). While the button is held the face's alpha is 0.20, the body is not solid, 9 of 9 parts of the figure are drawn in the same colour.
- `otb-driver-out-of-sight` logged, from the seat: wheel's top 17.20 degrees under level, strip's top 6.45 and edge 5.76 (large pickup), 10.57 and 9.84 (hatchback); the rim at least 11.3 cm (large pickup), 13.4 cm (edge dragged), 9.6 cm (saved eye, from the front) and 7.4 cm (hatchback) under the eyes' line to the edge; 92 to 327 lines from the eye past the wheel, the strip, the face and the pillars, 0 meet them.
- `otb-c9-seat-return` logged the strip, the face, both pillars and the wheel 0.0000 cm from where they stood with no figure: pickup with a hidden and a showing figure, hatchback with a hidden one and showing ones in the middle and 70 cm to either side.
- `otb-c4-back-away-282` logged SEEN from 283 cm and both plates on from 200 cm; `otb-c7-drag-handle` both plates on for 6 frames of the drag and off after it; `otb-c2-save-eye` on just after the save, off later.
- Durations are longer than at the start of the session (`otb-c1-pickup-and-swap` 5.110 s at 02:05, 7.433 s at 02:47): the editor slows down as the session goes on.

## Run 13 (04:30 to 05:10 IST on 2 Dec, Lens Studio log times; final build: the vehicle switched in place, the hidden ground seen from the seat)

Build under test: the Run 12 build with these changes. "Switch vehicle" is in the front button row, left of the sight line under the side view, as large as "Leave my height here", with the row's own gap between them and the line inside that gap; and in the seat view, under "Save my eye", the same size and gap. Switching keeps the wearer where they are and keeps a left figure at the same distance in front of the bonnet edge and the same sideways offset (after a dragged edge too); the tag, the side view, the figure's plate and colour, the driver and the seat marker follow at once from the same calculations. Switched in the seat, the line says "The other driver sits lower: sink to the yellow ring." (or "higher: rise") with the centimetres to go, a yellow ring stands 1 m ahead at the new eye height, the body is see-through and the wheel off, until the head is within 8 cm of that height; only then is the seat state entered. While "Hold to see through the bonnet" is held the hidden ground is drawn too: the tinted strip from the edge to where a standing two-year-old first shows (for the hatchback, where one is never fully hidden, the ground's own strip), its metre marks, a line across its end with the distance, and a caption over "Not what the driver sees"; all off when let go. The figure's plate has two lower places, beside the body, so that it keeps off the new button; the row steps down when the side view needs the room. No sight-line calculation changed.

Test changes: new `otb-switch-in-place`; `otb-seat-see-through` checks the hidden ground on both vehicles, held and not held; `otb-figure-answer` asks for the plate beside the figure (it was: beside its head) and checks that it covers no button of the row. No scenario assumed that switching clears the figure. The pure-maths test is unchanged: 22 checks, all passing. Nothing in the Lens or the scenarios changed during the run (same file hashes before and after).

Test-only objects under the `TestTools` root, switched on for this run. LEAF 2.0.2, target preview, one scenario at a time, one RUNS line each, no FAILED line. Lens-side lines from `DefaultLeafScenarioManager`:

| Scenario | Done criterion / purpose | Result | First attempt | Lens-side line (time, duration) |
|---|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | yes | 04:30:49.099 PASSED: otb-c1-pickup-and-swap (5.790 s) |
| otb-c2-save-eye | 2 | pass | yes | 04:32:30.451 PASSED: otb-c2-save-eye (12.166 s) |
| otb-c3-crouch-flip | 3 | pass | yes | 04:34:12.951 PASSED: otb-c3-crouch-flip (15.307 s) |
| otb-c4-back-away-282 | 4 | pass | yes | 04:36:06.186 PASSED: otb-c4-back-away-282 (25.142 s) |
| otb-c5-step-past-end | 5 | pass | yes | 04:37:44.815 PASSED: otb-c5-step-past-end (7.112 s) |
| otb-c6-hatchback-57-6 | 6 | pass | yes | 04:39:24.411 PASSED: otb-c6-hatchback-57-6 (8.141 s) |
| otb-c7-drag-handle | 7 | pass | yes | 04:41:02.846 PASSED: otb-c7-drag-handle (6.953 s) |
| otb-c8-summary | 8 | pass | yes | 04:42:43.909 PASSED: otb-c8-summary (7.118 s) |
| otb-c9-seat-return | 9 | pass | yes | 04:44:29.290 PASSED: otb-c9-seat-return (15.233 s) |
| otb-c10-first-launch | 10 | pass | yes | 04:46:22.546 PASSED: otb-c10-first-launch (17.494 s) |
| otb-reach-ik | reach check | pass | yes | 04:48:12.870 PASSED: otb-reach-ik (15.273 s) |
| otb-bug-handle-limits | bug: handle limits | pass | yes | 04:50:04.856 PASSED: otb-bug-handle-limits (13.565 s) |
| otb-bug-no-end-text | bug: "no end" text | pass | yes | 04:51:48.334 PASSED: otb-bug-no-end-text (3.706 s) |
| otb-bug-save-eye-again | bug: second Save my eye | pass | yes | 04:53:33.586 PASSED: otb-bug-save-eye-again (4.964 s) |
| otb-bug-seat-after-drag | seat sentence and picture agree after a drag | pass | yes | 04:55:37.142 PASSED: otb-bug-seat-after-drag (25.441 s) |
| otb-hand-lost-pinch | lost hand mid-pinch | pass | yes | 04:57:31.417 PASSED: otb-hand-lost-pinch (14.890 s) |
| otb-hand-lost-drag | lost hand mid-drag | pass | yes | 04:59:29.792 PASSED: otb-hand-lost-drag (17.818 s) |
| otb-seat-see-through | "Hold to see through the bonnet" (and, extended: the hidden ground drawn while it is held, as far out as in front, both vehicles; none of it otherwise) | pass | yes | 05:01:44.712 PASSED: otb-seat-see-through (30.006 s) |
| otb-figure-answer | the figure's own answer (and, extended: its plate over none of the three buttons of the row) | pass | yes | 05:03:56.807 PASSED: otb-figure-answer (29.835 s) |
| otb-driver-out-of-sight | the driver's eyes go out of sight as the wearer crouches; the wheel and the seat's dressing | pass | yes | 05:06:26.939 PASSED: otb-driver-out-of-sight (47.518 s) |
| otb-handover | the handover from child to driver | pass | yes | 05:08:27.925 PASSED: otb-handover (17.511 s) |
| otb-switch-in-place | new: the same child on the same spot, the vehicle switched in place, from in front and from the seat | pass | yes | 05:10:34.660 PASSED: otb-switch-in-place (19.148 s) |

Notes
- 22 of 22 passed, each at the first attempt of this run.
- While the change was being made one run failed, `otb-switch-in-place` 04:08:59.459: the new check, not the Lens (it wanted the sight line in the middle of the gap between Switch and Leave; 0.6 m to the side the existing limit on where the group stands puts it 2.2 cm off the middle, still inside the gap). The check asks for the line inside the gap.
- `otb-switch-in-place` logged the worked case: a 0.87 m figure 1 m in front of the large pickup: HIDDEN (the line is 105.51 cm up there); after one pinch (checked: the wearer less than 0.001 cm from where they were): figure 100.00 cm from the hatchback's edge, 0.00 cm to the side, the line 57.65 cm up, SEEN, top 29.45 cm, plate "0.87 m / SEEN / from the driver's seat: / top 29 cm", caption "a two-year-old is never fully hidden here". From the hatchback's eye point the figure's head (67.6 to 87.1 cm) is over that line, its body reaches 66.2 cm. Switched there: 23 cm to go up, 10 cm to go at 10 cm under, then "Your 0.87 m figure is hidden"; back down: 23 cm to go. Kept on the summary card's and the corner button's switch as well; 40 cm to a side; and 130.00 cm from the edge after the edge was dragged 30 cm forward.
- Row as seen from 1 m: buttons 6.4 x 3.0, 6.4 x 3.0 and 3.7 x 3.0 degrees, gaps 1.51 and 1.51 degrees, the line 1.30 cm from both buttons beside it. Seat column: gaps 1.58 and 1.60 degrees, Switch 6.4 x 3.0 degrees.
- `otb-seat-see-through` logged, held: large pickup, strip from 0.00 to 282.45 cm (in front a head at the two-year-old's height first shows at 282.45 cm), marks at 100.0 and 200.0 cm, end line 189.4 cm long, "first shows / 2.8 m"; hatchback, strip from 0.00 to 432.27 cm (the same as in front; by hand 432.27), marks at 100.0 to 400.0 cm, "ground shows / 4.3 m".

## Run 14 (05:52 to 06:46 IST on 2 Dec, Lens Studio log times; final build: the seat view shows a bonnet again)

Build under test: the Run 13 build with one repair and one added line. From the driver's seat the dashboard strip and the dashboard face now start 15.3 degrees under level straight ahead, in both vehicles (they were 0.6 degrees under the bonnet edge), so a deep band of solid bonnet fills the view from the edge down to the dashboard: about 5.8 to 15.3 degrees on the large pickup, 9.8 to 15.3 on the hatchback. The strip is level and as wide as the body's outline at that height; the face runs down from it along the outline as before; the wheel is where it was (its top 17.2 degrees under level). While "Hold to see through the bonnet" is held only the bonnet goes see-through: the dashboard face, the strip and the wheel stay solid and are drawn after the figure, the tinted ground, its marks and their labels, so they stand in front of the figure's lower part. In front, while the tag reads HIDDEN and no figure has been left, the line under the tag reads "Next: pinch Leave my height here." (broken after its colon on the tag), and gives way to "Left here. Step back to see it." after the pinch. No sight-line calculation changed; the buttons and the sentence did not move.

Test changes: `otb-seat-see-through` checks the dashboard's angles from each vehicle's eye point and, while held, that the dashboard and wheel are solid and drawn in front; `otb-handover` checks the new line before the pinch (and its absence while SEEN), "Left here" after it, and the solid dashboard while held; `otb-driver-out-of-sight` asked for the face and wheel to be drawn before the figure and now asks for the strip and wheel after it. The pure-maths test is unchanged: 22 checks, all passing. Nothing in the Lens or the scenarios changed during the run (same file hashes before and after).

Test-only objects under the `TestTools` root, switched on for this run. LEAF 2.0.2, target preview, one scenario at a time, one RUNS line each, no FAILED line. Lens-side lines from `DefaultLeafScenarioManager`:

| Scenario | Done criterion / purpose | Result | First attempt | Lens-side line (time, duration) |
|---|---|---|---|---|
| otb-c1-pickup-and-swap | 1 | pass | yes | 05:52:42.967 PASSED: otb-c1-pickup-and-swap (4.416 s) |
| otb-c2-save-eye | 2 | pass | yes | 05:55:02.369 PASSED: otb-c2-save-eye (14.434 s) |
| otb-c3-crouch-flip | 3 | pass | yes | 05:57:23.124 PASSED: otb-c3-crouch-flip (16.275 s) |
| otb-c4-back-away-282 | 4 | pass | yes | 05:59:55.442 PASSED: otb-c4-back-away-282 (23.605 s) |
| otb-c5-step-past-end | 5 | pass | yes | 06:02:11.766 PASSED: otb-c5-step-past-end (7.044 s) |
| otb-c6-hatchback-57-6 | 6 | pass | yes | 06:04:28.978 PASSED: otb-c6-hatchback-57-6 (6.596 s) |
| otb-c7-drag-handle | 7 | pass | yes | 06:06:44.403 PASSED: otb-c7-drag-handle (7.877 s) |
| otb-c8-summary | 8 | pass | yes | 06:09:03.587 PASSED: otb-c8-summary (7.085 s) |
| otb-c9-seat-return | 9 | pass | yes | 06:11:28.607 PASSED: otb-c9-seat-return (16.179 s) |
| otb-c10-first-launch | 10 | pass | yes | 06:13:57.110 PASSED: otb-c10-first-launch (18.879 s) |
| otb-reach-ik | reach check | pass | yes | 06:16:24.380 PASSED: otb-reach-ik (16.103 s) |
| otb-bug-handle-limits | bug: handle limits | pass | yes | 06:18:53.375 PASSED: otb-bug-handle-limits (16.342 s) |
| otb-bug-no-end-text | bug: "no end" text | pass | yes | 06:21:12.492 PASSED: otb-bug-no-end-text (6.408 s) |
| otb-bug-save-eye-again | bug: second Save my eye | pass | yes | 06:23:32.172 PASSED: otb-bug-save-eye-again (5.843 s) |
| otb-bug-seat-after-drag | seat sentence and picture agree after a drag | pass | yes | 06:26:28.211 PASSED: otb-bug-seat-after-drag (26.524 s) |
| otb-hand-lost-pinch | lost hand mid-pinch | pass | yes | 06:29:04.439 PASSED: otb-hand-lost-pinch (15.747 s) |
| otb-hand-lost-drag | lost hand mid-drag | pass | yes | 06:31:41.833 PASSED: otb-hand-lost-drag (15.854 s) |
| otb-seat-see-through | "Hold to see through the bonnet" and the hidden ground while held (extended: the dashboard's top 13.5 to 15.5 degrees under level and at least 3.5 under the bonnet edge from each vehicle's eye point; held, the dashboard face, strip and wheel solid, cut by no depth and drawn after the figure and the whole hidden strip) | pass | yes | 06:34:33.918 PASSED: otb-seat-see-through (31.004 s) |
| otb-figure-answer | the figure's own answer | pass | yes | 06:37:29.058 PASSED: otb-figure-answer (30.742 s) |
| otb-driver-out-of-sight | the driver's eyes go out of sight as the wearer crouches; the wheel and the seat's dressing (its draw-order check now: strip and wheel after the figure) | pass | yes | 06:40:39.013 PASSED: otb-driver-out-of-sight (48.529 s) |
| otb-handover | the handover from child to driver (extended: HIDDEN with no figure, the "Next:" line; after the pinch "Left here"; held, the dashboard solid in front of the figure) | pass | yes | 06:43:19.408 PASSED: otb-handover (15.658 s) |
| otb-switch-in-place | the same child on the same spot, the vehicle switched in place | pass | yes | 06:46:03.828 PASSED: otb-switch-in-place (17.067 s) |

Notes
- 22 of 22 passed, each at the first attempt of this run. No run failed while the change was being made (working runs before the count: `otb-seat-see-through` 05:38:58, `otb-handover` 05:41:18, `otb-driver-out-of-sight` 05:44:09, all PASSED).
- `otb-seat-see-through` logged, from the eye point, the dashboard's top straight ahead: 15.30 degrees under level (the strip's far top edge; its near top edge 15.38, the face's top 15.35), the same for both vehicles; over the bonnet edge's width 14.35 to 15.38 (large pickup) and 14.41 to 15.38 (hatchback); the bonnet edge 5.76 and 9.84 degrees under level at its lowest. Held, both vehicles: face order 9, strip 11, wheel 11, each fully opaque and not depth tested; the figure 8, the tinted ground 6, its marks 5, their labels 7; buttons 12.
- `otb-handover` logged: SEEN with no figure, no line; HIDDEN with no figure, "Next: / pinch Leave my height here."; after the pinch, "Left here. Step back to see it."; after Start again, the "Next:" line again.
