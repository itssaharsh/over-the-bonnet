## What it does

**Be the toddler, then the driver.** Crouch to a two-year-old's height in front of a life-size pickup and watch the driver's eyes disappear behind the bonnet. Leave a figure your height, sit behind the wheel, and find it gone. It is for the moment before you pull away in something tall: a parent, or anyone who drives a vehicle higher than they are used to.

Over the Bonnet is a Spectacles Lens for parents and for anyone who drives something tall. It runs in the Lens Studio preview on two life-size stand-in vehicles; it has not run on glasses or beside a real car. A driver cannot see what stands close in front of a high bonnet (hood): one published test of 15 vehicles measured front blind zones from about 1 m for a small sports car to as much as 15 feet, about four and a half metres, for a full-size pickup, in a report headed "The victims are often children, experts say" (Source 4).

I stand in front of a vehicle with a plain driver at the wheel and crouch to a two-year-old's height. As I sink, the driver's eyes drop behind the bonnet edge: a line of sight works both ways. A sight line runs from the driver's eye over the bonnet's front edge, and a tag on the bonnet reads "HIDDEN from the driver's seat" or "SEEN from the driver's seat" for my own head. Then I pinch to leave a plain child-sized figure standing at my head height, walk to the driver's seat and look for it. The bonnet hides it, and the Lens says so from the same calculation. Holding one button makes the bonnet see-through for a moment: the figure was there all along.

Testers measure this zone with a driver in the seat, a traffic cone in front and a tape measure (Source 2). Here one person is the cone and then the driver, and the answer is for their own height at the spot where they stand.

What is in the Lens:
- A driver at the eye point and a solid bonnet, so I see for myself the moment the driver's eyes can no longer see me.
- A tag that reads HIDDEN or SEEN from the driver's seat, with my head height and the height below which nothing shows at that spot.
- A live side view of the vehicle, the driver, the sight line and me, with the headline under it: "a two-year-old is hidden out to 2.8 m", and the range across published driver eye heights.
- **Leave my height here**, which leaves a figure as tall as my head, with its own answer beside it ("0.87 m, HIDDEN from the driver's seat"), to look for from the seat.
- A handover that tells me what to do: "Left here. Step back to see it.", then "Now go to the driver's seat: the yellow ring.", with a ring at the driver's eyes; in the seat, a wheel and dashboard that match what I saw from the front.
- **Hold to see through the bonnet**, a press-and-hold in the seat. The bonnet alone turns see-through: the figure is standing there, 1 m beyond the edge, and a green line marks where a two-year-old would first show, 2.8 m out. It is marked "Not what the driver sees".
- A hidden strip on the ground with metre marks, and a mark where my height first shows.
- **Switch vehicle**, on the main button row and in the seat. I and the figure stay where we are, so one pinch shows the same child hidden by the large pickup and seen from the mid-size hatchback (its top 29 cm).
- **Save my eye** in the seat and two handles on the bonnet edge, to fit the Lens to a real vehicle. This part has not been tried on a real vehicle.
- **Summary**, a card of hidden distances, led by a standing two-year-old (0.87 m), then things 0.50 m and 0.30 m tall, then the ground.

There are two stand-in vehicles built from published figures. The one the Lens calls a large pickup uses the bonnet height of a model sold in the United States as a mid-size pickup (full-size pickups are taller still), and the hatchback uses that of a compact car. In front of the large pickup, a standing two-year-old (0.87 m, Source 8) is hidden for about 2.8 m from the bonnet edge, and between 2.1 m and 4.7 m across the published driver eye heights (Sources 1, 5, 6). The mid-size hatchback, with a 75 cm bonnet (Source 7), never fully hides a standing two-year-old. It hides only lower things, such as the ground for about 4.3 m (Sources 5, 6, 7). The Lens says so plainly.

The distances are a model and may run long: the eye-to-edge distance is a published upper limit, and for a 29-inch cone the model gives 4.2 m where one tester measured 1.5 to 3.0 m for most SUVs, minivans and pickups. The 11.5 m the Lens shows for the large pickup is where the sight line meets the ground itself, not a child's height. The source numbers match the sources file in the repository: https://github.com/itssaharsh/over-the-bonnet/blob/main/devpost/sources.md

## Who it's for

Drivers and parents who want to see, at full scale, what a tall bonnet hides. My design call was to test where my own head is, so one person plays both the child and the driver, alone, with nothing in their hands. On a real vehicle it is for a parked car with the engine off and nobody at the controls.

## How I built it

I planned it with the Devpost Learn skill pack (its plan-lens skill), which produced an approved design brief and a sources file. A coding agent built it through Snap's CLAD plugin in Lens Studio 5.23.2, starting from the Specs Base Template with its Interaction Kit and UI Kit packages; nothing else existed before the submission period. Scene edits, compiles, preview camera moves, hand simulation, captures and LEAF runs all went through the Lens Studio MCP. I had no glasses, so everything runs in the preview.

Every vehicle number sits in one config file with its source number. None of them is my own measurement. All sight-line maths is in one file with no Lens Studio imports, checked with Node (22 checks pass). There is one LEAF scenario per done criterion, plus a reach check with LEAF's simulated arm, four scenarios for bugs found in a sweep and in review, two for a hand lost mid-pinch and mid-drag, one for the see-through button, one for the figure's own answer and one that checks the driver's eye is blocked from view exactly when the tag says HIDDEN, one for the handover and one for switching vehicle in place. 22 of 22 pass on the current build at the first attempt. Two that had failed now and then were run ten times each at normal and slowed preview speed until the cause was known.

## What I learned

The reviews below were run by AI agents acting as judges. No person other than me has tried the Lens.

- I had no taped measurements of a real vehicle, so both stand-ins use only published figures, each labelled with its source, and the typical ones are marked as typical.
- Working the numbers showed that a 75 cm bonnet (Source 7) never fully hides a standing two-year-old. I changed the story instead of forcing it.
- The hidden distance depends strongly on the driver's eye height, so the Lens shows a range across the published eye heights, not one bare number.
- Seen end-on from my own head, the sight line did not read as passing overhead. I added a live side view drawn from the same calculation.
- From the seat, the first bonnet was slightly see-through and a floating label gave the marker away. The bonnet is now solid from the seat and the marker is hidden by the bonnet itself, not by a script.
- A sweep of every path found four faults the ten criteria had missed: handles with no limits, a "no end m" label, a Save my eye that could not be redone, and a pinch that still counted after the hand was lost. Each now has its own LEAF scenario.
- The reach check failed after a layout change. The cause was in the test, not the Lens: the first reach of a newly made simulated arm fails on any button.
- An AI review agent I ran as a mock judge found that the word HIDDEN, the one the Lens turns on, could not be read against the stand-in's glass (about 1:1 contrast). It now sits on a plate at about 4.9:1.
- Past the end of the bonnet the Lens used to say SEEN, as my brief first asked. The AI reviews showed that was a false all-clear, because the vehicle's sides are not modelled. It now says SEEN or HIDDEN wherever the driver's line of sight crosses the bonnet edge, and "NOT CHECKED HERE" beyond that. I rewrote that criterion in the brief.
- The AI reviews said the payoff could not be seen: from the seat, "hidden" was an empty bonnet and the hidden thing was a pole. The marker is now a small figure, and one held button shows it behind the bonnet.
- The AI reviews asked why they could still see the driver's eye while the tag said HIDDEN. The stand-in was glass. With a solid bonnet and a driver at the eye point, the geometry shows itself, with no script deciding it.
- A test that failed once, and then passed only 4 times in 10 when I counted, turned out to be a real fault: at low frame rates a dragged handle swung away from the hand. Counting runs found it; "cause not proven" would have hidden it.
- LEAF 4.0 did not compile against the template's Interaction Kit 0.18; LEAF 2.0.2 did.
- Lens Studio crashed when several scripts changed at once, so I changed them one at a time.

## What's next

Why this is a Lens for glasses and not a web page: my own head is the thing being tested, at life size, with nothing in my hands, and the part still to prove is standing it beside a real car.

- Run it on Spectacles beside a real parked vehicle: whether the saved eye point holds from the seat to the bonnet, whether a real hand reaches the buttons, and how the model's distance compares with a tape measure.
- A "My vehicle" mode with no stand-in body, and a way to set the floor (today it is taken as 1.50 m below where the head starts).
- A row of figures at 1 to 5 m, each with its own answer, so the hidden ground is read at a glance.
- Replace the typical eye heights (Source 6) and eye-to-edge distance (Source 5) with measured ones, and re-check source 6.
