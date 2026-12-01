/**
 * SideViewDiagram — the small live side view on the bonnet front.
 *
 * Owns: drawing one SightLine.sideView() on the authored parts under the
 * SideView object (a child of StateTag, so it shows exactly when the tag shows
 * and grows with it): ground line, a plain vehicle (filled, with the outline of its nose,
 * bonnet, windscreen and roof, and its front wheel) behind the edge post and dot, the driver's head with
 * the driver's two eyes at the eye point's height, the plate behind it all, the sight line, the hidden region
 * under it, the wearer as a small standing figure in the tag's colour, the two-year-old tick at your
 * position, and a mark when the line runs on past the drawing. Under it, the child's answer.
 * Holds no vehicle number: every point comes from the same evaluation that sets the
 * tag, the vehicle's proportions from the caller (dressing: no part of the sight line).
 * Units: tag-local cm, x right (away from the vehicle), y up, centred on SideView.
 */
import {AGE_TEXT} from "./BonnetLabelsUI"
import {LENS} from "./LensDefaults"
import {findDescendant, makePlate, roundedRect} from "./SceneUtil"
import {P2, SightEvaluation, sideView} from "./SightLine"

/** The vehicle's proportions for the outline (cm; x measured back from the bonnet edge): look only. */
export interface SideShape {
  /** The roof's height. */
  roof: number
  /** Where the windscreen starts on the bonnet, and how far back it leans by the roof. */
  screenBase: number
  screenRun: number
  /** The front wheel's middle and radius. */
  wheelX: number
  wheelRadius: number
}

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
  "SV_MoreNote",
  "SV_AgeLabel",
  "SV_Body",
  "SV_OutNose",
  "SV_OutScreen",
  "SV_OutRoof",
  "SV_Wheel",
  "SV_EyeL",
  "SV_EyeR",
  "SV_PupilL",
  "SV_PupilR",
]

export class SideViewDiagram {
  private parts: {[name: string]: SceneObject} = {}
  private ok = true
  private hiddenMesh: MeshBuilder | null = null
  private bodyMesh: MeshBuilder | null = null
  private youMaterial: Material | null = null
  private youLabel: Text | null = null
  /** Under the drawing: the child's answer, and its range (and, with a point set by you, the sources). */
  private moreLabel: Text | null = null
  private moreNote: Text | null = null
  private plate: RenderMeshVisual | null = null
  /** The drawing's lower edge now (its top stays; it is only as tall as the vehicle needs). */
  private floor = -LENS.sideViewHeight / 2
  /** The plate, by its lower edge (now: plateBottom). */
  private plateMeshes: {[bottom: string]: RenderMesh} = {}
  private plateBottom = Infinity
  /** What the lines under the drawing and the body's mesh were last set to: they are set again only when that changes. */
  private notesKey = ""
  private bodyKey = ""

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
    this.hiddenMesh = this.quads("SV_Hidden", 1)
    this.bodyMesh = this.quads("SV_Body", 2)
    this.paint(["SV_Body"], LENS.sideViewBodyColor)
    this.paint(["SV_BonnetTop", "SV_OutNose", "SV_OutScreen", "SV_OutRoof"], LENS.sideViewOutlineColor)
    this.paint(["SV_Wheel"], LENS.sideViewWheelColor)
    // The driver's head and eyes, as they are drawn at the eye point.
    const eyeDot = this.rmv("SV_EyeDot")
    if (eyeDot) {
      const c = eyeDot.mainMaterial.mainPass.baseColor as vec4
      const k = LENS.driverTint
      this.paint(["SV_EyeDot"], [c.x * k, c.y * k, c.z * k, c.w])
    }
    this.paint(["SV_EyeL", "SV_EyeR"], LENS.driverEyeColor)
    this.paint(["SV_PupilL", "SV_PupilR"], LENS.driverPupilColor)
    // One colour for the figure's body and head, changed with the tag (a copy, so nothing else changes colour).
    const bar = this.rmv("SV_YouBar")
    const head = this.rmv("SV_YouHead")
    if (bar && head) {
      bar.mesh = this.figure()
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
    // The same plate as the tag's, behind the drawing, its caption and the lines under it.
    this.plate = this.rmv("SV_Plate")
    if (this.plate) {
      makePlate(this.plate)
      this.place("SV_Plate", new vec3(0, 0, -0.3))
    }
    const caption = this.text("SV_Caption")
    if (caption) {
      caption.text = `side view · heights ×${LENS.sideViewHeightScale}`
      this.setRect("SV_Caption", new vec3(W / 4, H / 2 - band / 2, 0.4), W / 2, band, HorizontalAlignment.Right)
      caption.textFill.color = new vec4(1, 1, 1, 1)
    }
    this.moreLabel = this.text("SV_MoreLabel")
    this.moreNote = this.text("SV_MoreNote")
    for (const tx of [this.moreLabel, this.moreNote]) {
      if (tx) {
        tx.textFill.color = new vec4(1, 1, 1, 1)
      }
    }
    this.setNotes("", "")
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
   * or hidden); headline is the child's answer, written large under the drawing,
   * and note the lines under it ("" = none); shape is the vehicle's, for its outline.
   * With no answer (past an end) only the vehicle, its driver and the ground show.
   */
  draw(
    e: SightEvaluation,
    groundY: number,
    ageHeight: number,
    youColor: vec4,
    headline: string = "",
    note: string = "",
    shape: SideShape | null = null,
  ): void {
    if (!this.ok) {
      return
    }
    const W = LENS.sideViewWidth
    const left = -W / 2 + LENS.sideViewPad
    const right = W / 2 - LENS.sideViewPad
    const top = LENS.sideViewHeight / 2
    const band = LENS.sideViewCaptionBand
    const most = LENS.sideViewHeight - LENS.sideViewPad
    const D = Math.max(1, e.eyeDistance)
    const HS = LENS.sideViewHeightScale
    const r = LENS.sideViewHead / 2
    // In front of the edge everything stays under the caption (at the right); behind it the roof has the full height.
    const eyeHeight = Math.max(1, e.lineStart.y - groundY)
    const xs = Math.min(
      (right - left) / (D + LENS.sideViewBehind + LENS.sideViewAhead),
      (most - LENS.sideViewOutline) / (HS * Math.max(1, shape ? shape.roof : 1)),
      (most - r) / (HS * eyeHeight),
    )
    const ys = xs * HS
    const tallest = Math.max(
      (shape ? shape.roof : 0) * ys + LENS.sideViewOutline,
      LENS.sideViewShowsUpTo * ys + band,
      eyeHeight * ys + r,
    )
    const bottom = top - Math.min(most, tallest)
    this.floor = bottom - LENS.sideViewPad
    const yMax = (top - band - bottom) / ys
    const sv = sideView(e, groundY, LENS.sideViewAhead, yMax)
    const xMin = sv.xMin - LENS.sideViewBehind
    const X = (x: number): number => left + (x - xMin) * xs
    const Y = (y: number): number => bottom + y * ys
    const at = (p: P2): vec2 => new vec2(X(p.x), Y(p.y))
    const t = LENS.sideViewLine

    this.seg("SV_Ground", new vec2(X(xMin), Y(0)), new vec2(X(sv.xMax), Y(0)), t, 0.1)
    this.drawVehicle(sv.edge, xMin, shape, X, Y)
    // The bonnet edge: its post up to the edge, and the edge itself.
    this.seg("SV_Face", at({x: 0, y: 0}), at(sv.edge), t, 0.12)
    this.dot("SV_EdgeDot", at(sv.edge), LENS.sideViewDot, 0.2)
    this.drawDriver(at(sv.eye))
    // Past an end of the edge the Lens has no answer: no sight line, no "you", no age tick at your spot.
    for (const n of ["SV_Line", "SV_YouBar", "SV_YouHead", "SV_YouLabel", "SV_AgeTick", "SV_AgeLabel"]) {
      if (this.parts[n].enabled === sv.noAnswer) {
        this.parts[n].enabled = !sv.noAnswer
      }
    }
    this.seg("SV_Line", at(sv.eye), at(sv.lineEnd), t, 0.15)
    this.setHidden(sv.hiddenRegion.map((p) => at(p)))

    // The line runs on past the drawing: an arrowhead at its end. Under the drawing: the child's answer.
    this.parts["SV_More1"].enabled = sv.continues
    this.parts["SV_More2"].enabled = sv.continues
    this.setNotes(sv.noAnswer ? "" : headline, sv.noAnswer ? "" : note)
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

    // You: a standing figure, the top of its head at your head height, in the tag's colour.
    const youX = X(sv.you.x)
    const youTop = Y(sv.you.y)
    const tall = Math.max(0.1, youTop - Y(0))
    const headSize = Math.min(Math.max(LENS.sideViewYouHead, LENS.sideViewYouHeadShare * tall), LENS.figureHeadMax * tall)
    const body = Math.max(0.01, tall - headSize)
    this.place("SV_YouBar", new vec3(youX, Y(0), 0.3))
    this.parts["SV_YouBar"].getTransform().setLocalScale(new vec3(LENS.sideViewYouWidth, body, 1))
    this.disc("SV_YouHead", new vec2(youX, youTop - headSize / 2), headSize, headSize, 0.3)
    if (this.youMaterial) {
      this.youMaterial.mainPass.baseColor = youColor
    }
    // Two-year-old tick at your position.
    const ageY = Y(Math.min(ageHeight, yMax))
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
    const youMid = youTop - headSize / 2
    const you = spot(youTop, youMid, inner, LENS.sideViewYouTextWidth)
    const age = spot(ageY, ageY, inner, LENS.sideViewAgeTextWidth)
    // The two where they would meet: the outer one (further from the line) moves further out.
    if (you.side === age.side && you.above === age.above && Math.abs(you.y - age.y) < lh) {
      const out = you.above ? 1 : -1
      const ageOuter = (ageY - youMid) * out >= 0
      if (ageOuter) {
        age.y = you.y + out * lh
      } else {
        you.y = age.y + out * lh
      }
    }
    this.placeLabel("SV_YouLabel", youX, you.side, inner, you.y)
    this.placeLabel("SV_AgeLabel", youX, age.side, inner, age.y)
  }

  /** How tall it is from its top down, the lines under the drawing and the plate's margin included (tag-local cm). */
  height(): number {
    return LENS.sideViewHeight / 2 - this.plateBottom
  }

  /** The lines under the drawing (the bonnet front is clear there), and the plate behind it all as tall as they need. */
  private setNotes(headline: string, note: string): void {
    const key = `${headline}|${note}|${this.floor.toFixed(2)}`
    if (key === this.notesKey) {
      return
    }
    this.notesKey = key
    const W = LENS.sideViewWidth
    const lines = (s: string): number => (s === "" ? 0 : s.split("\n").length)
    const one = lines(headline) === 1
    let y = this.floor - LENS.sideViewNoteGap
    for (const [name, tx, text, line] of [
      ["SV_MoreLabel", this.moreLabel, headline, one ? LENS.sideViewHeadlineOneLine : LENS.sideViewHeadlineLine],
      ["SV_MoreNote", this.moreNote, note, one ? LENS.sideViewNoteOneLine : LENS.sideViewNoteLine],
    ] as [string, Text | null, string, number][]) {
      const n = lines(text)
      const o = this.parts[name]
      if (o.enabled !== n > 0) {
        o.enabled = n > 0
      }
      if (!tx || n === 0) {
        continue
      }
      if (tx.text !== text) {
        tx.text = text
      }
      const h = n * line
      this.setRect(name, new vec3(0, y - h / 2, 0.4), W, h, HorizontalAlignment.Left)
      y -= h
    }
    const m = LENS.tagPlateMargin
    const plateKey = ((lines(headline) + lines(note) > 0 ? y : this.floor) - m).toFixed(1)
    const bottom = parseFloat(plateKey)
    if (bottom !== this.plateBottom && this.plate) {
      this.plateBottom = bottom
      if (!this.plateMeshes[plateKey]) {
        this.plateMeshes[plateKey] = roundedRect(W / 2 + m, bottom, LENS.sideViewHeight / 2 + m, LENS.labelBackgroundMargin)
      }
      this.plate.mesh = this.plateMeshes[plateKey]
    }
  }

  /** A label's box beside the bar at x: right (1) or left (-1) of it, its text starting `inner` away, centred on y. */
  private placeLabel(name: string, x: number, side: number, inner: number, y: number): void {
    const tx = this.text(name)
    if (tx) {
      tx.horizontalAlignment = side > 0 ? HorizontalAlignment.Left : HorizontalAlignment.Right
      this.place(name, new vec3(x + side * (inner + LENS.sideViewLabelWidth / 2), y, 0.4))
    }
  }

  /** The vehicle, behind the edge post: filled, with its outline (nose, bonnet top, windscreen, roof) and its front wheel. */
  private drawVehicle(
    edge: P2,
    xMin: number,
    shape: SideShape | null,
    X: (x: number) => number,
    Y: (y: number) => number,
  ): void {
    const cab = shape !== null && shape.roof > edge.y
    for (const n of ["SV_Body", "SV_OutNose", "SV_BonnetTop", "SV_Wheel"]) {
      this.parts[n].enabled = shape !== null
    }
    for (const n of ["SV_OutScreen", "SV_OutRoof"]) {
      this.parts[n].enabled = cab
    }
    if (!shape) {
      return
    }
    const k = LENS.sideViewOutline
    const p = (x: number, y: number): vec2 => new vec2(X(x), Y(y))
    const base = cab ? Math.max(xMin, -shape.screenBase) : xMin
    const roofX = Math.max(xMin, base - shape.screenRun)
    this.seg("SV_OutNose", p(0, 0), p(0, edge.y), LENS.sideViewNose, 0.06, 0.1)
    this.seg("SV_BonnetTop", p(0, edge.y), p(base, edge.y), k, 0.08)
    if (cab) {
      this.seg("SV_OutScreen", p(base, edge.y), p(roofX, shape.roof), k, 0.08)
      this.seg("SV_OutRoof", p(roofX, shape.roof), p(xMin, shape.roof), k, 0.08)
    }
    const wheel = 2 * LENS.sideViewWheelScale * (X(shape.wheelRadius) - X(0))
    this.disc("SV_Wheel", new vec2(X(-shape.wheelX), Y(0) + wheel / 2), wheel, wheel, 0.09)
    const low = [p(xMin, 0), p(0, 0), p(0, edge.y), p(xMin, edge.y)]
    const high = cab ? [p(xMin, edge.y), p(base, edge.y), p(roofX, shape.roof), p(xMin, shape.roof)] : [low[3], low[3], low[3], low[3]]
    const key = low.concat(high).map((c) => `${c.x.toFixed(3)} ${c.y.toFixed(3)}`).join(" ")
    if (key !== this.bodyKey) {
      this.bodyKey = key
      this.setQuads(this.bodyMesh, [low, high], 0.02)
    }
  }

  /** The driver's head, its front on the eye point, and the same two eyes as the driver's, their middles at its height. */
  private drawDriver(eye: vec2): void {
    const d = LENS.sideViewHead
    const c = new vec2(eye.x - d / 2, eye.y)
    this.disc("SV_EyeDot", c, d, d, 0.2)
    const [w, h] = LENS.sideViewEye
    for (const [i, side] of [[0, "L"], [1, "R"]] as [number, string][]) {
      // The far eye is turned away a little: narrower.
      const x = c.x + LENS.sideViewEyeAt[i]
      const width = i === 0 ? w : w * 0.8
      this.disc("SV_Eye" + side, new vec2(x, c.y), width, h, 0.3)
      this.disc("SV_Pupil" + side, new vec2(x + LENS.sideViewPupilAhead, c.y), LENS.sideViewPupil, LENS.sideViewPupil, 0.36)
    }
  }

  /** These parts take one copy of their own material in this colour. */
  private paint(names: string[], color: number[]): void {
    let shared: Material | null = null
    for (const n of names) {
      const rmv = this.rmv(n)
      if (!rmv) {
        continue
      }
      if (!shared) {
        shared = rmv.mainMaterial.clone()
        shared.mainPass.baseColor = new vec4(color[0], color[1], color[2], color[3])
      }
      rmv.mainMaterial = shared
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

  /** A line from a to b, `thickness` wide and (if it differs) `deep` out of the drawing. */
  private seg(name: string, a: vec2, b: vec2, thickness: number, z: number, deep: number = thickness): void {
    const tr = this.parts[name].getTransform()
    const A = new vec3(a.x, a.y, z)
    const B = new vec3(b.x, b.y, z)
    const d = B.sub(A)
    const len = d.length
    tr.setLocalPosition(A.add(B).uniformScale(0.5))
    tr.setLocalRotation(len > 1e-4 ? quat.rotationFromTo(vec3.forward(), d.normalize()) : quat.quatIdentity())
    if (deep !== thickness && len > 1e-4) {
      // The unit box's y across the line in the drawing, its x out of it.
      const n = d.normalize()
      tr.setLocalRotation(quat.lookAt(n, new vec3(-n.y, n.x, 0)))
      tr.setLocalScale(new vec3(deep, thickness, len))
      return
    }
    tr.setLocalScale(new vec3(thickness, thickness, Math.max(len, 0.01)))
  }

  /** A flat disc (a sphere squashed): its middle, width and height. */
  private disc(name: string, p: vec2, width: number, height: number, z: number): void {
    const tr = this.parts[name].getTransform()
    tr.setLocalPosition(new vec3(p.x, p.y, z))
    tr.setLocalRotation(quat.quatIdentity())
    tr.setLocalScale(new vec3(width, height, 0.06))
  }

  private dot(name: string, p: vec2, diameter: number, z: number): void {
    const tr = this.parts[name].getTransform()
    tr.setLocalPosition(new vec3(p.x, p.y, z))
    tr.setLocalRotation(quat.quatIdentity())
    tr.setLocalScale(vec3.one().uniformScale(diameter))
  }

  /** A mesh of `n` four-cornered pieces on this part, its corners set every draw (setQuads). */
  private quads(name: string, n: number): MeshBuilder {
    const mb = this.newMesh()
    for (let i = 0; i < n; i++) {
      // prettier-ignore
      mb.appendVerticesInterleaved([
        0, 0, 0, 0, 0, 1, 0, 0,
        1, 0, 0, 0, 0, 1, 1, 0,
        1, 1, 0, 0, 0, 1, 1, 1,
        0, 1, 0, 0, 0, 1, 0, 1,
      ])
      // Both windings, so it shows from either side.
      mb.appendIndices([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2].map((k) => k + 4 * i))
    }
    mb.updateMesh()
    const rmv = this.rmv(name)
    if (rmv) {
      rmv.mesh = mb.getMesh()
    }
    this.place(name, vec3.zero())
    return mb
  }

  private newMesh(): MeshBuilder {
    const mb = new MeshBuilder([
      {name: "position", components: 3},
      {name: "normal", components: 3},
      {name: "texture0", components: 2},
    ])
    mb.topology = MeshTopology.Triangles
    mb.indexType = MeshIndexType.UInt16
    return mb
  }

  /** Each piece's four corners in order (drawing coordinates). */
  private setQuads(mb: MeshBuilder | null, pieces: vec2[][], z: number): void {
    if (!mb) {
      return
    }
    const uv = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]
    pieces.forEach((c, k) => {
      for (let i = 0; i < 4; i++) {
        mb.setVertexInterleaved(4 * k + i, [c[i].x, c[i].y, z, 0, 0, 1, uv[i][0], uv[i][1]])
      }
    })
    mb.updateMesh()
  }

  /** The standing figure's body, flat: 1 tall (feet at 0, its neck's top at 1), about 1 wide: legs, torso, arms, neck. */
  private figure(): RenderMesh {
    const half: number[][][] = [
      [[0.02, 0], [0.21, 0], [0.25, 0.5], [0.02, 0.5]],
      [[0, 0.47], [0.27, 0.47], [0.35, 0.9], [0.27, 0.975], [0, 0.985]],
      [[0.39, 0.42], [0.5, 0.44], [0.42, 0.92], [0.28, 0.965]],
      [[0, 0.96], [0.13, 0.96], [0.13, 1.05], [0, 1.05]],
    ]
    const mb = this.newMesh()
    let first = 0
    for (const side of [1, -1]) {
      for (const poly of half) {
        for (const [x, y] of poly) {
          mb.appendVerticesInterleaved([side * x, y, 0, 0, 0, 1, 0, 0])
        }
        for (let i = 1; i < poly.length - 1; i++) {
          mb.appendIndices([first, first + i, first + i + 1, first, first + i + 1, first + i])
        }
        first += poly.length
      }
    }
    mb.updateMesh()
    return mb.getMesh()
  }

  /** corners: edge foot, ground under the line end, line end, edge top (drawing coordinates). */
  private setHidden(c: vec2[]): void {
    if (c.length === 4) {
      this.setQuads(this.hiddenMesh, [c], 0.05)
    }
  }
}
