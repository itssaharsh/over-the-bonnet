/**
 * LensDefaults — layout and behaviour defaults for Over the Bonnet.
 *
 * Owns: sizes and distances the brief marks "(default)", plus the preview's
 * floor height. Holds NO vehicle figure; those live only in VehicleConfig.ts.
 */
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
  /** First line ("What can't the driver see? ..."): about 1 m ahead, a little below eye level... */
  introDistance: 100,
  introDrop: 12,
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

  /** Overlays show only in front of the vehicle within this distance of the bonnet edge. */
  zoneDepth: 500,
  /** ...and no further than this past either end of the edge, sideways. */
  lateralMargin: 150,
  /** Longest sight line / strip drawn (cm). */
  maxLineLength: 3000,

  eyeMarkerDiameter: 3,
  /** Eye label: this far above the dot... */
  eyeLabelLift: 5,
  /** ...raised further on a thin stalk when, seen from in front, it would land on the tag (it clears the edge label by this margin). */
  eyeLabelClearance: 3,
  stalkThickness: 0.35,
  /** In the seat (head this close to the eye point), the eye label floats ahead of the head instead, above the Save my eye button. */
  eyeLabelNearDistance: 60,
  eyeLabelSeatAhead: 70,
  eyeLabelSeatRise: 8,
  handleDiameter: 6,
  /** Grab target around each handle (bigger than the visible 6 cm handle). */
  handleGrabDiameter: 12,
  handleHoverScale: 1.4,
  lineThickness: 0.8,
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
   * (10 cm) and, once a marker is left, "Now sit in the driver's seat and look
   * for it." (2.8 cm), with small gaps (tag-local cm at scale 1).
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
  tagLineGap: 1.5,
  /** The bonnet-edge label's centre on the front face (left of the wearer's line). */
  tagOffsetX: -9,
  /**
   * The tag column starts tagLineGap right of where the sight line crosses the
   * front face as the wearer sees it (the side view ends the same gap left of it);
   * the ruler stands tagRulerGap right of the tag column. In tag-scale units.
   */
  tagRulerGap: 2,
  /** Where the line crosses the face is kept within this of the face group's centre (cm), so the tag never runs off. */
  lineCrossLimit: 30,
  /**
   * The tag's size factor is its distance over tagReadDistance, between
   * tagMinScale and tagMaxScale: same apparent size from 96 to 272 cm, so the
   * side view, the tag and the ruler (with its age label) fit the narrow view
   * with a margin at 1 m and backing away, and its numbers stay readable.
   */
  tagReadDistance: 160,
  tagMinScale: 0.6,
  tagMaxScale: 1.7,
  /**
   * Button row under the tag, as wide as the tag column and scaled with it:
   * "Leave my height here" (big, at the left, nearest the line) then "Summary",
   * this gap under the tag and between them (tag-scale cm).
   */
  summaryButtonGap: 3,
  summaryButtonHeight: 8,
  leaveButtonWidth: 17,
  summaryButtonWidth: 10,
  buttonRowGap: 1,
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

  /** Counts as sitting in the driver's seat: head this close (horizontally) to the published eye point... */
  seatRadius: 45,
  /** ...and within this height of it. */
  seatHeightBand: 50,
  /** Save my eye button: placed this far ahead of the head and this much lower when it appears in the seat (about 63 cm away, inside the cab). */
  saveButtonAhead: 60,
  /** (16 cm down at 60 cm keeps it under where a marker 1 m in front would sit, seen from the seat.) */
  saveButtonDrop: 16,

  /** Marker left at your height: a slim post from the floor with a bright cap at the head height, and its label beside the cap. */
  markerPostDiameter: 1.6,
  markerCapDiameter: 5,
  markerLabelGap: 2,
  /** The marker's label hides while your head is this close to the post (you are standing at it). */
  markerLabelHideRadius: 40,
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
  seatLineGap: 3,
  seatLineHalfWidth: 11,
  seatLineHalfHeight: 3,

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
  /** The edge label's bottom sits this far above the edge (cm at scale 1). */
  edgeLabelRise: 2,
  /** (the near end of the sight line looks thick, so the gap is generous) */
  labelLineGap: 4,
  /** The edge label ends at least this far short of the edge's end (clear of its handle; cm at scale 1). */
  edgeLabelEndClear: 7,
  /**
   * Side view on the bonnet front, left of the sight line (cm in the tag's frame,
   * so it grows with the tag). It shows the eye and this far in front of the
   * edge, then marks that the line runs on.
   */
  sideViewWidth: 30,
  sideViewHeight: 14,
  sideViewAhead: 450,
  /** Heights are drawn this many times the horizontal scale (said in its caption). */
  sideViewHeightScale: 2,
  sideViewPad: 0.5,
  /** Band along the top for the caption and the "line lands at" note. */
  sideViewCaptionBand: 1.6,
  sideViewLine: 0.3,
  sideViewDot: 0.9,
  sideViewYouBar: 0.5,
  sideViewYouHead: 1.1,
  sideViewAgeTick: 2.2,
  sideViewArrow: 0.9,
  /** Stub of the bonnet top drawn back from the edge, as a share of the eye's distance. */
  sideViewBonnetShare: 0.3,
  sideViewHiddenAlpha: 0.2,
  /** "you" and "age 2" labels beside the marker. */
  sideViewLabelWidth: 6,
  sideViewLabelHeight: 1.8,
  sideViewLabelGap: 0.8,

  /** Lift ground overlays this far above the floor so they do not flicker against it. */
  groundLift: 0.5,
}
