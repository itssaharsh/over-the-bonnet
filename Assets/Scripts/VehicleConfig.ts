/**
 * VehicleConfig — the ONE file that holds vehicle figures for Over the Bonnet.
 *
 * Owns: every vehicle number the Lens uses, each with the source number from
 * devpost/sources.md. No other script holds a vehicle number; they all read
 * from here. To use measured numbers later, change `value` and set `source`
 * to say who measured it. Nothing else needs to change.
 *
 * Imports nothing from Lens Studio (plain data), so it can also be read by the
 * maths tests that run outside the Lens (tests/sightline.test.mjs).
 *
 * On screen the vehicles are named only by type, "Large pickup" and
 * "Mid-size hatchback", and sources appear only as "Source N" labels matching
 * the numbers in devpost/sources.md. Maker and publisher names stay there.
 */

/** A published figure, in centimetres, with its source label. */
export interface Figure {
  value: number
  /** Source label matching devpost/sources.md, e.g. "Source 1". */
  source: string
  /** What kind of figure it is, as listed in devpost/sources.md. */
  kind: string
}

/**
 * Proportions that only set the LOOK of the plain stand-in body (wheel size,
 * where the cab starts). They are not published figures, are never shown as
 * numbers, and never enter the sight-line maths.
 */
export interface StandInShape {
  wheelRadiusOfHeight: number
  frontOverhangShare: number
  groundClearanceOfWheelRadius: number
  windscreenBaseOfEyeToEdge: number
  /** null = the cab runs to the back of the body (hatchback). */
  cabRearOfEyeToEdge: number | null
  cabWidthOfWidth: number
  wheelWidthOfWidth: number
  /** Height of the load-bed rim above the bonnet edge, as a share of body height; 0 = none. */
  bedRimOfHeight: number
  /** Windscreen rake: how far back the top of the windscreen sits, per cm of cab height. */
  windscreenRunOfCabHeight: number
  /** Headlights: width as a share of the edge's width, height (cm), and how far below the bonnet edge their centre sits (cm). */
  lampWidthOfWidth: number
  lampHeight: number
  lampDrop: number
  /** Grille between the headlights: width as a share of the edge's width, height as a share of the front face. */
  grilleWidthOfWidth: number
  grilleHeightOfFace: number
  /** Bumper along the bottom of the front face (cm tall). */
  bumperHeight: number
  /** Door mirror height (cm). */
  mirrorSize: number
  /** Tail lights: width and height (cm). */
  tailLampWidth: number
  tailLampHeight: number
}

export interface VehicleSpec {
  id: "tallPickup" | "hatchback"
  /** The only on-screen name. */
  label: string
  bonnetEdgeHeight: Figure
  driverEyeHeight: Figure
  /**
   * Published eye heights either side of driverEyeHeight for this class of
   * vehicle (devpost/sources.md, "The range shown beside the headline
   * distance"). Used only for the range shown beside a hidden distance.
   */
  driverEyeHeightLow: Figure
  driverEyeHeightHigh: Figure
  /** Horizontal distance from the driver's eye to the bonnet's front edge. */
  eyeToEdge: Figure
  /** Width of the bonnet's front edge (the two handle ends sit this far apart). */
  edgeWidth: Figure
  /** Sideways offset of the eye from the centre line. No figure is published; the model is 2D. */
  eyeLateral: Figure
  /** Body size, for the stand-in's shape only. */
  bodyLength: Figure
  bodyHeight: Figure
  wheelbase: Figure
  shape: StandInShape
}

export const TALL_PICKUP: VehicleSpec = {
  id: "tallPickup",
  label: "Large pickup",
  bonnetEdgeHeight: {value: 115.6, source: "Source 1", kind: "measured by the publisher (45.5 in)"},
  driverEyeHeight: {value: 140.2, source: "Source 6", kind: "typical value for SUVs, vans and pickups (4.60 ft)"},
  driverEyeHeightLow: {value: 130.5, source: "Source 6", kind: "multipurpose vehicles, 15th percentile, field data (4.28 ft)"},
  driverEyeHeightHigh: {value: 148.1, source: "Source 6", kind: "multipurpose vehicles, mean, earlier report (4.86 ft)"},
  eyeToEdge: {value: 243.8, source: "Source 5", kind: "typical upper bound (8 ft)"},
  edgeWidth: {value: 189.4, source: "Source 10", kind: "published overall width, used as the edge width"},
  eyeLateral: {value: 0, source: "none", kind: "no published figure; the model is 2D, so the eye sits on the centre line"},
  bodyLength: {value: 559.1, source: "Source 10", kind: "published, stand-in shape only"},
  bodyHeight: {value: 190.5, source: "Source 10", kind: "published, stand-in shape only"},
  wheelbase: {value: 348.8, source: "Source 10", kind: "published, stand-in shape only"},
  shape: {
    wheelRadiusOfHeight: 0.21,
    frontOverhangShare: 0.42,
    groundClearanceOfWheelRadius: 0.8,
    windscreenBaseOfEyeToEdge: 0.6,
    cabRearOfEyeToEdge: 1.45,
    cabWidthOfWidth: 0.92,
    wheelWidthOfWidth: 0.14,
    bedRimOfHeight: 0.06,
    windscreenRunOfCabHeight: 0.45,
    lampWidthOfWidth: 0.14,
    lampHeight: 11,
    lampDrop: 9.5,
    grilleWidthOfWidth: 0.58,
    grilleHeightOfFace: 0.5,
    bumperHeight: 17,
    mirrorSize: 18,
    tailLampWidth: 9,
    tailLampHeight: 18,
  },
}

export const HATCHBACK: VehicleSpec = {
  id: "hatchback",
  label: "Mid-size hatchback",
  bonnetEdgeHeight: {value: 75, source: "Source 7", kind: "published by the report"},
  driverEyeHeight: {value: 117.3, source: "Source 6", kind: "typical value for passenger cars (3.85 ft)"},
  driverEyeHeightLow: {value: 109.4, source: "Source 6", kind: "passenger cars, 15th percentile, earlier report (3.59 ft)"},
  driverEyeHeightHigh: {value: 118.6, source: "Source 6", kind: "passenger cars, mean, second field data set (3.89 ft)"},
  eyeToEdge: {value: 243.8, source: "Source 5", kind: "typical upper bound (8 ft)"},
  edgeWidth: {value: 178.9, source: "unconfirmed", kind: "seen only in a search excerpt; stand-in shape only, never shown"},
  eyeLateral: {value: 0, source: "none", kind: "no published figure; the model is 2D, so the eye sits on the centre line"},
  bodyLength: {value: 428.4, source: "unconfirmed", kind: "seen only in a search excerpt; stand-in shape only, never shown"},
  bodyHeight: {value: 145.6, source: "unconfirmed", kind: "seen only in a search excerpt; stand-in shape only, never shown"},
  wheelbase: {value: 263.6, source: "unconfirmed", kind: "seen only in a search excerpt; stand-in shape only, never shown"},
  shape: {
    wheelRadiusOfHeight: 0.21,
    frontOverhangShare: 0.42,
    groundClearanceOfWheelRadius: 0.78,
    windscreenBaseOfEyeToEdge: 0.45,
    cabRearOfEyeToEdge: null,
    cabWidthOfWidth: 0.9,
    wheelWidthOfWidth: 0.12,
    bedRimOfHeight: 0,
    windscreenRunOfCabHeight: 0.95,
    lampWidthOfWidth: 0.14,
    lampHeight: 8,
    lampDrop: 9,
    grilleWidthOfWidth: 0.36,
    grilleHeightOfFace: 0.24,
    bumperHeight: 10,
    mirrorSize: 11,
    tailLampWidth: 12,
    tailLampHeight: 9,
  },
}

export const VEHICLES: VehicleSpec[] = [TALL_PICKUP, HATCHBACK]

/** A standing two-year-old: the published median height of boys at 24 months (Source 8). */
export const CHILD_AGE_2: Figure = {value: 87.1, source: "Source 8", kind: "published median, boys, 24 months (girls 85.7 cm, Source 9)"}

/** One row of the summary card: how far in front of the edge something this tall stays hidden. */
export interface SummaryRowSpec {
  /** What the row is about; "" = "something <height> tall", written by the Lens in metres. */
  label: string
  height: number
  /** Source of the height itself ("" when it is a round test height, not a published figure). */
  heightSource: string
  /** Show the range across the published eye heights beside this row's distance (the ground and the two-year-old). */
  showRange: boolean
}

/**
 * Rows of the summary card, in its order: the two-year-old first (its largest), the ground last. 30 cm and 50 cm are
 * test heights, not published figures.
 */
export const SUMMARY_ROWS: SummaryRowSpec[] = [
  {label: "a standing two-year-old", height: CHILD_AGE_2.value, heightSource: CHILD_AGE_2.source, showRange: true},
  {label: "", height: 50, heightSource: "", showRange: false},
  {label: "", height: 30, heightSource: "", showRange: false},
  {label: "the ground", height: 0, heightSource: "", showRange: true},
]

/** What a number shows in place of its source once the user has set the point themselves. */
export const SET_BY_YOU = "set by you"

export function vehicleById(id: string): VehicleSpec | null {
  for (const v of VEHICLES) {
    if (v.id === id) {
      return v
    }
  }
  return null
}
