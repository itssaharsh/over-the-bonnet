/**
 * SideViewDiagram — the small live side view on the bonnet front.
 *
 * Owns: drawing one SightLine.sideView() on the authored parts under the
 * SideView object (a child of StateTag, so it shows exactly when the tag shows
 * and grows with it): ground line, bonnet corner, edge dot, driver's eye dot,
 * the plate behind it all, the sight line, the hidden region under it, the "you" marker in the tag's
 * colour, the two-year-old tick at your position, and a mark when the line
 * runs on past the drawing. Holds no vehicle number: every point comes from
 * the same evaluation that sets the tag.
 * Units: tag-local cm, x right (away from the vehicle), y up, centred on SideView.
 */
import {AGE_TEXT} from "./BonnetLabelsUI"
import {LENS} from "./LensDefaults"
import {findDescendant, makePlate, roundedRect} from "./SceneUtil"
import {formatDistanceM, P2, SightEvaluation, sideView} from "./SightLine"

const PARTS = [
  "SV_Plate",
  "SV_Ground",
  "SV_Face",
  "SV_BonnetTop",
  "SV_EdgeDot",
  "SV_EyeDot",
  "SV_Line",
  "SV_Hidden",
  "SV_More1",
  "SV_More2",
  "SV_YouBar",
  "SV_YouHead",
  "SV_AgeTick",
  "SV_Caption",
  "SV_YouLabel",
  "SV_MoreLabel",
  "SV_AgeLabel",
]

export class SideViewDiagram {
  private parts: {[name: string]: SceneObject} = {}
  private ok = true
  private hiddenMesh: MeshBuilder | null = null
  private youMaterial: Material | null = null
  private youLabel: Text | null = null
  private moreLabel: Text | null = null
  private plate: RenderMeshVisual | null = null
  /** The plate with the "line lands at" lines under the drawing, and without them. */
  private plateMeshes: RenderMesh[] = []

  constructor(root: SceneObject) {
    for (const n of PARTS) {
      const o = findDescendant(root, n)
      if (!o) {
        print("[OverTheBonnet] SideViewDiagram: missing part " + n)
        this.ok = false
      } else {
        this.parts[n] = o
      }
    }
    if (!this.ok) {
      return
    }
    // Left of the tag column, past the gap that keeps the sight line clear; tops aligned.
    root
      .getTransform()
      .setLocalPosition(
        new vec3(
          -(LENS.tagHalfWidth + 2 * LENS.tagLineGap + LENS.sideViewWidth / 2),
          LENS.tagHeight / 2 - LENS.sideViewHeight / 2,
          0,
        ),
      )
    this.buildHiddenMesh()
    // One colour for the "you" bar and head, changed with the tag (a copy, so nothing else changes colour).
    const bar = this.rmv("SV_YouBar")
    const head = this.rmv("SV_YouHead")
    if (bar && head) {
      this.youMaterial = bar.mainMaterial.clone()
      bar.mainMaterial = this.youMaterial
      head.mainMaterial = this.youMaterial
    }
    const hidden = this.rmv("SV_Hidden")
    if (hidden) {
      const m = hidden.mainMaterial.clone()
      const c = m.mainPass.baseColor as vec4
      // A deeper red than the strip's, so "you" and "age 2" read on it (green and blue would lighten it most).
      m.mainPass.baseColor = new vec4(c.x, c.y * 0.1, c.z * 0.1, LENS.sideViewHiddenAlpha)
      hidden.mainMaterial = m
      hidden.setRenderOrder(LENS.sideViewHiddenOrder) // over the plate
    }
    const W = LENS.sideViewWidth
    const H = LENS.sideViewHeight
    const band = LENS.sideViewCaptionBand
    const noteH = 2 * band + 0.4
    // The same plate as the tag's, behind the drawing, its caption and the lines under it.
    this.plate = this.rmv("SV_Plate")
    if (this.plate) {
      makePlate(this.plate)
      const m = LENS.tagPlateMargin
      this.plateMeshes = [0, noteH + 0.6].map((note) =>
        roundedRect(W / 2 + m, -H / 2 - note - m, H / 2 + m, LENS.labelBackgroundMargin),
      )
      this.place("SV_Plate", new vec3(0, 0, -0.3))
    }
    const caption = this.text("SV_Caption")
    if (caption) {
      caption.text = `side view · heights ×${LENS.sideViewHeightScale}`
      this.setRect("SV_Caption", new vec3(-W / 4, H / 2 - band / 2, 0.4), W / 2, band, HorizontalAlignment.Left)
      caption.textFill.color = new vec4(1, 1, 1, 1)
    }
    this.moreLabel = this.text("SV_MoreLabel")
    if (this.moreLabel) {
      // Under the drawing (the bonnet front is clear there): where the line lands, and its range across eye heights.
      this.setRect("SV_MoreLabel", new vec3(0, -H / 2 - noteH / 2 - 0.6, 0.4), W, noteH, HorizontalAlignment.Left)
      this.moreLabel.textFill.color = new vec4(1, 0.95, 0.6, 1)
    }
    const lw = LENS.sideViewLabelWidth
    const lh = LENS.sideViewLabelHeight
    this.youLabel = this.text("SV_YouLabel")
    if (this.youLabel) {
      this.youLabel.text = "you"
      this.setRect("SV_YouLabel", vec3.zero(), lw, lh, HorizontalAlignment.Left)
      // White, so it reads on the shaded region; the marker itself carries the tag's colour.
      this.youLabel.textFill.color = new vec4(1, 1, 1, 1)
    }
    const age = this.text("SV_AgeLabel")
    if (age) {
      age.text = "age 2"
      age.textFill.color = AGE_TEXT
      this.setRect("SV_AgeLabel", vec3.zero(), lw, lh, HorizontalAlignment.Left)
    }
  }

  /**
   * Draw the side view for this evaluation; youColor is the tag's colour (seen
   * or hidden); landNote is the range shown under "line lands at" ("" = none).
   * With no answer (past an end) only the eye, the bonnet corner and the ground show.
   */
  draw(e: SightEvaluation, groundY: number, ageHeight: number, youColor: vec4, landNote: string = ""): void {
    if (!this.ok) {
      return
    }
    const W = LENS.sideViewWidth
    const H = LENS.sideViewHeight
    const left = -W / 2 + LENS.sideViewPad
    const right = W / 2 - LENS.sideViewPad
    const bottom = -H / 2 + LENS.sideViewPad
    const top = H / 2 - LENS.sideViewCaptionBand
    const D = Math.max(1, e.eyeDistance)
    const xs = (right - left) / (D + LENS.sideViewAhead)
    const ys = xs * LENS.sideViewHeightScale
    const sv = sideView(e, groundY, LENS.sideViewAhead, (top - bottom) / ys)
    const X = (x: number): number => left + (x - sv.xMin) * xs
    const Y = (y: number): number => bottom + y * ys
    const at = (p: P2): vec2 => new vec2(X(p.x), Y(p.y))
    const t = LENS.sideViewLine

    this.seg("SV_Ground", new vec2(X(sv.xMin), Y(0)), new vec2(X(sv.xMax), Y(0)), t, 0.1)
    // Bonnet corner: its front face up to the edge, and a stub of the bonnet top back towards the eye.
    this.seg("SV_Face", at({x: 0, y: 0}), at(sv.edge), t, 0.1)
    this.seg("SV_BonnetTop", at(sv.edge), at({x: sv.xMin * LENS.sideViewBonnetShare, y: sv.edge.y}), t, 0.1)
    this.dot("SV_EdgeDot", at(sv.edge), LENS.sideViewDot, 0.2)
    this.dot("SV_EyeDot", at(sv.eye), LENS.sideViewDot, 0.2)
    // Past an end of the edge the Lens has no answer: no sight line, no "you", no age tick at your spot.
    for (const n of ["SV_Line", "SV_YouBar", "SV_YouHead", "SV_YouLabel", "SV_AgeTick", "SV_AgeLabel"]) {
      if (this.parts[n].enabled === sv.noAnswer) {
        this.parts[n].enabled = !sv.noAnswer
      }
    }
    this.seg("SV_Line", at(sv.eye), at(sv.lineEnd), t, 0.15)
    this.setHidden(sv.hiddenRegion.map((p) => at(p)))

    // The line runs on past the drawing: an arrowhead at its end. Under the drawing: where it lands.
    this.parts["SV_More1"].enabled = sv.continues
    this.parts["SV_More2"].enabled = sv.continues
    if (this.moreLabel) {
      const lands = !sv.noAnswer
      if (this.plate) {
        this.plate.mesh = this.plateMeshes[lands ? 1 : 0]
      }
      this.moreLabel.getSceneObject().enabled = lands
      if (lands) {
        this.moreLabel.text =
          (isFinite(sv.landDistance) ? `line lands at ${formatDistanceM(sv.landDistance)} m` : "line never lands") +
          (landNote ? `\n(${landNote})` : "")
      }
    }
    if (sv.continues) {
      const end = at(sv.lineEnd)
      const dir = end.sub(at(sv.eye)).normalize()
      const arm = LENS.sideViewArrow
      for (const [name, a] of [
        ["SV_More1", 0.5],
        ["SV_More2", -0.5],
      ] as [string, number][]) {
        const c = Math.cos(Math.PI - a)
        const s = Math.sin(Math.PI - a)
        const back = new vec2(dir.x * c - dir.y * s, dir.x * s + dir.y * c)
        this.seg(name, end, end.add(back.uniformScale(arm)), t, 0.15)
      }
    }

    // You: a bar from the ground with a head whose top is your head height, in the tag's colour.
    const r = LENS.sideViewYouHead / 2
    const youX = X(sv.you.x)
    const youTop = Y(sv.you.y)
    this.seg("SV_YouBar", new vec2(youX, Y(0)), new vec2(youX, Math.max(Y(0), youTop - r)), LENS.sideViewYouBar, 0.3)
    this.dot("SV_YouHead", new vec2(youX, youTop - r), LENS.sideViewYouHead, 0.3)
    if (this.youMaterial) {
      this.youMaterial.mainPass.baseColor = youColor
    }
    // Two-year-old tick at your position.
    const ageY = Y(Math.min(ageHeight, (top - bottom) / ys))
    const tick = LENS.sideViewAgeTick / 2
    this.seg("SV_AgeTick", new vec2(youX - tick, ageY), new vec2(youX + tick, ageY), t, 0.25)
    if (sv.noAnswer) {
      return
    }
    // Their labels: each beside its mark on the side where the sight line falls away from it (a mark above the line:
    // where the line goes down; under it: where it goes up), or on the other side where there is no room (the bonnet
    // front, the plate's edge), and moved up or down as far as it takes to keep clear of the line along its length.
    const lh = LENS.sideViewLabelHeight
    const eye = at(sv.eye)
    const lineEnd = at(sv.lineEnd)
    const slope = (lineEnd.y - eye.y) / Math.max(1e-3, lineEnd.x - eye.x)
    const lineY = (x: number): number => eye.y + slope * (x - eye.x)
    const spot = (markY: number, y: number, start: number, w: number): {side: number; above: boolean; y: number} => {
      const above = markY >= lineY(youX)
      const room = (s: number): boolean => (s > 0 ? youX + start + w <= W / 2 : youX - start - w >= X(0) + t)
      let side = above === slope <= 0 ? 1 : -1
      if (!room(side) && room(-side)) {
        side = -side
      }
      const l1 = lineY(youX + side * start)
      const l2 = lineY(youX + side * (start + w))
      const clear = (lh + t) / 2
      return {
        side: side,
        above: above,
        y: above ? Math.max(y, Math.max(l1, l2) + clear) : Math.min(y, Math.min(l1, l2) - clear),
      }
    }
    // Both start past the tick.
    const inner = tick + LENS.sideViewLabelGap
    const you = spot(youTop, youTop - r, inner, LENS.sideViewYouTextWidth)
    const age = spot(ageY, ageY, inner, LENS.sideViewAgeTextWidth)
    // The two where they would meet: the outer one (further from the line) moves further out.
    if (you.side === age.side && you.above === age.above && Math.abs(you.y - age.y) < lh) {
      const out = you.above ? 1 : -1
      const ageOuter = (ageY - (youTop - r)) * out >= 0
      if (ageOuter) {
        age.y = you.y + out * lh
      } else {
        you.y = age.y + out * lh
      }
    }
    this.placeLabel("SV_YouLabel", youX, you.side, inner, you.y)
    this.placeLabel("SV_AgeLabel", youX, age.side, inner, age.y)
  }

  /** A label's box beside the bar at x: right (1) or left (-1) of it, its text starting `inner` away, centred on y. */
  private placeLabel(name: string, x: number, side: number, inner: number, y: number): void {
    const tx = this.text(name)
    if (tx) {
      tx.horizontalAlignment = side > 0 ? HorizontalAlignment.Left : HorizontalAlignment.Right
      this.place(name, new vec3(x + side * (inner + LENS.sideViewLabelWidth / 2), y, 0.4))
    }
  }

  private rmv(name: string): RenderMeshVisual | null {
    const o = this.parts[name]
    return o ? (o.getComponent("Component.RenderMeshVisual") as RenderMeshVisual) : null
  }

  private text(name: string): Text | null {
    const o = this.parts[name]
    return o ? (o.getComponent("Component.Text") as Text) : null
  }

  private setRect(name: string, pos: vec3, w: number, h: number, align: HorizontalAlignment): void {
    const tx = this.text(name)
    if (!tx) {
      return
    }
    tx.layoutRect = Rect.create(-w / 2, w / 2, -h / 2, h / 2)
    tx.horizontalAlignment = align
    this.place(name, pos)
  }

  private place(name: string, pos: vec3): void {
    const tr = this.parts[name].getTransform()
    tr.setLocalPosition(pos)
    tr.setLocalRotation(quat.quatIdentity())
    tr.setLocalScale(vec3.one())
  }

  private seg(name: string, a: vec2, b: vec2, thickness: number, z: number): void {
    const tr = this.parts[name].getTransform()
    const A = new vec3(a.x, a.y, z)
    const B = new vec3(b.x, b.y, z)
    const d = B.sub(A)
    const len = d.length
    tr.setLocalPosition(A.add(B).uniformScale(0.5))
    tr.setLocalRotation(len > 1e-4 ? quat.rotationFromTo(vec3.forward(), d.normalize()) : quat.quatIdentity())
    tr.setLocalScale(new vec3(thickness, thickness, Math.max(len, 0.01)))
  }

  private dot(name: string, p: vec2, diameter: number, z: number): void {
    const tr = this.parts[name].getTransform()
    tr.setLocalPosition(new vec3(p.x, p.y, z))
    tr.setLocalRotation(quat.quatIdentity())
    tr.setLocalScale(vec3.one().uniformScale(diameter))
  }

  private buildHiddenMesh(): void {
    const mb = new MeshBuilder([
      {name: "position", components: 3},
      {name: "normal", components: 3},
      {name: "texture0", components: 2},
    ])
    mb.topology = MeshTopology.Triangles
    mb.indexType = MeshIndexType.UInt16
    // prettier-ignore
    mb.appendVerticesInterleaved([
      0, 0, 0, 0, 0, 1, 0, 0,
      1, 0, 0, 0, 0, 1, 1, 0,
      1, 1, 0, 0, 0, 1, 1, 1,
      0, 1, 0, 0, 0, 1, 0, 1,
    ])
    // Both windings, so it shows from either side.
    mb.appendIndices([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2])
    mb.updateMesh()
    this.hiddenMesh = mb
    const rmv = this.rmv("SV_Hidden")
    if (rmv) {
      rmv.mesh = mb.getMesh()
    }
    const tr = this.parts["SV_Hidden"].getTransform()
    tr.setLocalPosition(vec3.zero())
    tr.setLocalRotation(quat.quatIdentity())
    tr.setLocalScale(vec3.one())
  }

  /** corners: edge foot, ground under the line end, line end, edge top (drawing coordinates). */
  private setHidden(c: vec2[]): void {
    if (!this.hiddenMesh || c.length !== 4) {
      return
    }
    const uv = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]
    for (let i = 0; i < 4; i++) {
      this.hiddenMesh.setVertexInterleaved(i, [c[i].x, c[i].y, 0.05, 0, 0, 1, uv[i][0], uv[i][1]])
    }
    this.hiddenMesh.updateMesh()
  }
}
