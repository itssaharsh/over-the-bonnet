**Be the toddler, then the driver.** A Snap Spectacles Lens that shows what the driver of a tall vehicle cannot see, built with the CLAD plugin through the Lens Studio MCP and shown in the Lens Studio preview.

## Inspiration

A driver cannot see what stands close in front of a high bonnet (hood). One published test of 15 vehicles found front blind zones of up to 15 feet for a full-size pickup, in a report headed "The victims are often children, experts say" (Source 4). Testers measure that zone with a cone, a tape and a second person in the seat (Source 2). A number on a page is easy to forget. My design call was to make one person the cone and then the driver, at life size, with nothing in their hands.

## What it does

Over the Bonnet is a walk-round lesson, done once, for anyone about to drive something taller than they are used to. It runs in the Lens Studio preview on two life-size stand-in vehicles.

- I crouch to a two-year-old's height in front of a large pickup. A tag reads HIDDEN from the driver's seat, and the driver's eyes drop behind the bonnet at the same moment: a line of sight works both ways.
- "Leave my height here" leaves a child-sized figure with its own answer. A yellow ring shows me to the driver's seat.
- From the seat the bonnet shows nothing. Holding one button turns the bonnet see-through: the child was there all along.
- "Switch vehicle" keeps me and the figure in place. The large pickup hides a standing two-year-old out to about 2.8 m (2.1 to 4.7 m across published driver eye heights). The mid-size hatchback never fully hides one.
- "Save my eye" and two handles on the bonnet edge fit it to a real vehicle. That part has not been tried on one.

## How we built it

I planned it with the Devpost Learn skill pack, whose plan-lens skill wrote the design brief. A coding agent built it with Snap's CLAD plugin, working inside Lens Studio 5.23.2 through the Lens Studio MCP: scene edits, compiles, preview camera moves, pinches, captures and every LEAF run. It started from the Specs Base Template with the Spectacles Interaction Kit and UI Kit; nothing else existed before the submission period. Every vehicle number is a published figure kept in one config file and cited in the sources file. One sight-line calculation gives every answer.

## Challenges we ran into

- I had no glasses and no measured vehicle, so everything runs in the preview on stand-ins built from published figures, and the Lens shows a range, not one bare number.
- The first version said SEEN beside the bonnet. That was a false all-clear, because the vehicle's sides are not modelled. It now says NOT CHECKED HERE.
- One test passed only 4 times in 10. Counting runs showed a real fault: at low frame rates a dragged handle did not follow the hand.
- Lens Studio crashed when two scripts changed at once, so every change went in one file at a time.

## Accomplishments that we're proud of

- The driver's eyes disappearing is not scripted. The bonnet is solid, and a test checks that the line from my head to the driver's eye is blocked exactly when the tag says HIDDEN.
- 22 LEAF scenarios pass in the preview, and the sight-line maths has its own 22 checks outside Lens Studio.
- Every number on screen carries its source, and the limits are written down.

## What we learned

- A 75 cm bonnet never fully hides a standing two-year-old. I changed the story instead of forcing it.
- Telling is not showing: the Lens only worked once a figure, a driver and a see-through bonnet made the result visible.
- The reviews that drove these changes were run by AI agents. No other person has tried the Lens.

## What's next for Over the Bonnet

Run it on Spectacles beside a real parked car and compare it with a tape measure. Add a mode with no stand-in body and a way to set the floor. The model may overstate distances; the limits are listed in the repository: https://github.com/itssaharsh/over-the-bonnet
