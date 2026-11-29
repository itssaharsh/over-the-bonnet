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

  /** Vehicle buttons: about 1 m in front at the start (110 cm, Specs' best default), a little below eye level. */
  chooserDistance: 110,
  chooserDrop: 12,
  /** At Lens start the chooser is re-placed straight ahead every frame for this many frames (the head pose settles)... */
  chooserSettleFrames: 10,
  /** ...and again whenever it ends up this far off the centre of the view (degrees), so it never starts cut off. */
  chooserRecenterDegrees: 16,
  /** Where the stand-in's bonnet edge is placed, ahead of where you stand when you pick a vehicle. */
  vehicleFrontDistance: 250,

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
  /** Word (9 cm) over three short lines of numbers (10 cm), with a 1 cm gap. */
  tagHeight: 20,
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
  /** The ruler stands this far right of the wearer's line, just past the tag. */
  rulerOffsetX: 16,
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
   * tagMinScale and tagMaxScale: same apparent size from 96 to 240 cm, so the
   * side view, the tag and the ruler fit the view at 1 m and its numbers stay
   * readable further out.
   */
  tagReadDistance: 120,
  tagMinScale: 0.8,
  tagMaxScale: 2,
  /** Gap between the tag and the Summary button under it (the button sits at the tag's left, towards the line). */
  summaryButtonGap: 3,
  summaryButtonHeight: 8,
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
  saveButtonDrop: 12,

  /** Slim upright ruler at the bonnet's front corner. */
  rulerHeight: 150,
  rulerTickLength: 4,
  ageTickLength: 12,
  /** Half width of the two-line age label rect (cm at scale 1). */
  ageLabelHalfWidth: 5,
  /** Short line on the ground for the my-height mark. */
  markLength: 40,
  markDepth: 3,
  /** Floating labels keep their authored size up to this distance, then grow with it (up to labelMaxScale). */
  labelReadDistance: 120,
  labelMaxScale: 4,
  /** Half heights of the authored eye and edge label rects (cm at scale 1), used to keep them apart. */
  eyeLabelHalfHeight: 1.8,
  edgeLabelHalfHeight: 2.2,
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
