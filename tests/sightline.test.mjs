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
  assert.equal(P.bonnetEdgeHeight.value, 115.6); assert.equal(P.bonnetEdgeHeight.source, "[1]")
  assert.equal(P.driverEyeHeight.value, 140.2); assert.equal(P.driverEyeHeight.source, "[6]")
  assert.equal(P.eyeToEdge.value, 243.8); assert.equal(P.eyeToEdge.source, "[5]")
  assert.equal(P.edgeWidth.value, 189.4); assert.equal(P.edgeWidth.source, "[10]")
  assert.equal(H.bonnetEdgeHeight.value, 75); assert.equal(H.bonnetEdgeHeight.source, "[7]")
  assert.equal(H.driverEyeHeight.value, 117.3); assert.equal(H.eyeToEdge.value, 243.8)
  assert.equal(child, 87.1); assert.equal(CFG.CHILD_AGE_2.source, "[8]")
})

for (const [v, expect] of [[P, ["1,146", "848", "650", "282"]], [H, ["432", "259", "144", null]]]) {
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

check("criterion 5: low and past the end of the edge -> SEEN", () => {
  const pt = points(P)
  const e = SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(P.edgeWidth.value / 2 + 100, child, 100), g, zone)
  assert.equal(e.beyondEnds, true); assert.equal(e.hidden, false); assert.equal(e.inFront, true)
  const e2 = SL.evaluate(pt.eye, pt.a, pt.b, pt.toWorld(P.edgeWidth.value / 2 - 30, child, 100), g, zone)
  assert.equal(e2.hidden, true)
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
  assert.ok(Math.abs(s[0] - independentHidden(140.2, 125.6, 243.8, 0)) < 1e-6)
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

check("format", () => {
  assert.equal(SL.formatWholeCm(1145.66), "1,146")
  assert.equal(SL.formatWholeCm(12345678), "12,345,678")
  assert.equal(SL.formatTenthCm(57.6497), "57.6")
})

console.log(`${passed} checks passed`)
