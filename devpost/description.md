## What it does

Over the Bonnet is a Spectacles Lens. I sit in the driver's seat and pinch to save where my eyes are. Then I stand in front of the vehicle and crouch. A sight line runs from the driver's eye over the bonnet's front edge, and a tag on the bonnet reads SEEN or HIDDEN for my own head. A line on the ground shows how far forward I stay hidden.

There are two stand-in vehicles built from published figures. For the tall pickup, a standing two-year-old (87.1 cm [8]) is hidden for 282 cm in front of the bonnet edge [1, 5, 6]. The hatchback, with a 75 cm bonnet [7], never fully hides a standing two-year-old. It hides only lower things, such as the ground for 432 cm [5, 6, 7]. The Lens says so plainly.

## Who it's for

Drivers and parents who want to see, at full scale, what a tall bonnet hides. My design call was to test where my own head is, so one person plays both the driver and the child, alone, with nothing in their hands.

## How I built it

I planned it with the event's plan-lens skill, which produced an approved design brief and a sources file. A coding agent built it through Snap's CLAD plugin in Lens Studio 5.23.2. Scene edits, compiles, preview camera moves, hand simulation, captures and LEAF runs all went through the Lens Studio MCP. I had no glasses, so everything runs in the preview.

Every vehicle number sits in one config file with its source number. All sight-line maths is in one file with no Lens Studio imports, checked with Node (16 checks). One LEAF scenario per done criterion, plus a reach check: 9 of 9 pass.

## What I learned

- I had no taped measurements of a real vehicle, so both stand-ins use only published figures, each labelled with its source, and the typical ones are marked as typical.
- Working the numbers showed that a 75 cm bonnet [7] never fully hides a standing two-year-old. I changed the story instead of forcing it.
- Seen end-on from my own head, the sight line did not read as passing overhead. I added a live side view drawn from the same calculation.
- The reach check found a real fault: after "Start again", the chooser kept re-placing itself for ten frames, so a reaching hand never arrived.
- LEAF 4.0 did not compile against the template's Interaction Kit 0.18; LEAF 2.0.2 did.
- Lens Studio crashed when several scripts changed at once, so I changed them one at a time.

## What's next

Run it on Spectacles to test whether the saved eye point holds from the seat to the bonnet. Replace the typical eye heights [6] and eye-to-edge distance [5] with measured ones, and re-check source [6].
