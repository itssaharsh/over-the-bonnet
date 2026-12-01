// Independent check of Assets/Scripts/SightLine.ts outside the Lens.
// Run: node --experimental-strip-types tests/sightline.test.mjs
// The expected values are the worked-out table in devpost/sources.md, and a
// second, separately written formula below (not imported from the Lens).
import assert from "node:assert/strict"
import * as SL from "../Assets/Scripts/SightLine.ts"
import * as CFG from "../Assets/Scripts/VehicleConfig.ts"

let passed = 0
function check(name, fn) {
  try {
    fn()
    passed++
    console.log("PASS", name)
  } catch (e) {
    console.log("FAIL", name, "-", e.message)
    process.exitCode = 1
  }
}

// Independent formula, written here from the words in sources.md.
function independentHidden(E, B, d, h) {
  if (h >= B) return null
  return (B - h) * d / (E - B)
}

const P = CFG.TALL_PICKUP
const H = CFG.HATCHBACK
const child = CFG.CHILD_AGE_2.value
const g = -150

// Build the published points in a world frame: edge centre 250 cm ahead of the start, facing the user (+z).
function points(v, yaw = 0, origin = {x: 0, z: -250}) {
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const w = (lx, ly, lz) => ({x: origin.x + c * lx + s * lz, y: g + ly, z: origin.z - s * lx + c * lz})
  return {
    eye: w(v.eyeLateral.value, v.driverEyeHeight.value, -v.eyeToEdge.value),
    a: w(-v.edgeWidth.value / 2, v.bonnetEdgeHeight.value, 0),
    b: w(v.edgeWidth.value / 2, v.bonnetEdgeHeight.value, 0),
    toWorld: w,
  }
}
const zone = {zoneDepth: 500, lateralMargin: 150, maxLineLength: 3000}
const heights = CFG.SUMMARY_ROWS.map((r) => r.height)

check("config holds the published figures", () => {
  assert.equal(P.label, "Large pickup"); assert.equal(H.label, "Mid-size hatchback")
  assert.equal(P.bonnetEdgeHeight.value, 115.6); assert.equal(P.bonnetEdgeHeight.source, "Source 1")
  assert.equal(P.driverEyeHeight.value, 140.2); assert.equal(P.driverEyeHeight.source, "Source 6")
  assert.equal(P.eyeToEdge.value, 243.8); assert.equal(P.eyeToEdge.source, "Source 5")
  assert.equal(P.edgeWidth.value, 189.4); assert.equal(P.edgeWidth.source, "Source 10")
  assert.equal(H.bonnetEdgeHeight.value, 75); assert.equal(H.bonnetEdgeHeight.source, "Source 7")
  assert.equal(H.driverEyeHeight.value, 117.3); assert.equal(H.eyeToEdge.value, 243.8)
  assert.equal(child, 87.1); assert.equal(CFG.CHILD_AGE_2.source, "Source 8")
})

check("config holds the published eye-height range (sources.md), each Source 6", () => {
  // Values as published in [6]: 4.28 / 4.86 ft (multipurpose vehicles), 3.59 / 3.89 ft (passenger cars).
  const ft = (f) => Math.round(f * 30.48 * 10) / 10
  assert.equal(P.driverEyeHeightLow.value, ft(4.28)); assert.equal(P.driverEyeHeightHigh.value, ft(4.86))
  assert.equal(H.driverEyeHeightLow.value, ft(3.59)); assert.equal(H.driverEyeHeightHigh.value, ft(3.89))
  for (const v of [P, H]) {
    assert.equal(v.driverEyeHeightLow.source, "Source 6"); assert.equal(v.driverEyeHeightHigh.source, "Source 6")
    assert.ok(v.driverEyeHeightLow.value < v.driverEyeHeight.value && v.driverEyeHeight.value < v.driverEyeHeightHigh.value)
  }
})

const eyesOf = (v) => [v.driverEyeHeightLow.value, v.driverEyeHeightHigh.value]

check("range: pickup two-year-old 2.1 to 4.7 m; hatchback ground 4.2 to 5.3 m (sources.md)", () => {
  const rp = SL.hiddenRange(eyesOf(P), P.bonnetEdgeHeight.value, P.eyeToEdge.value, child)
  assert.equal(SL.formatDistanceM(rp.near), "2.1"); assert.equal(SL.formatDistanceM(rp.far), "4.7")
  assert.equal(SL.formatRangeM(rp), "2.1 to 4.7 m")
  // Independent: the high eye gives the near end, the low eye the far end.
  assert.ok(Math.abs(rp.near - independentHidden(P.driverEyeHeightHigh.value, 115.6, 243.8, child)) < 1e-6)
  assert.ok(Math.abs(rp.far - independentHidden(P.driverEyeHeightLow.value, 115.6, 243.8, child)) < 1e-6)
  const rh = SL.hiddenRange(eyesOf(H), H.bonnetEdgeHeight.value, H.eyeToEdge.value, 0)
  assert.equal(SL.formatRangeM(rh), "4.2 to 5.3 m")
  assert.ok(Math.abs(rh.near - independentHidden(H.driverEyeHeightHigh.value, 75, 243.8, 0)) < 1e-6)
  assert.ok(Math.abs(rh.far - independentHidden(H.driverEyeHeightLow.value, 75, 243.8, 0)) < 1e-6)
  // The headline figure sits inside its range.
  const mid = independentHidden(140.2, 115.6, 243.8, child)
  assert.ok(rp.near < mid && mid < rp.far)
})

check("range: pickup ground 8.7 to 18.9 m; hatchback two-year-old never fully hidden (no range)", () => {
  const rg = SL.hiddenRange(eyesOf(P), P.bonnetEdgeHeight.value, P.eyeToEdge.value, 0)
  assert.equal(SL.formatRangeM(rg), "8.7 to 18.9 m")
  assert.equal(SL.hiddenRange(eyesOf(H), H.bonnetEdgeHeight.value, H.eyeToEdge.value, child), null)
  // An edge dragged above the low eye: the far end never lands.
  const up = SL.hiddenRange(eyesOf(P), 135, P.eyeToEdge.value, 0)
  assert.equal(up.far, Infinity); assert.equal(SL.formatRangeM(up), "25.1 m or more")
})

check("metres on screen: heights two decimals, distances one", () => {
  assert.equal(SL.formatHeightM(87.1), "0.87"); assert.equal(SL.formatHeightM(150), "1.50")
  assert.equal(SL.formatHeightM(105.5098), "1.06"); assert.equal(SL.formatHeightM(57.6497), "0.58")
  assert.equal(SL.formatDistanceM(282.45), "2.8"); assert.equal(SL.formatDistanceM(1146.2), "11.5")
  assert.equal(SL.formatDistanceM(100), "1.0")
})

// In the card's order: the two-year-old first, then 0.50 m, 0.30 m, the ground last.
for (const [v, expect] of [[P, ["282", "650", "848", "1,146"]], [H, [null, "144", "259", "432"]]]) {
  for (const yaw of [0, 0.7, -2.1]) {
    check(`${v.label} summary (yaw ${yaw}) = ${expect.map((x) => x ?? "never fully hidden").join(" / ")}`, () => {
      const pt = points(v, yaw)
      const got = SL.summarize(pt.eye, pt.a, pt.b, g, heights)
      for (let i = 0; i < heights.length; i++) {
        const ind = independentHidden(v.driverEyeHeight.value, v.bonnetEdgeHeight.value, v.eyeToEdge.value, heights[i])
        if (expect[i] === null) {
          assert.equal(got[i], null); assert.equal(ind, null)
        } else {
          assert.equal(SL.formatWholeCm(got[i]), expect[i])
          assert.ok(Math.abs(got[i] - ind) < 1e-6)
        }
      }
    })
  }
}

check("sight line height 100 cm in front: 105.5 (pickup), 57.6 (hatchback)", () => {
  for (const [v, want] of [[P, "105.5"], [H, "57.6"]]) {
    const pt = points(v)
    const head = pt.toWorld(0, 87.1, 100)
    const e = SL.evaluate(pt.eye, pt.a, pt.b, head, g, zone)
    assert.equal(SL.formatTenthCm(e.lineHeightAtHead), want)
    assert.equal(SL.formatTenthCm(SL.lineHeightAt(v.driverEyeHeight.value, v.bonnetEdgeHeight.value, v.eyeToEdge.value, 100)), want)
  }
})

check("criterion 3: pickup, 1 m in front: SEEN standing, HIDDEN at 87.1, SEEN again rising", () => {
  const pt = points(P)
  const at = (h) => SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(0, h, 100), g, zone)
  assert.equal(at(150).hidden, false); assert.equal(at(150).inFront, true)
  assert.equal(at(105.6).hidden, false)
  assert.equal(at(105.4).hidden, true)
  assert.equal(at(child).hidden, true)
  const e = at(child)
  assert.ok(e.lineHeightAtHead > child) // line passes over the head
  assert.equal(at(120).hidden, false)
})

check("criterion 4: pickup, head at 87.1, backing away flips at 282 cm, the my-height mark", () => {
  const pt = points(P)
  const at = (x) => SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(0, child, x), g, zone)
  assert.equal(at(281.5).hidden, true)
  assert.equal(at(283.5).hidden, false)
  const e = at(100)
  assert.equal(SL.formatWholeCm(e.myHeightDistance), "282")
  assert.ok(Math.abs(e.myHeightDistance - independentHidden(140.2, 115.6, 243.8, child)) < 1e-6)
})

check("criterion 5: low and past the end of the edge -> no answer (never SEEN); back in front -> HIDDEN low, SEEN tall", () => {
  const pt = points(P)
  const e = SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(P.edgeWidth.value / 2 + 100, child, 100), g, zone)
  assert.equal(e.beyondEnds, true); assert.equal(e.inFront, true); assert.equal(e.state, "NO_ANSWER"); assert.equal(e.hidden, false)
  const sv = SL.sideView(e, g, 450, 180)
  assert.equal(sv.noAnswer, true); assert.deepEqual(sv.lineEnd, sv.eye) // no line
  // At no height, and past the other end too.
  for (const side of [-1, 1]) {
    for (const h of [20, child, 120, 170]) {
      const n = SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(side * (P.edgeWidth.value / 2 + 100), h, 100), g, zone)
      assert.equal(n.state, "NO_ANSWER")
    }
  }
  const e2 = SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(P.edgeWidth.value / 2 - 30, child, 100), g, zone)
  assert.equal(e2.hidden, true); assert.equal(e2.state, "HIDDEN")
  const e3 = SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(P.edgeWidth.value / 2 - 30, 150, 100), g, zone)
  assert.equal(e3.state, "SEEN")
})

check("boundary: over a grid in front of the pickup, no answer exactly where the view to the head crosses past an end, else HIDDEN below the line and SEEN above it, and the tag shows at every place with an answer", () => {
  // Expected, from plain geometry (nothing from SightLine): seen from above, the view from the eye to the
  // head passes between the two ends exactly when the ends lie on opposite sides of it. Where it does, the
  // sight line keeps the slope it had from the eye down to the edge (similar triangles; the edge is level).
  const E = P.driverEyeHeight.value, B = P.bonnetEdgeHeight.value, d = P.eyeToEdge.value
  const side = (eye, head, end) => (head.x - eye.x) * (end.z - eye.z) - (head.z - eye.z) * (end.x - eye.x)
  const expected = (pt, head, inFrontBy) => {
    if (side(pt.eye, head, pt.a) * side(pt.eye, head, pt.b) > 0) return "NO_ANSWER"
    return head.y - g < B - (inFrontBy * (E - B)) / d ? "HIDDEN" : "SEEN"
  }
  const count = {SEEN: 0, HIDDEN: 0, NO_ANSWER: 0, beyondMargin: 0}
  for (const yaw of [0, 0.7]) {
    const pt = points(P, yaw)
    // The last row is a hair inside the 5 m zone: at exactly 500 cm, rounding in a turned frame decides.
    for (const x of Array.from({length: 20}, (_, i) => Math.min(25 * (i + 1), 499.9))) {
      for (let across = -350; across <= 350; across += 5) {
        for (const h of [50, 87, 150]) {
          const head = pt.toWorld(across, h, x)
          const want = expected(pt, head, x)
          const e = SL.evaluate(pt.eye, pt.a, pt.b, head, g, zone)
          assert.equal(e.state, want, `${x} cm in front, ${across} cm across, head ${h} cm, yaw ${yaw}`)
          assert.equal(e.hidden, want === "HIDDEN")
          // The tag shows wherever there is an answer (all these places are in front, within 5 m), and, with
          // none, up to 1.5 m past an end of the edge.
          const shown = want !== "NO_ANSWER" || Math.abs(across) <= P.edgeWidth.value / 2 + 150
          assert.equal(e.inFront, shown, `tag at ${x} cm in front, ${across} cm across, head ${h} cm, yaw ${yaw}: ${want}`)
          count[want]++
          if (want !== "NO_ANSWER" && Math.abs(across) > P.edgeWidth.value / 2 + 150) count.beyondMargin++
        }
      }
    }
  }
  console.log("  grid:", JSON.stringify(count))
  assert.ok(count.SEEN > 0 && count.HIDDEN > 0 && count.NO_ANSWER > 0 && count.beyondMargin > 0)
  // Worked spots, 1 m in front at 0.87 m: the view crosses the edge's line 1.10 x 243.8 / 343.8 = 0.78 m from
  // the centre (inside the 0.947 m end), and 1.60 x 243.8 / 343.8 = 1.13 m (past it).
  const pt = points(P)
  for (const s of [-1, 1]) {
    const at = (across) => SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(s * across, 87, 100), g, zone).state
    assert.equal(at(110), "HIDDEN")
    assert.equal(at(160), "NO_ANSWER")
  }
})

check("criterion 6: hatchback, 1 m in front: SEEN at 87.1 and 57.7, HIDDEN at 57.5", () => {
  const pt = points(H)
  const at = (h) => SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(0, h, 100), g, zone)
  assert.equal(at(child).hidden, false)
  assert.equal(at(57.7).hidden, false)
  assert.equal(at(57.5).hidden, true)
})

check("criterion 7: raising one handle moves the line, the strip and the numbers", () => {
  const pt = points(P)
  const head = pt.toWorld(0, child, 100)
  const before = SL.evaluate(pt.eye, pt.a, pt.b, head, g, zone)
  const a2 = {...pt.a, y: pt.a.y + 10}, b2 = {...pt.b, y: pt.b.y + 10}
  const after = SL.evaluate(pt.eye, a2, b2, head, g, zone)
  assert.ok(after.lineHeightAtHead > before.lineHeightAtHead)
  assert.ok(after.stripCorners[2].z > before.stripCorners[2].z)
  const s = SL.summarize(pt.eye, a2, b2, g, heights)
  heights.forEach((h, i) => assert.ok(Math.abs(s[i] - independentHidden(140.2, 125.6, 243.8, h)) < 1e-6))
})

check("overlay zone: hidden beyond 5 m and round the side", () => {
  const pt = points(P)
  assert.equal(SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(0, 150, 501), g, zone).inFront, false)
  assert.equal(SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(0, 150, 499), g, zone).inFront, true)
  assert.equal(SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(140, 150, -100), g, zone).inFront, false)
})

check("side view agrees with the tag and clamps at 450 cm", () => {
  const pt = points(P)
  for (const h of [child, 150]) {
    const e = SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(0, h, 100), g, zone)
    const sv = SL.sideView(e, g, 450, 180)
    assert.ok(Math.abs(sv.lineAtYou - e.lineHeightAtHead) < 1e-6)
    assert.equal(sv.youHidden, e.hidden)
    assert.equal(sv.you.y < sv.lineAtYou, e.hidden)
    assert.ok(Math.abs(sv.eye.y - 140.2) < 1e-6 && Math.abs(sv.eye.x + 243.8) < 1e-6)
    assert.ok(Math.abs(sv.edge.y - 115.6) < 1e-6 && sv.edge.x === 0)
    assert.equal(sv.continues, true)
    assert.equal(Math.round(sv.landDistance), 1146)
    assert.equal(sv.lineEnd.x, 450)
    assert.ok(Math.abs(sv.lineEnd.y - (115.6 - (450 * (140.2 - 115.6)) / 243.8)) < 1e-6)
  }
  const ph = points(H)
  const eh = SL.evaluate(ph.eye, ph.a, ph.b, ph.toWorld(0, child, 100), g, zone)
  const svh = SL.sideView(eh, g, 450, 180)
  assert.equal(svh.continues, false)
  assert.equal(Math.round(svh.landDistance), 432)
  assert.equal(svh.lineEnd.y, 0)
  assert.equal(svh.youHidden, false)
  assert.ok(Math.abs(svh.lineAtYou - 57.6497) < 1e-3)
})

check("criterion 9: marker 1 m in front of the pickup, seen from the published eye: 0.87 m hidden, 1.50 m shows its top 44 cm", () => {
  const pt = points(P)
  const seen = (h) => SL.markerView(SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(0, h, 100), g, zone))
  const low = seen(child)
  assert.equal(low.hidden, true); assert.equal(low.visibleTop, 0); assert.ok(Math.abs(low.beyondEdge - 100) < 1e-6)
  const tall = seen(150)
  assert.equal(tall.hidden, false)
  // Independent: the line is (B - x (E - B) / d) high at x = 100 cm; the marker shows above it.
  const lineAt100 = 115.6 - (100 * (140.2 - 115.6)) / 243.8
  assert.ok(Math.abs(tall.visibleTop - (150 - lineAt100)) < 1e-6)
  assert.equal(Math.round(tall.visibleTop), 44)
  // Same rule as the tag: the marker is hidden exactly when a head at its top would read HIDDEN.
  for (const h of [100, 105.4, 105.6, 120]) {
    const e = SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(0, h, 100), g, zone)
    assert.equal(SL.markerView(e).hidden, e.hidden)
  }
  // Past the bonnet's end there is no answer (never "the whole marker shows"); the hatchback shows the top of a 0.87 m marker.
  const beside = SL.markerView(SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(P.edgeWidth.value / 2 + 100, child, 100), g, zone))
  assert.equal(beside.state, "NO_ANSWER"); assert.equal(beside.hidden, false); assert.equal(beside.visibleTop, null)
  const ph = points(H)
  const hv = SL.markerView(SL.evaluate(ph.eye, ph.a, ph.b, ph.toWorld(0, child, 100), g, zone))
  assert.equal(hv.hidden, false); assert.equal(Math.round(hv.visibleTop), 29)
})

check("format", () => {
  assert.equal(SL.formatWholeCm(1145.66), "1,146")
  assert.equal(SL.formatWholeCm(12345678), "12,345,678")
  assert.equal(SL.formatTenthCm(57.6497), "57.6")
})

console.log(`${passed} checks passed`)
