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

  /** Vehicle buttons: about 1 m in front at the start, a little below eye level. */
  chooserDistance: 100,
  chooserDrop: 15,
  /** Where the stand-in's bonnet edge is placed, ahead of where you stand when you pick a vehicle. */
  vehicleFrontDistance: 250,

  /** Overlays show only in front of the vehicle within this distance of the bonnet edge. */
  zoneDepth: 500,
  /** ...and no further than this past either end of the edge, sideways. */
  lateralMargin: 150,
  /** Longest sight line / strip drawn (cm). */
  maxLineLength: 3000,

  eyeMarkerDiameter: 3,
  handleDiameter: 6,
  /** Grab target around each handle (bigger than the visible 6 cm handle). */
  handleGrabDiameter: 12,
  handleHoverScale: 1.4,
  lineThickness: 0.8,
  edgeThickness: 0.8,

  /** State tag on the bonnet's front face (the word is about 30 cm wide). */
  tagWidth: 30,
  tagHeight: 18,
  tagTopGap: 4,
  /** Gap between the tag and the Summary button on the front face. */
  summaryButtonGap: 4,
  summaryButtonWidth: 18,
  /** Summary card beside the bonnet's front (about 40 cm wide). */
  summaryCardSideGap: 35,
  summaryCardHeight: 100,
  summaryCardAhead: 15,

  /** Counts as sitting in the driver's seat: head this close (horizontally) to the published eye point... */
  seatRadius: 45,
  /** ...and within this height of it. */
  seatHeightBand: 50,
  /** Save my eye button: this far ahead of the published eye point and this much lower. */
  saveButtonAhead: 50,
  saveButtonDrop: 22,

  /** Slim upright ruler at the bonnet's front corner. */
  rulerHeight: 150,
  rulerSideGap: 10,
  rulerTickLength: 4,
  ageTickLength: 12,
  /** Short line on the ground for the my-height mark. */
  markLength: 40,
  markDepth: 3,
  /** Floating labels keep their authored size up to this distance, then grow with it (up to labelMaxScale). */
  labelReadDistance: 120,
  labelMaxScale: 4,
  /** Lift ground overlays this far above the floor so they do not flicker against it. */
  groundLift: 0.5,
}
