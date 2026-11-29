---
status: draft
---

# Design brief: Over the Bonnet

## The one spatial moment
I have sat in the driver's seat of my own car once and pinched to save where my eyes are. Now I stand in front of the car and lower my head to a small child's height. A line of light runs from the driver's eye, over the front edge of the bonnet, down to the ground. When my head drops under that line, the Lens tells me I am hidden from the seat, and shows how far in front of the car that stays true.

## Why it belongs on glasses
- Uses: draws in the world (the sight line and the hidden strip sit on the car and the ground they are about); leaves your body free (my own head is the thing being tested, so I walk and crouch with nothing in my hands).
- Why it's better than the phone or laptop version: the test object is my head. The glasses know where my head is and how high it is, both in the seat and in front of the car, so I can be the driver's eye and then the child, alone. A phone would have to be held at the child's height and read at the same time, and a second person would have to sit in the seat.

## Product or overlay
- Type: overlay: it responds to something real, my own car.
- What the real version would sense: nothing is recognized. I give it three points by pinching: my eye position in the seat, and the two ends of the bonnet's front edge. After that it uses only where my head is and how high.
- Stand-in for the preview: a plain virtual car built to my own car's numbers stands in for the real one. Eye height in the seat 120 cm, bonnet front-edge height 80 cm, eye-to-front-edge distance 210 cm, bonnet width 130 cm. These four are my estimates for my own car, not taped. Overall size is 399.5 cm long, 168 cm wide, 152 cm high, wheelbase 245 cm. The three pinched points are placed on this car for real, and everything the Lens shows is worked out from them and from my head.

## Where things live
- Where the user is looking during the main task: at the front of the bonnet and the ground just in front of it, from 0.5 to 3 m away, head low.
- Driver's eye marker: a small bright dot at the saved eye point inside the car, 120 cm above the ground, about 3 cm across (default).
- Bonnet edge: a thin line between the two pinched ends, 130 cm long, 80 cm above the ground, with a grab handle about 6 cm across at each end (default).
- Sight line: a thin bright line from the driver's eye marker, over the bonnet edge, down to where it meets the ground, drawn in line with where I am standing. For my car it meets the ground 420 cm in front of the bonnet edge (worked out by the Lens, not typed in).
- Hidden strip: the ground between the bonnet and the point where the sight line lands, tinted, as wide as the bonnet edge (default).
- State tag: one big word, SEEN or HIDDEN, on the front face of the bonnet where I am already looking, about 30 cm wide (default), with two numbers under it: my head height now, and the height below which nothing shows at the spot where I stand. At 100 cm in front of the edge that height is 61 cm for my car.
- My-height mark: a short line on the ground at the distance where something as tall as my head is now would first show from the seat (default).
- Summary card: beside the bonnet's front, about 40 cm wide (default), listing how far in front of the bonnet edge things of 0, 30, 50 and 75 cm stay hidden. For my car: 420, 262, 157 and 26 cm.

## Hands and input
- Save my eye: pinch one big button while sitting in the driver's seat.
- Bonnet edge ends: grab and drag the two handles onto the ends of the bonnet's front edge. Dragging them up or down later changes the edge height.
- Summary: pinch one big button on the bonnet's front face (default).
- Start again: pinch one big button on the summary card (default).
- Targets are big and highlight when aimed at.
- Voice (if any) and the button that does the same job: no voice.

## When things show
- Save my eye button: shows until the eye is saved, then hides.
- Driver's eye marker and bonnet edge line: show once set, and stay.
- Sight line, hidden strip, state tag and my-height mark: show only when both the eye and the edge are set and I am in front of the car, within 5 m of the bonnet edge (default). They hide when I walk away or round to the side.
- State tag reads SEEN when my head is above the sight line, HIDDEN when it is below, and SEEN again when I step sideways past either end of the bonnet edge.
- Summary card: shows when I pinch Summary, hides when I pinch it again or start again (default).
- If something needs attention out of view: none.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. Sitting in the driver's seat, pinching Save my eye drops a marker at my head and shows its height above the ground, 120 cm for the stand-in car.
2. Standing 1 m in front of the bonnet at full height, the tag reads SEEN. Holding Q to sink, it flips to HIDDEN as my head goes under the sight line, and the line is drawn passing over my head. Rising flips it back.
3. Staying low and backing away, the tag flips from HIDDEN to SEEN at the my-height mark on the ground, not before.
4. Staying low and stepping sideways past the end of the bonnet edge, the tag reads SEEN.
5. Dragging the bonnet-edge handles up or down moves the sight line, the hidden strip and the numbers at once.
6. Pinching Summary shows hidden distances for things 0, 30, 50 and 75 cm high, worked out from the saved points: 420, 262, 157 and 26 cm for my car.

## Out of scope
- Recognizing the car or anything else.
- The sides and rear of the car, the windscreen pillars, mirrors and cameras.
- Any other vehicle's real dimensions.
- Remembering the saved points between sessions.
- Any person other than the wearer. Nobody is recorded, identified or followed.
- Any safety claim. This is geometry from three points and my head; it does not replace looking.

## Risks and open questions
- The four car numbers are my estimates, not taped. A 30 cm object first showing at about 260 cm is also my estimate; the Lens works out 262 cm from the other three numbers, so the two agree, but that is not an independent check until I tape it.
- With a bonnet edge at 80 cm, anything taller than 80 cm is never fully hidden in front of this car. What this car hides is what is lower: a crawling child, a child bending for a ball, a pet.
- At 1 m in front of the bonnet my head has to go below 61 cm to be hidden. In the preview that is the Q key; whether a person kneels that low in real use is feel unproven.
- Carrying the saved eye point from the seat to the front of the car depends on tracking that the preview makes perfect. Feel unproven.
- A plain stand-in car can look like a classroom exercise; the live numbers and the moving handles have to show that it is worked out, not scripted.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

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
