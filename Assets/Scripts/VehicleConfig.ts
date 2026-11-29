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
 * On screen the vehicles are named only "Tall pickup" and "Hatchback", and
 * sources appear only as bracketed numbers. Maker and publisher names stay in
 * devpost/sources.md.
 */

/** A published figure, in centimetres, with its bracketed source number. */
export interface Figure {
  value: number
  /** Bracketed source number(s) from devpost/sources.md, e.g. "[1]". */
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
}

export interface VehicleSpec {
  id: "tallPickup" | "hatchback"
  /** The only on-screen name. */
  label: string
  bonnetEdgeHeight: Figure
  driverEyeHeight: Figure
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
  label: "Tall pickup",
  bonnetEdgeHeight: {value: 115.6, source: "[1]", kind: "measured by the publisher (45.5 in)"},
  driverEyeHeight: {value: 140.2, source: "[6]", kind: "typical value for SUVs, vans and pickups (4.60 ft)"},
  eyeToEdge: {value: 243.8, source: "[5]", kind: "typical upper bound (8 ft)"},
  edgeWidth: {value: 189.4, source: "[10]", kind: "published overall width, used as the edge width"},
  eyeLateral: {value: 0, source: "none", kind: "no published figure; the model is 2D, so the eye sits on the centre line"},
  bodyLength: {value: 559.1, source: "[10]", kind: "published, stand-in shape only"},
  bodyHeight: {value: 190.5, source: "[10]", kind: "published, stand-in shape only"},
  wheelbase: {value: 348.8, source: "[10]", kind: "published, stand-in shape only"},
  shape: {
    wheelRadiusOfHeight: 0.21,
    frontOverhangShare: 0.42,
    groundClearanceOfWheelRadius: 0.55,
    windscreenBaseOfEyeToEdge: 0.6,
    cabRearOfEyeToEdge: 1.45,
    cabWidthOfWidth: 0.92,
    wheelWidthOfWidth: 0.14,
    bedRimOfHeight: 0.06,
  },
}

export const HATCHBACK: VehicleSpec = {
  id: "hatchback",
  label: "Hatchback",
  bonnetEdgeHeight: {value: 75, source: "[7]", kind: "published by the report"},
  driverEyeHeight: {value: 117.3, source: "[6]", kind: "typical value for passenger cars (3.85 ft)"},
  eyeToEdge: {value: 243.8, source: "[5]", kind: "typical upper bound (8 ft)"},
  edgeWidth: {value: 178.9, source: "unconfirmed", kind: "seen only in a search excerpt; stand-in shape only, never shown"},
  eyeLateral: {value: 0, source: "none", kind: "no published figure; the model is 2D, so the eye sits on the centre line"},
  bodyLength: {value: 428.4, source: "unconfirmed", kind: "seen only in a search excerpt; stand-in shape only, never shown"},
  bodyHeight: {value: 145.6, source: "unconfirmed", kind: "seen only in a search excerpt; stand-in shape only, never shown"},
  wheelbase: {value: 263.6, source: "unconfirmed", kind: "seen only in a search excerpt; stand-in shape only, never shown"},
  shape: {
    wheelRadiusOfHeight: 0.21,
    frontOverhangShare: 0.42,
    groundClearanceOfWheelRadius: 0.55,
    windscreenBaseOfEyeToEdge: 0.45,
    cabRearOfEyeToEdge: null,
    cabWidthOfWidth: 0.9,
    wheelWidthOfWidth: 0.12,
    bedRimOfHeight: 0,
  },
}

export const VEHICLES: VehicleSpec[] = [TALL_PICKUP, HATCHBACK]

/** A standing two-year-old: WHO boys' median height at 24 months. */
export const CHILD_AGE_2: Figure = {value: 87.1, source: "[8]", kind: "WHO median, boys, 24 months (girls 85.7 cm [9])"}

/** One row of the summary card: how far in front of the edge something this tall stays hidden. */
export interface SummaryRowSpec {
  label: string
  height: number
  /** Source of the height itself ("" when it is a round test height, not a published figure). */
  heightSource: string
}

/** Rows of the summary card, as listed in the brief. 30 cm and 50 cm are test heights, not published figures. */
export const SUMMARY_ROWS: SummaryRowSpec[] = [
  {label: "the ground", height: 0, heightSource: ""},
  {label: "a 30 cm thing", height: 30, heightSource: ""},
  {label: "a 50 cm thing", height: 50, heightSource: ""},
  {label: "a standing two-year-old", height: CHILD_AGE_2.value, heightSource: CHILD_AGE_2.source},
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
