/**
 * SightLine — the driver's sight line over the bonnet edge, as plain maths.
 *
 * Owns: every geometric decision the Lens makes (SEEN / HIDDEN / no answer, the height of
 * the sight line where you stand, where it meets the ground, the hidden strip,
 * the my-height mark, the summary distances).
 *
 * Imports NOTHING (no Lens Studio types, no other module), so the same file is
 * tested outside the Lens by tests/sightline.test.mjs. Points are plain
 * {x, y, z} objects in centimetres, y up. Uses only erasable TypeScript syntax.
 *
 * The 2D model (devpost/sources.md): eye height E, edge height B, horizontal
 * eye-to-edge distance d. The sight line drops (E - B) / d per cm forward.
 * Something of height h is hidden out to (B - h) * d / (E - B) in front of the
 * edge; anything at least as tall as B is never fully hidden.
 *
 * In 3D the sight line is drawn in the vertical plane through the eye and the
 * wearer's head, and crosses the edge segment between its two ends.
 */

export interface P3 {
  x: number
  y: number
  z: number
}

export interface ZoneOptions {
  /** How far in front of the edge the overlays show (cm). */
  zoneDepth: number
  /** Where there is no answer, how far past either end of the edge (sideways) the overlays still show (cm). */
  lateralMargin: number
  /** Longest sight line / strip drawn when the line never reaches the ground (cm). */
  maxLineLength: number
}

export interface StraightAhead {
  /** Eye height above the ground. */
  eyeHeight: number
  /** Edge height above the ground, straight ahead of the eye. */
  edgeHeight: number
  /** Horizontal perpendicular distance from the eye to the edge line. */
  eyeToEdge: number
}

/**
 * What the calculation says about the head. NO_ANSWER: the view to it does not
 * pass over the bonnet edge (past an end, or not in front of it). The body's
 * sides are not modelled, so it is never read as SEEN there.
 */
export type SightState = "SEEN" | "HIDDEN" | "NO_ANSWER"

export interface SightEvaluation {
  state: SightState
  /**
   * The overlays show: the head is in front of the edge, within zoneDepth, and either there is an answer (the view
   * to it crosses the edge between its ends, wherever that is) or it is at most lateralMargin past an end.
   */
  inFront: boolean
  /** Head's horizontal distance in front of the edge line (negative = behind it). */
  perpDistance: number
  /** Head's position along the edge, measured from end A (cm). */
  lateral: number
  edgeLength: number
  /** The sight line from the eye to the head passes beside the bonnet, past an end. */
  beyondEnds: boolean
  /** Where the eye-to-head plane crosses the edge line (0 = end A, 1 = end B). */
  edgeT: number
  /** The point on the edge the sight line passes over (clamped to the segment). */
  edgePoint: P3
  /** Head height above the ground. */
  headHeight: number
  /** Height of the sight line above the ground at the head's spot; below it nothing shows. */
  lineHeightAtHead: number
  /** Head is below the sight line, in front of the edge, and not past an end. */
  hidden: boolean
  lineStart: P3
  lineEnd: P3
  /** Where the sight line meets the ground, or null when it does not (beside the bonnet, or edge above the eye). */
  groundPoint: P3 | null
  /** Horizontal distance of groundPoint in front of the edge (Infinity when it never lands). */
  groundDistance: number
  /** Ground point where something as tall as the head is now first shows. */
  myHeightPoint: P3
  /** Horizontal distance of myHeightPoint in front of the edge. */
  myHeightDistance: number
  /** Hidden strip on the ground: near A, near B, far B, far A. */
  stripCorners: P3[]
  /** Horizontal unit vector pointing out of the vehicle, away from the eye. */
  forward: P3
  /** Horizontal unit vector from end A to end B. */
  along: P3
  /** Eye's horizontal distance behind the edge line. */
  eyeDistance: number
}

export function p3(x: number, y: number, z: number): P3 {
  return {x: x, y: y, z: z}
}

function sub(a: P3, b: P3): P3 {
  return {x: a.x - b.x, y: a.y - b.y, z: a.z - b.z}
}

function addScaled(a: P3, d: P3, s: number): P3 {
  return {x: a.x + d.x * s, y: a.y + d.y * s, z: a.z + d.z * s}
}

/** Dot product in the horizontal plane (x, z). */
function dotH(a: P3, b: P3): number {
  return a.x * b.x + a.z * b.z
}

function clamp01(t: number): number {
  return t < 0 ? 0 : t > 1 ? 1 : t
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/** Height of the sight line above the ground, x cm in front of the edge (2D model). */
export function lineHeightAt(eyeHeight: number, edgeHeight: number, eyeToEdge: number, x: number): number {
  return edgeHeight - (x * (eyeHeight - edgeHeight)) / eyeToEdge
}

/**
 * How far in front of the edge something `height` tall stays fully hidden (2D model).
 * Returns null when it is never fully hidden (at least as tall as the edge),
 * and Infinity when the edge is at or above the eye (nothing in front shows).
 */
export function hiddenDistance(eyeHeight: number, edgeHeight: number, eyeToEdge: number, height: number): number | null {
  if (height >= edgeHeight) {
    return null
  }
  if (eyeHeight <= edgeHeight) {
    return Infinity
  }
  return ((edgeHeight - height) * eyeToEdge) / (eyeHeight - edgeHeight)
}

/** A hidden distance worked out for several eye heights (cm in front of the edge). */
export interface DistanceRange {
  /** Shortest: the highest eye. */
  near: number
  /** Longest: the lowest eye (Infinity when the edge is at or above that eye). */
  far: number
}

/**
 * How far something `height` tall stays hidden for each of `eyeHeights`, with
 * the edge height and the eye-to-edge distance unchanged (2D model): the range
 * shown beside a hidden distance. Returns null when it is never fully hidden
 * (at least as tall as the edge) or when no eye height is given.
 */
export function hiddenRange(
  eyeHeights: number[],
  edgeHeight: number,
  eyeToEdge: number,
  height: number,
): DistanceRange | null {
  if (eyeHeights.length === 0 || eyeToEdge <= 0) {
    return null
  }
  let near = Infinity
  let far = -Infinity
  for (const eyeHeight of eyeHeights) {
    const d = hiddenDistance(eyeHeight, edgeHeight, eyeToEdge, height)
    if (d === null) {
      return null
    }
    near = Math.min(near, d)
    far = Math.max(far, d)
  }
  return {near: near, far: far}
}

interface EdgeFrame {
  along: P3
  forward: P3
  length: number
  eyeDistance: number
}

function edgeFrame(eye: P3, a: P3, b: P3): EdgeFrame {
  let ax = b.x - a.x
  let az = b.z - a.z
  let length = Math.sqrt(ax * ax + az * az)
  if (length < 1e-6) {
    ax = 1
    az = 0
    length = 0
  } else {
    ax /= length
    az /= length
  }
  const along = p3(ax, 0, az)
  let forward = p3(az, 0, -ax)
  // forward points away from the eye
  if (dotH(forward, sub(eye, a)) > 0) {
    forward = p3(-az, 0, ax)
  }
  const eyeDistance = -dotH(forward, sub(eye, a))
  return {along: along, forward: forward, length: length, eyeDistance: eyeDistance}
}

/** Eye height, edge height and eye-to-edge distance straight ahead of the eye, from the current points. */
export function straightAhead(eye: P3, a: P3, b: P3, groundY: number): StraightAhead {
  const f = edgeFrame(eye, a, b)
  const t = f.length > 0 ? clamp01(dotH(f.along, sub(eye, a)) / f.length) : 0.5
  return {
    eyeHeight: eye.y - groundY,
    edgeHeight: lerp(a.y, b.y, t) - groundY,
    eyeToEdge: f.eyeDistance,
  }
}

/** Hidden distance for each height, worked out straight ahead from the current points (null = never fully hidden). */
export function summarize(eye: P3, a: P3, b: P3, groundY: number, heights: number[]): Array<number | null> {
  const s = straightAhead(eye, a, b, groundY)
  const out: Array<number | null> = []
  for (const h of heights) {
    out.push(s.eyeToEdge > 0 ? hiddenDistance(s.eyeHeight, s.edgeHeight, s.eyeToEdge, h) : null)
  }
  return out
}

/**
 * Evaluate the sight line for the wearer's head.
 * eye: driver's eye point. a, b: the two ends of the bonnet's front edge.
 * head: the wearer's head. groundY: ground height (world y).
 */
export function evaluate(eye: P3, a: P3, b: P3, head: P3, groundY: number, opts: ZoneOptions): SightEvaluation {
  const f = edgeFrame(eye, a, b)
  const perpDistance = dotH(f.forward, sub(head, a))
  const lateral = dotH(f.along, sub(head, a))
  const headHeight = head.y - groundY
  const valid = f.eyeDistance > 1 && f.length > 0

  // Horizontal ray from the eye towards the head; lambda = 0 at the eye, 1 at the head.
  const r = p3(head.x - eye.x, 0, head.z - eye.z)
  const rLen = Math.sqrt(r.x * r.x + r.z * r.z)
  const denom = dotH(f.forward, r) // = perpDistance + eyeDistance
  const towardsEdge = valid && denom > 1e-6
  const lambdaP = towardsEdge ? f.eyeDistance / denom : 1
  const crossXZ = addScaled(eye, r, lambdaP)
  const edgeT = f.length > 0 ? dotH(f.along, sub(crossXZ, a)) / f.length : 0.5
  const beyondEnds = towardsEdge && (edgeT < 0 || edgeT > 1)
  const tc = clamp01(edgeT)
  const edgeY = lerp(a.y, b.y, tc)
  const edgePoint = p3(lerp(a.x, b.x, tc), edgeY, lerp(a.z, b.z, tc))

  // Height of the sight line (eye -> edge point, extended) at the head's horizontal spot.
  const yAtHead = towardsEdge ? eye.y + (edgeY - eye.y) / lambdaP : eye.y
  const lineHeightAtHead = Math.max(0, yAtHead - groundY)
  const answer = towardsEdge && perpDistance > 0 && !beyondEnds
  const inFront =
    valid &&
    perpDistance > 0 &&
    perpDistance <= opts.zoneDepth &&
    (answer || (lateral >= -opts.lateralMargin && lateral <= f.length + opts.lateralMargin))
  const hidden = answer && head.y < yAtHead

  // Ground landing along the eye -> head plane.
  let groundPoint: P3 | null = null
  let groundDistance = Infinity
  let lineEnd: P3
  const maxLambda = rLen > 1e-6 ? opts.maxLineLength / rLen : 1
  if (!towardsEdge || beyondEnds) {
    // The view to the head does not pass over the edge: no answer, and no line is drawn (the Lens checks state).
    lineEnd = p3(head.x, head.y, head.z)
  } else if (edgeY < eye.y) {
    let lambdaG = (lambdaP * (eye.y - groundY)) / (eye.y - edgeY)
    groundDistance = lambdaG * denom - f.eyeDistance
    if (lambdaG > maxLambda) {
      lambdaG = maxLambda
      lineEnd = addScaled(eye, r, lambdaG)
      lineEnd.y = eye.y + ((edgeY - eye.y) * lambdaG) / lambdaP
    } else {
      groundPoint = addScaled(eye, r, lambdaG)
      groundPoint.y = groundY
      lineEnd = p3(groundPoint.x, groundPoint.y, groundPoint.z)
    }
  } else {
    lineEnd = addScaled(eye, r, maxLambda)
    lineEnd.y = eye.y + ((edgeY - eye.y) * maxLambda) / lambdaP
  }

  // Where something as tall as the head is now first shows, along the same plane.
  let myHeightDistance = 0
  let myHeightPoint = p3(crossXZ.x, groundY, crossXZ.z)
  if (towardsEdge && head.y < edgeY) {
    if (edgeY < eye.y) {
      const lambdaH = (lambdaP * (eye.y - head.y)) / (eye.y - edgeY)
      myHeightDistance = lambdaH * denom - f.eyeDistance
      myHeightPoint = addScaled(eye, r, lambdaH)
      myHeightPoint.y = groundY
    } else {
      myHeightDistance = Infinity
      myHeightPoint = addScaled(eye, r, maxLambda)
      myHeightPoint.y = groundY
    }
  }

  // Hidden strip: ground from the edge out to where the sight line over each end lands.
  const stripFar = (end: P3): number => {
    if (end.y <= groundY) {
      return 0
    }
    if (end.y >= eye.y) {
      return opts.maxLineLength
    }
    return Math.min(opts.maxLineLength, (f.eyeDistance * (end.y - groundY)) / (eye.y - end.y))
  }
  const nearA = p3(a.x, groundY, a.z)
  const nearB = p3(b.x, groundY, b.z)
  const farA = addScaled(nearA, f.forward, valid ? stripFar(a) : 0)
  const farB = addScaled(nearB, f.forward, valid ? stripFar(b) : 0)

  return {
    state: !answer ? "NO_ANSWER" : hidden ? "HIDDEN" : "SEEN",
    inFront: inFront,
    perpDistance: perpDistance,
    lateral: lateral,
    edgeLength: f.length,
    beyondEnds: beyondEnds,
    edgeT: edgeT,
    edgePoint: edgePoint,
    headHeight: headHeight,
    lineHeightAtHead: lineHeightAtHead,
    hidden: hidden,
    lineStart: p3(eye.x, eye.y, eye.z),
    lineEnd: lineEnd,
    groundPoint: groundPoint,
    groundDistance: groundDistance,
    myHeightPoint: myHeightPoint,
    myHeightDistance: myHeightDistance,
    stripCorners: [nearA, nearB, farB, farA],
    forward: f.forward,
    along: f.along,
    eyeDistance: f.eyeDistance,
  }
}

/**
 * What the driver sees of an upright marker standing on the ground: read from
 * evaluate() called with the marker's top as the "head", so it is decided by
 * exactly the rule that sets the tag (HIDDEN = the top is under the sight line).
 */
export interface MarkerView {
  /** NO_ANSWER: past an end of the edge, or not in front of it. */
  state: SightState
  /** The whole marker is under the sight line, in front of the edge and not past an end. */
  hidden: boolean
  /** How much of its top shows above the sight line (cm): 0 when hidden, null when there is no answer. */
  visibleTop: number | null
  /** Its horizontal distance in front of the bonnet edge (cm). */
  beyondEdge: number
}

export function markerView(e: SightEvaluation): MarkerView {
  const visibleTop =
    e.state === "NO_ANSWER"
      ? null
      : e.state === "HIDDEN"
        ? 0
        : Math.max(0, Math.min(e.headHeight, e.headHeight - e.lineHeightAtHead))
  return {state: e.state, hidden: e.hidden, visibleTop: visibleTop, beyondEdge: e.perpDistance}
}

export interface P2 {
  x: number
  y: number
}

/**
 * The side-view diagram, in cm: x = horizontal distance in front of the bonnet
 * edge (negative = behind it, towards the eye), y = height above the ground.
 * It is the vertical plane through the eye and the head, the same plane the
 * sight line and the tag are worked out in.
 */
export interface SideView {
  /** Left end of the drawing: the eye, behind the edge (negative). */
  xMin: number
  /** Right end of the drawing (aheadMax in front of the edge). */
  xMax: number
  eye: P2
  edge: P2
  /** End of the drawn sight line: where it meets the ground, or where it leaves the drawing. */
  lineEnd: P2
  /** The line goes on past the right end of the drawing before it lands (or never lands). */
  continues: boolean
  /** Distance in front of the edge where the line lands (Infinity = never, or beside the bonnet). */
  landDistance: number
  /** Hidden region under the line, in front of the edge: edge foot, ground under the line end, line end, edge top. */
  hiddenRegion: P2[]
  /** The wearer: distance in front of the edge and head height (clamped to the drawing). */
  you: P2
  /** The wearer is past the right end (or above the top) of the drawing and is drawn at its border. */
  youClamped: boolean
  /** Height of the drawn line at the wearer's distance (same as lineHeightAtHead). */
  lineAtYou: number
  /** Same as the tag: the head is below the sight line. */
  youHidden: boolean
  /** Past an end of the edge (the tag says so): no line and no "you" are drawn. */
  noAnswer: boolean
}

/**
 * Side view for an evaluation from evaluate(): the eye, the edge point the line
 * passes over, the line (through lineHeightAt / hiddenDistance), the hidden
 * region under it and the wearer. Shows at most aheadMax cm in front of the
 * edge and yMax cm high. With no answer (past an end) the line has no length and
 * nothing is marked hidden; the drawing shows neither the line nor the wearer.
 */
export function sideView(e: SightEvaluation, groundY: number, aheadMax: number, yMax: number): SideView {
  const D = Math.max(1, e.eyeDistance)
  const E = e.lineStart.y - groundY
  const B = e.edgePoint.y - groundY
  const youX = Math.max(0, Math.min(aheadMax, e.perpDistance))
  const youY = Math.max(0, Math.min(yMax, e.headHeight))
  const youClamped = youX !== e.perpDistance || youY !== e.headHeight
  const eye = {x: -D, y: E}
  const edge = {x: 0, y: B}
  const you = {x: youX, y: youY}
  const noAnswer = e.state === "NO_ANSWER"
  if (noAnswer) {
    return {
      xMin: -D,
      xMax: aheadMax,
      eye: eye,
      edge: edge,
      lineEnd: {x: eye.x, y: eye.y},
      continues: false,
      landDistance: Infinity,
      hiddenRegion: [{x: 0, y: 0}, {x: 0, y: 0}, {x: 0, y: 0}, {x: 0, y: 0}],
      you: you,
      youClamped: youClamped,
      lineAtYou: e.lineHeightAtHead,
      youHidden: e.hidden,
      noAnswer: noAnswer,
    }
  }
  const land = hiddenDistance(E, B, D, 0)
  const landDistance = land === null ? 0 : land
  const continues = landDistance > aheadMax
  let lineEnd: P2
  if (!continues) {
    lineEnd = {x: landDistance, y: 0}
  } else {
    const yEnd = lineHeightAt(E, B, D, aheadMax)
    if (yEnd <= yMax) {
      lineEnd = {x: aheadMax, y: yEnd}
    } else {
      // Edge above the eye: the line rises; stop it at the top of the drawing.
      lineEnd = {x: B - E > 1e-6 ? Math.min(aheadMax, ((yMax - B) * D) / (B - E)) : aheadMax, y: yMax}
    }
  }
  return {
    xMin: -D,
    xMax: aheadMax,
    eye: eye,
    edge: edge,
    lineEnd: lineEnd,
    continues: continues,
    landDistance: landDistance,
    hiddenRegion: [{x: 0, y: 0}, {x: lineEnd.x, y: 0}, {x: lineEnd.x, y: lineEnd.y}, {x: 0, y: B}],
    you: you,
    youClamped: youClamped,
    lineAtYou: lineHeightAt(E, B, D, e.perpDistance),
    youHidden: e.hidden,
    noAnswer: noAnswer,
  }
}

/** 1146.2 -> "1,146". */
export function formatWholeCm(v: number): string {
  if (!isFinite(v)) {
    return "no end"
  }
  const n = Math.round(v)
  const neg = n < 0
  let s = String(Math.abs(n))
  let out = ""
  while (s.length > 3) {
    out = "," + s.substring(s.length - 3) + out
    s = s.substring(0, s.length - 3)
  }
  return (neg ? "-" : "") + s + out
}

/** 57.6497 -> "57.6". */
export function formatTenthCm(v: number): string {
  if (!isFinite(v)) {
    return "no end"
  }
  return (Math.round(v * 10) / 10).toFixed(1)
}

/** A height in metres, two decimals: 87.1 cm -> "0.87", 105.51 cm -> "1.06". */
export function formatHeightM(cm: number): string {
  if (!isFinite(cm)) {
    return "no end"
  }
  return (Math.round(cm) / 100).toFixed(2)
}

/** A distance in metres, one decimal: 282.45 cm -> "2.8", 1146.2 cm -> "11.5". */
export function formatDistanceM(cm: number): string {
  if (!isFinite(cm)) {
    return "no end"
  }
  return (Math.round(cm / 10) / 10).toFixed(1)
}

/** A range in metres: "2.1 to 4.7 m", or "8.7 m or more" when the far end never lands. */
export function formatRangeM(r: DistanceRange): string {
  if (!isFinite(r.far)) {
    return `${formatDistanceM(r.near)} m or more`
  }
  return `${formatDistanceM(r.near)} to ${formatDistanceM(r.far)} m`
}
