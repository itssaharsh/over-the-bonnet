/**
 * LensDefaults — layout and behaviour defaults for Over the Bonnet.
 *
 * Owns: sizes and distances the brief marks "(default)", plus the preview's
 * floor height. Holds NO vehicle figure; those live only in VehicleConfig.ts.
 */
/** The Lens version: shown small on the summary card and logged once at start ("Lens Opened: v1.0.0"). */
export const LENS_VERSION = "1.0.0"

export const LENS = {
  /**
   * Floor height in world space. Lens Studio's Interactive Preview starts the
   * head at y = 0 with its floor 150 cm below (checked in the preview). On a
   * device this would come from a floor estimate; the brief's stand-ins are for
   * the preview.
   */
  groundY: -150,

  /**
   * At launch the large pickup stands with its bonnet edge this far straight
   * ahead (just outside the 5 m zone, so the first line shows and the whole
   * stand-in fits the view), placed every frame for startSettleFrames while
   * the head pose settles, then left where it is.
   */
  startFrontDistance: 600,
  startSettleFrames: 10,
  /** First line ("What can't the driver see? ..."): about 1 m ahead, a little above eye level (introDrop below). */
  introDistance: 100,
  /**
   * Negative = above eye level. 10 cm up at 1 m (about 6 degrees): at launch the
   * line's grey box then sits above the stand-in 6 m away, clear of the corner
   * Switch vehicle button and the eye and edge labels (12 cm down covered the
   * button, 6 cm up still touched the eye label).
   */
  introDrop: -10,
  /** ...following the head lazily (share of the way closed each frame)... */
  introFollow: 0.12,
  /** ...and fading out over this long the first time the wearer is within the zone in front. */
  introFadeSeconds: 0.6,
  /**
   * "Switch vehicle" button on the front face near the left front corner: this
   * far in from the corner and below the edge. It shows while the wearer is in
   * front of the vehicle but outside the zone (walking up to it); inside the
   * zone it would sit at the edge of the view, and the summary card has the same
   * button.
   */
  cornerButtonInset: 14,
  cornerButtonDrop: 16,
  /**
   * The corner button grows with distance beyond this (cm), keeping its left
   * edge at the inset and its top under the edge, so it stays at least 2 degrees
   * tall where it is first needed (the start pose, 6 m away).
   */
  cornerButtonScaleDistance: 150,
  /** Pinch colliders of the UI Kit buttons: this much bigger than the visual (10-15 % rule). */
  colliderScale: 1.12,

  /** Overlays show only in front of the vehicle within this distance of the bonnet edge. */
  zoneDepth: 500,
  /** ...and, where the view to the head passes beside the edge (no answer), no further than this past an end of it, sideways. */
  lateralMargin: 150,
  /** Longest sight line / strip drawn (cm). */
  maxLineLength: 3000,

  eyeMarkerDiameter: 3,
  /** The eye dot shrinks as the head comes nearer than eyeMarkerFadeFrom and is gone by eyeMarkerFadeTo, so it never fills the view on the way to the seat. */
  eyeMarkerFadeFrom: 100,
  eyeMarkerFadeTo: 45,
  /**
   * The driver: a plain head and shoulders (the figure's proportions, for a person this tall) with the eye point on
   * the front of the head, in the eye dot's yellow at this strength, so the light eyes stand out on it. Not drawn
   * while your head is nearer the eye point than driverHideDistance (in the seat you are the driver); the eye dot is
   * drawn only then, as the place to walk to.
   */
  driverHeight: 170,
  driverTint: 0.46,
  driverHideDistance: 100,
  /**
   * The driver's two eyes: their middles this far apart (cm), exactly at the eye point's height, each this wide, tall
   * and deep, with a pupil this wide, on a dark rim this much wider all round. White on the darker head (the display is
   * additive: the dark rims and pupils are clear there, the white stays).
   */
  driverEyeSpacing: 10.8,
  driverEyeSize: [6.6, 4, 1.6],
  driverEyeRim: 0.7,
  driverPupilSize: 2.8,
  driverEyeColor: [1, 1, 1, 1],
  driverPupilColor: [0.03, 0.04, 0.1, 1],
  /**
   * The stand-ins' front details (plain shapes, no part of the sight-line model; their sizes are the look shares in
   * VehicleConfig). Light and mid-toned only (the display is additive): the front face a tone under the bonnet's, so
   * the two read as two surfaces and the white ruler stands out; the bars, the bumper, the windscreen frame and the
   * mirrors lighter; the headlights the lightest. The bumper stands this far out, the frame's bars are this thick (cm),
   * and the wheels stand out of the body's sides this far.
   */
  faceColor: [0.28, 0.41, 0.58, 1],
  grilleColor: [0.4, 0.54, 0.72, 1],
  lampColor: [1, 0.97, 0.84, 1],
  bumperColor: [0.66, 0.78, 0.92, 1],
  frameColor: [0.72, 0.84, 0.97, 1],
  bumperOut: 5,
  frameThickness: 5,
  wheelOut: 2,
  /** Eye label: this far above the dot... */
  eyeLabelLift: 5,
  /** ...raised further on a thin stalk when, seen from in front, it would land on the tag (its plate clears the edge label's by this margin). */
  eyeLabelClearance: 2,
  stalkThickness: 0.35,
  /** In the seat (head this close to the eye point), the eye label floats ahead of the head instead, above the Save my eye button. */
  eyeLabelNearDistance: 60,
  eyeLabelSeatAhead: 70,
  eyeLabelSeatRise: 2,
  /**
   * Close in front (nearer the bonnet edge than this, cm) the eye and edge labels are up above the view and step back;
   * not while a handle is held, nor for this long (seconds) after the eye was saved.
   */
  quietDistance: 200,
  quietAfterSave: 10,
  handleDiameter: 8,
  /** Grab target around each handle (bigger than the visible 6 cm handle). */
  handleGrabDiameter: 9.2,
  handleHoverScale: 1.4,
  /**
   * Where a held handle may go (stand-in frame): its height stays between
   * handleMinHeight above the ground and handleBelowEye under the eye point in
   * use; it stays at least handleMinAheadOfEye in front of that eye, within
   * handleMaxAhead / handleMaxBehind of the published front (so the edge cannot
   * be turned end-on to the wearer), at most handleMaxLateral to either side,
   * and handleMinSeparation from the other handle (they never cross).
   * At a limit the handle slides along it; let go, it stays at the last valid point.
   */
  handleMinHeight: 20,
  handleBelowEye: 5,
  handleMinAheadOfEye: 50,
  handleMaxAhead: 60,
  handleMaxBehind: 60,
  handleMaxLateral: 300,
  handleMinSeparation: 60,
  lineThickness: 0.8,
  /**
   * Seen from a head near the line, the line is seen end on, over the driver's face. It thins to lineThinnest as the
   * head comes within lineThinBand (cm) of it, so at the flip it stays in the gap between the driver's eyes, and it
   * starts lineEyeGap (cm) in front of the face.
   */
  lineThinBand: 15,
  lineThinnest: 0.25,
  lineEyeGap: 6,
  /** The sight line is always split at the head with at least this gap (cm), so its near piece sorts behind the text... */
  lineGapMin: 1,
  /** ...and leaves a gap of up to this many cm either side of the head... */
  lineGapMax: 60,
  /** ...when it passes within this many cm above or below the head (none beyond). */
  lineGapBand: 40,
  edgeThickness: 0.8,

  /** State tag on the bonnet's front face (the word is about 30 cm wide). */
  tagWidth: 30,
  /**
   * Word (7 cm), "from the driver's seat" (2.6 cm), three lines of numbers
   * (10 cm) and, once a marker is left, the added line (leftHereText, then
   * toSeatText; 2.8 cm), with small gaps (tag-local cm at scale 1).
   */
  tagHeight: 26,
  tagTopGap: 4,
  /**
   * The tag, the Summary button and the ruler sit on the bonnet front in line
   * with the wearer (so they stay inside the narrow view), but never closer
   * than this to either end of the edge.
   */
  frontEndMargin: 30,
  /** The group turns towards the wearer by at most this much (degrees). */
  frontMaxYawDegrees: 70,
  /** Half the width of the tag column (its numbers' text box), and the clear gap kept each side of the sight line. */
  tagHalfWidth: 14,
  tagLineGap: 2,
  /** The bonnet-edge label's centre on the front face (left of the wearer's line). */
  tagOffsetX: -9,
  /**
   * The tag column starts tagLineGap right of where the sight line crosses the
   * front face as the wearer sees it (the side view ends the same gap left of it);
   * the ruler stands tagRulerGap right of the tag column. In tag-scale units.
   */
  tagRulerGap: 4,
  /** Where the line crosses the face is kept within this of the face group's centre (cm), so the tag never runs off. */
  lineCrossLimit: 30,
  /**
   * The tag's size factor is its distance over tagReadDistance, between
   * tagMinScale and tagMaxScale: same apparent size from 96 to 384 cm (so the
   * button row under it stays at least 2 degrees tall to the end of the 5 m zone), so the
   * side view, the tag and the ruler (with its age label) fit the narrow view
   * with a margin at 1 m and backing away, and its numbers stay readable.
   */
  tagReadDistance: 160,
  tagMinScale: 0.6,
  tagMaxScale: 2.4,
  /**
   * Button row under the tag, scaled with it: "Leave my height here" (nearest the line) then "Summary", as wide as the
   * tag column, this gap under the tag and between them (tag-scale cm); and "Switch vehicle", as large as Leave, left
   * of the sight line under the side view: tagLineGap from the line like the side view, so its gap to Leave is the
   * row's own with the line in the middle of it.
   */
  summaryButtonGap: 3,
  summaryButtonHeight: 8,
  leaveButtonWidth: 17,
  summaryButtonWidth: 10,
  buttonRowGap: 4,
  /** (Old single Summary button; read until Main lays out the row.) */
  summaryButtonHalfWidth: 9,
  /** Summary card (about 36 cm wide, so it fits the narrow view): in line with the wearer towards the bonnet front, kept at least this far... */
  summaryCardMinDistance: 95,
  /** ...and this far at most, so it is a reachable control inside the view... */
  summaryCardMaxDistance: 110,
  /** ...and this much short of the bonnet front, so it sits in front of the tag and the ruler. */
  summaryCardFrontGap: 5,
  /** Card centre this share of its distance below eye level (about 6 degrees). */
  summaryCardDropRatio: 0.1,
  /** On the card: the two-year-old's two lines (largest) between these heights, the other rows between these (card cm). */
  summaryHeadlineTop: 10.9,
  summaryHeadlineBottom: 5.3,
  summaryRowsTop: 5,
  summaryRowsBottom: -8.8,

  /** Counts as sitting in the driver's seat: head this close (horizontally) to the published eye point... */
  seatRadius: 45,
  /** ...and within this height of it. */
  seatHeightBand: 50,
  /** Save my eye button: placed this far ahead of the head and this much lower when it appears in the seat (about 63 cm away, inside the cab). */
  saveButtonAhead: 60,
  /** (16 cm down at 60 cm keeps it under where a marker 1 m in front would sit, seen from the seat.) */
  saveButtonDrop: 16,
  /**
   * In the seat Save my eye shows at this scale (half its authored 14 x 6.5 cm),
   * saveButtonSeatSide to the right of the bearing to the marker (or of straight
   * ahead), so it stays off the marker, the bonnet edge and the seat line (which
   * ends left of that bearing).
   */
  saveButtonSeatScale: 0.5,
  saveButtonSeatSide: 7,
  /**
   * "See through the bonnet" (press and hold, in the seat with a marker left): same scale and column, just above
   * Save my eye (its authored 14 x 9 cm is 7 x 4.5 cm here: 6.5 x 4.2 degrees), 1.7 cm (1.6 degrees) clear of it,
   * under the bonnet edge and right of the marker's bearing. There both are placed from the eye point in use.
   */
  seeThroughDrop: 10.4,
  /** While it is held: this line on a plate, right of the marker's bearing, level with the seat line (same distance). */
  seeThroughHintText: "Not what the driver sees",
  seeThroughHintHalfHeight: 1,
  /** "Switch vehicle" in the seat view: Save my eye's size and column, under it, the gap that is between the other two. */
  switchSeatDrop: 21,
  /**
   * A switch in the driver's seat: the other driver's eyes are at another height. Until your head is this close (cm) to
   * that height the seat line says which way to go (and how far), and a ring in the seat marker's yellow stands this
   * far straight ahead of the new eye point, at its height.
   */
  seatSwitchLevel: 8,
  seatSwitchRingAhead: 100,
  seatSwitchLowerText: "The other driver sits lower:\nsink to the yellow ring.",
  seatSwitchHigherText: "The other driver sits higher:\nrise to the yellow ring.",
  /**
   * While "Hold to see through the bonnet" is held the hidden strip is drawn as in front: its labels this far (cm) left
   * of the middle as the driver sees it (right, while the figure stands within seatStripLabelClear of them); no metre
   * label nearer its end than seatStripEndClear; the end's line this thick; and the caption over the hint, this far
   * (cm, at the seat line's distance) clear of it.
   */
  seatStripLabelSide: 80,
  seatStripLabelClear: 45,
  seatStripEndClear: 60,
  seatStripEndThickness: 3,
  seatStripCaptionHalfHeight: 4,
  seatStripCaptionGap: 2,

  /** After Save my eye, the button comes back in the seat once the head is this far from the saved eye (to save it again). */
  resaveDistance: 10,

  /**
   * Figure left at your height: a plain standing figure, the top of its head at that height. Its head's
   * diameter and its body's width unit are a base plus a share of the height, in cm. It takes the colour of
   * its own answer (BonnetLabelsUI.stateColor), the bar of its plate; this one only until it has an answer.
   */
  figureColor: [1, 1, 1, 1],
  figureHeadBase: 14.3,
  figureHeadShare: 0.06,
  /** ...the head never more than this share of the height (a figure left very low). */
  figureHeadMax: 0.35,
  figureBodyBase: 37,
  figureBodyShare: 0.35,
  /** Half the figure's width from arm to arm, in body width units, at the shoulders and at the hands, and their heights (shares of the body's). */
  figureShoulder: [0.17, 0.92],
  figureHand: [0.26, 0.47],
  markerPostDiameter: 1.6,
  markerCapDiameter: 5,
  /** The figure and its plate are not drawn while your head is this close to its middle (you are standing at it, your eyes inside its head). */
  markerLabelHideRadius: 40,
  /**
   * The figure's own plate, in the tag's style: its height, the big word, "from the driver's seat" and, seen,
   * how much of it. Beside its head (its top figurePlateDrop below the head's, at scale 1), this far clear of the
   * figure (cm), on the right as you see it, or on the left where that covers less of the tag and the side view.
   * Heights of its lines, top to bottom, in cm at scale 1; it grows with distance like the other floating labels.
   */
  markerLabelGap: 2,
  figurePlateDrop: 1,
  figurePlateHalfWidth: 7.2,
  figurePlateBar: 0.6,
  figurePlatePad: 0.5,
  figurePlateHeightLine: 2.5,
  figurePlateWordLine: 4,
  figurePlateWhoLine: 1.9,
  /** ...or this share of the head's height lower down, when that saves covering more than this (square degrees). */
  figurePlateLower: 0.6,
  figurePlateLowerCost: 5,
  /** ...or this share, beside the body and so under the button row, when that saves this much. */
  figurePlateLowest: 2.1,
  figurePlateLowestCost: 7,
  /** Covering the tag or the side view costs this many times what covering a label or the line does (square degrees); the place last used is kept unless another costs this much less. */
  figurePlateTagCost: 4,
  figurePlateKeep: 2,
  /**
   * The handover: the tag's added line from the pinch until you are handoverAway (cm) from the figure; from then on
   * the one that sends you to the seat, and the seat marker shows.
   */
  leftHereText: "Left here. Step back to see it.",
  /** ...and before any figure is left, while the tag reads HIDDEN in front. */
  tagStartText: "Next: pinch Leave my height here.",
  toSeatText: "Now go to the driver's seat: the yellow ring.",
  handoverAway: 60,
  /**
   * The seat marker, at the eye point in use: a flat ring on the ground under it (outside diameter, band, cm), a thin
   * post up from it, a ring round the eye point turned to you (its middle at the eye height), and one line of text on a
   * plate (half its box at scale 1) to the ring's right as you see it, this far clear of it; where the bonnet edge would
   * cover it, lifted until it is this far over the edge as you see it.
   */
  seatMarkerText: "driver's seat: look from here",
  seatMarkerRing: 60,
  seatMarkerRingBand: 6,
  seatMarkerHoop: 36,
  seatMarkerHoopBand: 2.4,
  seatMarkerPost: 1.6,
  seatMarkerLabelHalfWidth: 12.6,
  seatMarkerLabelHalfHeight: 1.3,
  seatMarkerLabelGap: 1.5,
  seatMarkerEdgeClear: 5,
  /** Back in the driver's seat: head this close to the driver's eye point in use, with a marker left. */
  seatReturnRadius: 40,
  /**
   * The line seen from the seat: this far ahead of the head, its bottom this
   * many degrees above the bonnet edge as seen from the head, and ending this
   * far left of the marker's bearing (so it never covers the marker's top).
   * Its text box is 22 x 6 cm (scene).
   */
  seatLineDistance: 100,
  seatLineRiseDegrees: 1.5,
  /** ...and this many degrees above the marker's top when that shows over the edge (the figure is wider than the gap). */
  seatLineTopClearDegrees: 1.2,
  seatLineGap: 3,
  seatLineHalfWidth: 11,
  seatLineHalfHeight: 3,

  /**
   * The seat's dressing (plain shapes, no part of the sight-line model): one fixed place each, from the eye point and
   * the bonnet edge in use, in degrees as seen from that eye. A dashboard strip, level and square to the vehicle: its
   * top seatDashTop under level straight ahead, and at least seatDashClear under the line of sight to the edge (lower
   * where a dragged edge needs it), so that a deep band of bonnet shows between the edge and it; this tall, this deep
   * and at this distance (cm).
   */
  seatDashDistance: 104,
  seatDashTop: 15.3,
  seatDashClear: 3.5,
  seatDashHeight: 0.9,
  seatDashDepth: 0.6,
  seatGapMargin: 0.6,
  /**
   * The steering wheel's rim, straight ahead of the driver and turned to their eyes, so it stands before their chest
   * seen from in front and low in the middle seen from the seat: the rim's outside radius, its width and how far under
   * level its top is (lower where the edge is lower: always under the strip, and under "Save my eye", whose bottom is
   * 16.4 degrees under level), its middle this far ahead (cm, measured level).
   */
  seatWheelRadius: 17,
  seatWheelRim: 2.6,
  seatWheelTop: 17.2,
  seatWheelDistance: 45,
  /**
   * The two windscreen pillars: bearing of their foot (further out where an edge's end needs it: the pillar passes
   * seatPillarEndClear outside it), leaning in by seatPillarLean over their length, from seatPillarFrom to seatPillarTo
   * above level; this thick and at this distance (cm).
   */
  seatPillarBearing: 27.3,
  seatPillarEndClear: 2.2,
  seatPillarLean: 17,
  seatPillarFrom: -8,
  seatPillarTo: 16,
  seatPillarThickness: 3.4,
  seatPillarDistance: 106,
  seatDashColor: [0.36, 0.48, 0.64, 1],
  seatWheelColor: [0.74, 0.84, 0.96, 1],
  /** The dashboard face under the strip (solid, also while "Hold to see through the bonnet" is held). */
  seatFaceColor: [0.4, 0.47, 0.56, 1],
  seatPillarColor: [0.5, 0.62, 0.78, 1],

  /** Slim upright ruler on the bonnet front, 1 m tall (ticks at 50 and 100 cm), so it stays under the eye and edge labels. */
  rulerHeight: 100,
  rulerTickLength: 4,
  ageTickLength: 12,
  /** Half width of the two-line age label rect (cm at scale 1). */
  ageLabelHalfWidth: 5,
  /** Short line on the ground for the my-height mark. */
  markLength: 40,
  markDepth: 3,
  /** Metre marks on the hidden strip: a tick across it every stripMarkSpacing cm from the edge, stripMarkCount of them... */
  stripMarkCount: 5,
  stripMarkSpacing: 100,
  stripTickThickness: 1,
  /** ...each with a small upright label this far to the wearer's right of their line (clear of the sight line and the my-height label)... */
  stripLabelSide: 45,
  /** ...its bottom this high above the tick (the label rect is 2 x stripLabelHalfHeight tall at scale 1). */
  stripLabelLift: 1,
  stripLabelHalfHeight: 2,
  /** Floating labels keep their authored size up to this distance, then grow with it (up to labelMaxScale). */
  labelReadDistance: 120,
  labelMaxScale: 4,
  /**
   * Half sizes of the authored eye and edge label rects (cm at scale 1, two
   * lines each: the figure, then its source). Both sit left of the sight line
   * as the wearer sees it, labelLineGap clear of it, so it crosses neither.
   */
  eyeLabelHalfWidth: 9.4,
  eyeLabelHalfHeight: 2.6,
  edgeLabelHalfWidth: 11.5,
  edgeLabelHalfHeight: 3.2,
  /** The edge label's bottom sits this far above the edge (cm at scale 1), so its plate clears the edge line, seen at an angle too. */
  edgeLabelRise: 3.8,
  /** (the near end of the sight line looks thick, so the gap is generous) */
  labelLineGap: 4,
  /** The edge label ends at least this far short of the edge's end (clear of its handle; cm at scale 1). */
  edgeLabelEndClear: 7,
  /**
   * Side view on the bonnet front, left of the sight line (cm in the tag's frame,
   * so it grows with the tag). It shows the eye and this far in front of the
   * edge, then marks that the line runs on; and this far behind the eye (the driver's head and the cab over it).
   */
  sideViewWidth: 30,
  /** At most this tall: as tall as the roof needs, and at least as tall as someone this high (cm) needs. */
  sideViewHeight: 15.6,
  sideViewShowsUpTo: 155,
  sideViewAhead: 450,
  sideViewBehind: 66,
  /** Heights are drawn this many times the horizontal scale (said in its caption). */
  sideViewHeightScale: 2,
  sideViewPad: 0.5,
  /** Band along the top, at its right, for the "side view" caption (the cab's roof is at its left). */
  sideViewCaptionBand: 1.6,
  /**
   * Under the drawing: this gap, then the child's answer in lines this tall, then its range (and sources) in lines this
   * tall; with the answer on one line (while a figure is left, so the plate keeps off it) both as tall as the width allows.
   */
  sideViewNoteGap: 0.6,
  sideViewHeadlineLine: 3.1,
  sideViewNoteLine: 1.9,
  sideViewHeadlineOneLine: 2.35,
  sideViewNoteOneLine: 1.65,
  sideViewLine: 0.3,
  sideViewDot: 0.9,
  /** You: a standing figure this wide, its head at least this big, or this share of its height. */
  sideViewYouWidth: 1.9,
  sideViewYouHead: 1.4,
  sideViewYouHeadShare: 0.16,
  sideViewAgeTick: 2,
  sideViewArrow: 0.9,
  /**
   * The vehicle's outline: its lines this thick (the nose's, behind the edge post, this thick), its colour and its
   * fill's; the front wheel is drawn round, this many times its true width, in its own colour.
   */
  sideViewOutline: 0.28,
  sideViewNose: 0.75,
  sideViewOutlineColor: [0.72, 0.84, 0.97, 1],
  sideViewBodyColor: [0.4, 0.62, 0.95, 0.32],
  sideViewWheelScale: 1.25,
  sideViewWheelColor: [0.46, 0.6, 0.8, 1],
  /** The driver's head: this big, its front on the eye point; the two eyes' middles (from the head's, towards the edge), each this wide and tall, and the pupils. */
  sideViewHead: 2.5,
  sideViewEyeAt: [-0.06, 0.78],
  sideViewEye: [0.78, 0.78],
  sideViewPupil: 0.38,
  sideViewPupilAhead: 0.12,
  sideViewHiddenAlpha: 0.12,
  /** Drawn over the side view's plate (15), under its texts (20). */
  sideViewHiddenOrder: 17,
  /**
   * "you" and "age 2" labels beside the marker, on the side where the sight line falls away from them, this tall
   * and kept clear of it; how wide each text is drawn (in a box sideViewLabelWidth wide).
   */
  sideViewLabelWidth: 6,
  sideViewLabelHeight: 1.8,
  sideViewLabelGap: 0.2,
  sideViewYouTextWidth: 2.3,
  sideViewAgeTextWidth: 3.6,

  /** Lift ground overlays this far above the floor so they do not flicker against it. */
  groundLift: 0.5,

  /** Background behind floating text (first line, seat line, my-height label, metre marks): grey like the UI Kit buttons. */
  labelBackground: [0.16, 0.17, 0.2, 0.9],
  labelBackgroundMargin: 0.8,
  /**
   * The same kind of plate behind the tag (word, "from the driver's seat", numbers
   * and the added line), in a darker shade of that grey: on the labels' own grey
   * even pure white measures only 5.1:1, so no coloured word could reach 4.5:1.
   * As wide as the tag column plus tagPlateMargin each side (short of the sight
   * line, which is tagLineGap left of the column), from the tag's top down to
   * tagPlateBottom, or to tagPlateBottomNext while the added line shows
   * (tag-local cm). A bar in the state's colour runs along its top edge.
   */
  tagPlateColor: [0.03, 0.032, 0.038, 0.97],
  tagPlateBar: 0.8,
  tagPlateMargin: 0.6,
  tagPlateBottom: -8.4,
  tagPlateBottomNext: -14.8,
  /** The added line: in a box this tall (its centre here, tag-local cm), in the seat marker's yellow, as large as fits. */
  tagNextY: -11.6,
  tagNextHeight: 5.8,
  tagNextColor: [1, 0.93, 0.35, 1],
  /**
   * While a figure is left: "You:" above the tag's big word (its centre here, its line this tall, tag-local cm),
   * the word, "from the driver's seat" and the numbers moved down this much to make room. The plate stays as it is.
   */
  tagYouY: 11,
  tagYouHeight: 2.2,
  tagYouWordDrop: 1.7,
  tagYouWhoDrop: 1.3,
  tagYouNumbersDrop: 0.6,

  /** Lost hand: while no hand is tracked during a pinch or a handle drag, this line shows about 70 cm ahead, a little low. */
  handHintText: "Raise your hand to keep going",
  handHintDistance: 70,
  handHintDrop: 8,
}
