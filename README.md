# Over the Bonnet

A Spectacles Lens for drivers and parents. You save where your eyes are in the driver's seat, then stand in front of the vehicle and crouch. The Lens shows whether your own head is hidden from the seat, and how far forward that stays true.

![Tall pickup, head at a two-year-old's height, tag reads HIDDEN](devpost/images/03-tall-pickup-hidden-at-two-year-old-height.jpg)
*A real Lens Studio preview frame. No glasses were used.*

**Finding (a model built from published figures):**
- **Tall pickup:** a standing two-year-old (87.1 cm [8]) is hidden for 282 cm in front of the bonnet edge [1, 5, 6].
- **Ordinary hatchback:** a standing two-year-old is never fully hidden. Only lower things are, for example the ground for 432 cm [5, 6, 7].

## Try it in the preview

1. Open the project in Lens Studio 5.23.2 and start the Preview in Interactive mode.
2. Keys: WASD to walk, Q to sink, E to rise, right-drag to look, click to pinch.
3. Pinch **Tall pickup**.
4. Optional: walk into the driver's seat and pinch **Save my eye**.
5. Stand about 1 m in front of the bonnet. The tag reads SEEN.
6. Hold Q down to the "age 2 · 87 cm [8]" mark on the ruler. The tag flips to HIDDEN, and the side view shows the sight line passing over your head.
7. Walk back with S. The tag flips to SEEN at the line on the ground, 282 cm from the edge.
8. Drag a bonnet-edge handle, pinch **Summary**, then **Switch vehicle** to **Hatchback**.

## How it was planned and built

- Plan: the event's plan-lens skill produced [devpost/design-brief.md](devpost/design-brief.md) (approved). Every number's source is in [devpost/sources.md](devpost/sources.md).
- Build: one person with a coding agent, using Snap's CLAD plugin (ls-clad 1.1.0) and the Lens Studio MCP server. Scene edits, compiles, camera moves, hand simulation, captures and LEAF runs all went through the MCP.
- Interaction: Spectacles Interaction Kit and UI Kit.

## Tests

LEAF 2.0.2 scenarios in `Assets/Tests/`, run in the preview (Run 2).

| # | Done criterion | Result |
|---|---|---|
| 1 | Choose and swap vehicle | pass |
| 2 | Save my eye | pass |
| 3 | Crouch flips SEEN to HIDDEN | pass |
| 4 | Backing away flips at 282 cm | pass |
| 5 | Stepping past the edge's end reads SEEN | pass |
| 6 | Hatchback flips at 57.6 cm | pass |
| 7 | Dragging a handle updates everything | pass |
| 8 | Summary numbers | pass |
| – | Reach check (simulated arm) | pass |

The reach check failed once in Run 1 and found a real fault, which was fixed. After Run 2, three display-only changes were made; only criteria 3 and 5 were rerun on that final build (both pass). Full log: [tests/leaf-results.md](tests/leaf-results.md).

Maths test, outside Lens Studio (16 checks pass):

```
node --test tests/sightline.test.mjs
```

## Where the numbers come from

Every vehicle number lives in `Assets/Scripts/VehicleConfig.ts` with its source number; a check script (`python3 tests/check_config.py`) fails if any other script repeats one. Bonnet heights are published [1, 7]. Eye heights [6] and the eye-to-edge distance [5] are typical values for a class of vehicle, not either vehicle's own seat. See [devpost/sources.md](devpost/sources.md).

## Not proven

- It has never run on Spectacles. Carrying the saved eye point from the seat to the bonnet depends on tracking that the preview makes perfect.
- The hidden distances model a class of vehicle; they do not measure one.
- Source [6] was opened once and not re-checked.
- It is geometry, not a safety system. It does not replace looking.

## File map

- `Assets/Scripts/`: `OverTheBonnetMain.ts` (flow), `SightLine.ts` (all maths, no Lens Studio imports), `VehicleConfig.ts`, `StandInBuilder.ts`, `OverlayVisuals.ts`, `SideViewDiagram.ts`, `VehicleChooserUI.ts`, `BonnetControlsUI.ts`, `BonnetLabelsUI.ts`, `SummaryCardUI.ts`, `SceneUtil.ts`, `LensDefaults.ts`
- `Assets/Tests/`: `LeafIndex.ts`, `OtbC1`–`OtbC8` scenarios, `OtbReachIK.ts`, `OtbLeafHelpers.ts`
- `tests/`: `sightline.test.mjs` (Node maths test), `check_config.py` (one config file holds the numbers), `leaf-results.md` (both LEAF runs)
- `devpost/`: brief, sources, description, `images/`
