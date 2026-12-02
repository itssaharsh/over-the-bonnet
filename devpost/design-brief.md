---
status: approved
---

# Design brief: Over the Bonnet

## The one spatial moment
I have sat in the driver's seat of a tall pickup and pinched to save where my eyes are. Now I stand in front of it and crouch to the height of a two-year-old. A line of light runs from the driver's eye, over the front edge of the bonnet, and passes over my head: the Lens shows that I am hidden from the seat, and how far in front of the vehicle that stays true. Then I switch to an ordinary car and do the same, and see that it hides only low things.

## Why it belongs on glasses
- Uses: draws in the world (the sight line and the hidden strip sit on the vehicle and the ground they are about); leaves your body free (my own head is the thing being tested, so I walk and crouch with nothing in my hands).
- Why it's better than the phone or laptop version: the Lens tests where my own head is, so I play both the driver and the child, alone, with no second person. That is my design call. A phone would have to be held at the child's height and read at the same time, and someone else would have to sit in the seat.

## Product or overlay
- Type: overlay: it responds to something real, a vehicle.
- What the real version would sense: nothing is recognized. I give it three points by pinching: my eye position in the seat, and the two ends of the bonnet's front edge. After that it uses only where my head is and how high.
- Stand-in for the preview: two plain virtual vehicles, both selectable in the Lens, built from published figures. None of the numbers is my own measurement. Every number is listed with its source in `devpost/sources.md` and carries its source number on screen.
  - Tall pickup: bonnet front edge 115.6 cm high [1], driver eye 140.2 cm high [6, typical], eye to front edge 243.8 cm [5, typical], edge width 189.4 cm [10].
  - Ordinary hatchback: bonnet 75 cm high [7], driver eye 117.3 cm high [6, typical], eye to front edge 243.8 cm [5, typical].
  - A standing two-year-old is 87.1 cm tall [8].
  - The pinched points start at these published positions and can be saved or dragged for real; everything the Lens shows is worked out from the points and from my head.
- All vehicle numbers live in one config file, so measured numbers can replace them later without touching anything else.

## Where things live
- Where the user is looking during the main task: at the front of the bonnet and the ground just in front of it, from 0.5 to 3 m away, head low.
- Vehicle choice: two big buttons, Tall pickup and Hatchback, about 1 m in front of me at the start, a little below eye level (default).
- Driver's eye marker: a small bright dot at the eye point inside the vehicle, about 3 cm across (default), with its height in cm and source number.
- Bonnet edge: a thin line between the two ends of the bonnet's front edge, with a grab handle about 6 cm across at each end (default), and its height in cm with source number.
- Sight line: a thin bright line from the driver's eye marker, over the bonnet edge, down to where it meets the ground, drawn in line with where I am standing.
- Hidden strip: the ground between the bonnet and the point where the sight line lands, tinted, as wide as the bonnet edge (default).
- State tag: one big word, SEEN or HIDDEN, on the front face of the bonnet where I am already looking, about 30 cm wide (default), with two numbers under it: my head height now, and the height below which nothing shows at the spot where I stand.
- Two-year-old mark: a short line at 87.1 cm on a slim upright ruler at the bonnet's front corner, labelled "age 2 · 87 cm [8]" (default), so I can see when my head is at a two-year-old's height.
- My-height mark: a short line on the ground at the distance where something as tall as my head is now would first show from the seat (default).
- Summary card: beside the bonnet's front, about 40 cm wide (default), listing how far in front of the bonnet edge the ground, a 30 cm thing, a 50 cm thing and a standing two-year-old stay hidden, each number with its source numbers. Tall pickup: 1,146, 848, 650 and 282 cm. Hatchback: 432, 259 and 144 cm, and "never fully hidden" for the two-year-old.

## Hands and input
- Choose vehicle: pinch one of two big buttons.
- Save my eye: pinch one big button while sitting in the driver's seat. Until I do, the eye marker sits at the published typical eye point.
- Bonnet edge ends: grab and drag the two handles. Dragging them up or down changes the edge height.
- Summary: pinch one big button on the bonnet's front face (default).
- Switch vehicle and Start again: big buttons on the summary card (default).
- Targets are big and highlight when aimed at.
- Voice (if any) and the button that does the same job: no voice.

## When things show
- Vehicle buttons: show at the start, and again from the summary card.
- Save my eye button: shows when I am in the driver's seat and have not saved yet, then hides.
- Driver's eye marker and bonnet edge line: show once a vehicle is chosen, and stay.
- Sight line, hidden strip, state tag, two-year-old mark and my-height mark: show only when I am in front of the vehicle, within 5 m of the bonnet edge (default). They hide when I walk away or round to the side.
- State tag reads SEEN when my head is above the sight line and HIDDEN when it is below, wherever the driver's line of sight to my head crosses the bonnet's front edge. Where that line of sight passes beside the end of the edge, the tag reads NOT CHECKED HERE.
- A number changes its source number to "set by you" when I have saved my own eye or dragged a handle.
- Summary card: shows when I pinch Summary, hides when I pinch it again or start again (default).
- If something needs attention out of view: none.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. Pinching Tall pickup or Hatchback shows that vehicle with its eye marker and bonnet edge, each labelled with its height and source number; pinching the other swaps it.
2. Tall pickup: sitting in the driver's seat, pinching Save my eye moves the eye marker to my head and shows its height above the ground.
3. Tall pickup: standing 1 m in front of the bonnet at full height, the tag reads SEEN. Holding Q to sink to the two-year-old mark, it flips to HIDDEN as my head goes under the sight line, and the line is drawn passing over my head. Rising flips it back.
4. Tall pickup: staying at the two-year-old mark and backing away, the tag flips from HIDDEN to SEEN at the my-height mark on the ground, 282 cm from the bonnet edge with the published points, not before.
5. Staying low and stepping sideways, the tag keeps reading HIDDEN while the driver's line of sight to my head still crosses the bonnet's front edge (1 m in front of the large pickup, that is out to about 1.3 m from its centre). Once that line passes the end of the edge, the tag reads NOT CHECKED HERE. Changed on 1 December: this criterion first asked for SEEN there, but the Lens has no model of the vehicle's sides, so SEEN would be a false all-clear.
6. Hatchback: standing 1 m in front with my head at the two-year-old mark, the tag reads SEEN; it flips to HIDDEN only when I sink below the sight line, 57.6 cm at that spot with the published points.
7. Dragging a bonnet-edge handle up or down moves the sight line, the hidden strip and the numbers at once, and the edge's source number changes to "set by you".
8. Pinching Summary shows the hidden distances for the chosen vehicle, worked out from the current points: 1,146, 848, 650 and 282 cm for the tall pickup; 432, 259, 144 cm and "never fully hidden" for the hatchback.

## Out of scope
- Recognizing a vehicle or anything else.
- The sides and rear of the vehicle, the windscreen pillars, mirrors and cameras.
- Remembering the saved points between sessions.
- Any person other than the wearer. Nobody is recorded, identified or followed.
- Any safety claim. This is geometry from three points and my head; it does not replace looking.

## Risks and open questions
- The eye heights and the eye-to-edge distance are typical published values for a class of vehicle, not either vehicle's own seat. The bonnet heights are the published ones. So the hidden distances are a model of that kind of vehicle, not a measurement of one.
- The ordinary car hides low things (a crawling child, a child bending for a ball, a pet), never a standing two-year-old. The Lens and the write-up say so plainly.
- Carrying the saved eye point from the seat to the front of the vehicle depends on tracking that the preview makes perfect. Feel unproven.
- A plain stand-in vehicle can look like a classroom exercise; the live numbers, the source numbers and the moving handles have to show that it is worked out, not scripted.
- Vehicle and publisher names stay out of the Lens itself (the video must not show third-party trademarks); they are in `devpost/sources.md`.

## Changes I approved after the first review (29 November)
The first review was also run by AI agents acting as judges; I approved the changes below.
- The driver's-seat return: after crouching in front, I pinch to leave a marker at my head height where I stand. Then I go back to the driver's seat and look: the bonnet hides the marker, and the Lens says so from the same calculation. A marker left at full adult height stays in sight. So I play the child and then the driver, alone.
- The Lens starts with the large pickup already in place, so the main moment is reachable in about ten seconds with no setup. Switching vehicle is one pinch.
- Plain words: the tag reads "HIDDEN from the driver's seat" or "SEEN from the driver's seat"; the first thing I read says what to do (walk to the front and crouch).
- Distances are in metres, with a range across the published eye heights instead of one bare number (see `devpost/sources.md`).
- The hidden strip on the ground carries metre marks.
- Vehicles are named by type only, "Large pickup" and "Mid-size hatchback". Each number carries a short label, "Source 1", "Source 2", matching `devpost/sources.md`.
- Less clutter: no label crosses another or the sight line in the main views.
- New done criteria: 9. With a marker left at 87.1 cm, 1 m in front of the large pickup, sitting in the driver's seat shows the marker hidden behind the bonnet and the Lens says it is hidden; a marker left at 150 cm is in sight and the Lens says so. 10. On first launch, with no pinch at all, walking to 1 m in front of the large pickup and sinking to the two-year-old mark shows HIDDEN.

## Changes made after AI reviews (from 30 November; each change below was made between 30 November and 2 December)
The reviews were run by AI agents acting as judges, not by people. Each change answers a finding that several of them shared. One change at a time, with the LEAF scenarios rerun after each.
- The tag sits on a plate so HIDDEN and SEEN can be read; the side view and the eye, edge and age-2 labels sit on plates too.
- Done criterion 5 was rewritten (see above): the tag gives SEEN or HIDDEN wherever the driver's line of sight crosses the bonnet's front edge, and NOT CHECKED HERE beyond its ends.
- The marker left by "Leave my height here" is a plain figure as tall as my head, not a pole, so what is hidden reads as a small person.
- In the driver's seat, a press-and-hold button, "See through the bonnet", shows the figure behind the bonnet for as long as it is held, marked "Not what the driver sees".
- Once a figure is left it carries its own answer from the driver's seat (HIDDEN, SEEN with the centimetres that show, or NOT CHECKED HERE) on a plate beside its head and in its colour, and my own tag is headed "You:", so the two answers cannot be confused. From the seat the plate is off.
- The stand-in reads as a vehicle. From the front the bonnet is solid and a plain driver sits at the eye point, so the driver's eyes go out of my sight behind the bonnet edge at the moment the tag turns HIDDEN (the top of the head a little later). Each stand-in has a plain grille, lamps, bumper, mirrors and windscreen frame, and the seat view has pillars, a dashboard strip and a wheel rim. All of that is dressing; none of it is in the sight-line calculation.
- The main view says what the calculation says: the driver has eyes drawn at the eye height used; the side view shows the vehicle, the driver and me, and its caption is the answer for a standing two-year-old (2.8 m for the large pickup, with its range; "never fully hidden here" for the hatchback); the summary card leads with that answer and puts the ground last; the seat's dashboard strip, pillars and wheel rim stay in one place.
- The handover is told and marked: after the pinch the Lens says "Left here. Step back to see it.", then "Now go to the driver's seat: the yellow ring.", with a yellow ring at the driver's eyes; from the seat the wheel is centred on the driver and a dashboard sits under the windscreen, as seen from the front; within 2 m of the bonnet the eye and edge labels step back.
- "Switch vehicle" is on the main button row and in the seat, and keeps me and the figure where we are, so the same child on the same spot is compared across the two vehicles in one pinch. While "Hold to see through the bonnet" is held, the seat also shows the tinted ground where a two-year-old is hidden. The dashboard sits low enough that the seat view is a bonnet with nothing showing over it.
- New done criterion: 11. With a figure left at 87.1 cm, 1 m in front of the large pickup, sitting in the driver's seat and holding "See through the bonnet" shows the figure through the bonnet with the words "Not what the driver sees"; letting go makes the bonnet solid again; the sentence about the figure does not change. 12. With a figure left 1 m in front of the large pickup, standing back from it: at 87.1 cm its plate reads HIDDEN from the driver's seat; at 150 cm it reads SEEN with the top 44 cm; my own tag is headed "You:". 13. Standing 1 m in front of the large pickup I can see the driver over the bonnet and the tag reads SEEN; sinking to the two-year-old mark, the driver's eyes go out of sight behind the bonnet edge as the tag turns HIDDEN, and come back as I rise. 14. After I leave a figure and step back, the Lens tells me to go to the driver's seat and a yellow ring marks the driver's eyes; in the seat the ring and that line are gone and I am behind a wheel and dashboard; Start again clears them. 15. With a figure left at 87.1 cm, 1 m in front of the large pickup (HIDDEN), one pinch of Switch vehicle leaves me and the figure in place and the figure reads SEEN with its top 29 cm on the hatchback; from the hatchback's seat its head shows over the bonnet.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.
- Keep every vehicle number and its source number in one config file that the scripts read; nothing else holds a vehicle number.
- On screen, name the vehicles only as "Tall pickup" and "Hatchback"; show source numbers in square brackets, not publisher or maker names.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
