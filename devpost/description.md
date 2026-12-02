## What it does

**Be the toddler, then the driver.** Crouch to a two-year-old's height in front of a life-size pickup and watch the driver's eyes disappear behind the bonnet (hood). Leave a figure your height, sit behind the wheel, and find it gone.

Over the Bonnet is a walk-round lesson on Spectacles, done once, for anyone about to drive something taller than they are used to. It runs in the Lens Studio preview on two life-size stand-in vehicles; it has not run on glasses or beside a real car.

- In front, a tag reads HIDDEN or SEEN from the driver's seat for my own head. A line of sight works both ways, so the driver's eyes drop behind the bonnet at the same moment.
- "Leave my height here" leaves a child-sized figure with its own answer. A yellow ring shows me to the driver's seat.
- From the seat the bonnet shows nothing. Holding one button turns the bonnet see-through: the child was there all along.
- "Switch vehicle" keeps me and the figure in place: the large pickup hides a standing two-year-old out to about 2.8 m (2.1 to 4.7 m across published driver eye heights); the mid-size hatchback never fully hides one.
- "Save my eye" and two handles on the bonnet edge fit it to a real vehicle. That part has not been tried on one.

## Who it's for

Anyone moving to a taller vehicle, and parents of small children around one. Testers measure this blind zone with a cone, a tape and a second person in the seat (Source 2). Here one person is both, hands free, at life size. One published test of 15 vehicles found zones up to 15 feet for a full-size pickup, in a report headed "The victims are often children, experts say" (Source 4).

## How I built it

I planned it with the Devpost Learn skill pack, which wrote the design brief. A coding agent built it with Snap's CLAD plugin through the Lens Studio MCP, from the Specs Base Template; nothing else existed before the submission period. Every vehicle number is a published figure in one config file, cited in the sources file. One sight-line calculation gives every answer. 22 LEAF scenarios pass in the preview.

## What I learned

- A 75 cm bonnet never fully hides a standing two-year-old. I changed the story instead of forcing it.
- SEEN beside the bonnet was a false all-clear, because the sides are not modelled. It now says NOT CHECKED HERE.
- A test that passed only 4 times in 10 was a real fault: a dragged handle did not always follow the hand.
- The reviews that drove these changes were run by AI agents. No other person has tried the Lens.

## What's next

Run it on Spectacles beside a real parked car and compare it with a tape measure. The model may overstate distances, and the limits are listed in the repository: https://github.com/itssaharsh/over-the-bonnet
