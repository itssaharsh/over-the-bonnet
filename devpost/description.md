## What it does

Over the Bonnet is a Spectacles Lens. I stand in front of a vehicle and crouch to a two-year-old's height. A sight line runs from the driver's eye over the bonnet's front edge, and a tag on the bonnet reads "HIDDEN from the driver's seat" or "SEEN from the driver's seat" for my own head. Then I pinch to leave a marker at my head height, walk to the driver's seat and look for it. The bonnet hides it, and the Lens says so from the same calculation.

There are two stand-in vehicles built from published figures. In front of the large pickup, a standing two-year-old (0.87 m, Source 8) is hidden for about 2.8 m from the bonnet edge, and between 2.1 m and 4.7 m across the published driver eye heights (Sources 1, 5, 6). The mid-size hatchback, with a 75 cm bonnet (Source 7), never fully hides a standing two-year-old. It hides only lower things, such as the ground for about 4.3 m (Sources 5, 6, 7). The Lens says so plainly. The source numbers match `devpost/sources.md` in the repository.

## Who it's for

Drivers and parents who want to see, at full scale, what a tall bonnet hides. My design call was to test where my own head is, so one person plays both the child and the driver, alone, with nothing in their hands.

## How I built it

I planned it with the event's plan-lens skill, which produced an approved design brief and a sources file. A coding agent built it through Snap's CLAD plugin in Lens Studio 5.23.2. Scene edits, compiles, preview camera moves, hand simulation, captures and LEAF runs all went through the Lens Studio MCP. I had no glasses, so everything runs in the preview.

Every vehicle number sits in one config file with its source number. None of them is my own measurement. All sight-line maths is in one file with no Lens Studio imports, checked with Node (21 checks pass). There is one LEAF scenario per done criterion: all ten pass on the current build. A further reach check with LEAF's simulated arm fails on the buttons under the tag, and I have not yet found out why.

## What I learned

- I had no taped measurements of a real vehicle, so both stand-ins use only published figures, each labelled with its source, and the typical ones are marked as typical.
- Working the numbers showed that a 75 cm bonnet (Source 7) never fully hides a standing two-year-old. I changed the story instead of forcing it.
- The hidden distance depends strongly on the driver's eye height, so the Lens shows a range across the published eye heights, not one bare number.
- Seen end-on from my own head, the sight line did not read as passing overhead. I added a live side view drawn from the same calculation.
- From the seat, the first bonnet was slightly see-through and a floating label gave the marker away. The bonnet is now solid from the seat and the marker is hidden by the bonnet itself, not by a script.
- LEAF 4.0 did not compile against the template's Interaction Kit 0.18; LEAF 2.0.2 did.
- Lens Studio crashed when several scripts changed at once, so I changed them one at a time.

## What's next

Run it on Spectacles to test whether the saved eye point holds from the seat to the bonnet, and whether a real hand reaches the buttons. Replace the typical eye heights (Source 6) and eye-to-edge distance (Source 5) with measured ones, and re-check source 6.
