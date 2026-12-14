// Sääniekka – asemien nimilappujen sijoittelu kartalle (CD-paketti 13.12.2026, design/nimilaput.js).
// Puhdas funktio, ei DOMia. Koordinaatit ovat demon karttakehyksen yksiköitä (viewBox 0 0 420 410),
// eli samat X/Y, jotka demo/game.js:n layout() laskee asemille.
//
// Säännöt:
//  1. Lappu ensin aseman viereen (oikea, vasen, ylä, ala tai kulma), tarvittaessa kauemmas
//     tai kartan sivureunan palstaan johtoviivan päähän.
//  2. Lappu pysyy kartan sisällä, ei osu toiseen lappuun (väli ≥ GAP) eikä peitä toisen aseman pistettä.
//  3. Johtoviiva (pisteestä lapun lähimpään reunaan) ei leikkaa muita lappuja.
//  4. Valitaan yhdistelmä, jonka johtoviivojen yhteispituus on pienin.
//  5. Sama sijoittelu ennen ja jälkeen vastauksen: lapun koko varataan vastatun tilan mukaan (2 riviä).
// Lapun koko annetaan kehysyksiköinä ja skaalautuu kartan mukana (CSS: left/top/width/height prosentteina),
// joten sama ratkaisu kelpaa puhelimelle, iPadille ja desktopille.

export const FRAME = { w: 420, h: 410 };
export const DEFAULTS = { chipW: 124, chipH: 63, gap: 6, dotClear: 10, margin: 4, maxPerPoint: 40 }

export type Piste = { X: number; Y: number };
type Asetukset = typeof DEFAULTS;
type Laatikko = [number, number, number, number];
type Ehdokas = { c: { cx: number; cy: number }; r: Laatikko };
export type Lappu = { cx: number; cy: number; ax: number; ay: number; left: number; top: number; width: number; height: number };

function candidates(X: number, Y: number, o: Asetukset) {
  const W = o.chipW, H = o.chipH, g = 12, out: Array<{ cx: number; cy: number }> = []
  const near = [
    [X + g + W / 2, Y], [X - g - W / 2, Y], [X, Y - g - H / 2], [X, Y + g + H / 2],
    [X + W / 2 - 10, Y - g - H / 2], [X - W / 2 + 10, Y - g - H / 2],
    [X + W / 2 - 10, Y + g + H / 2], [X - W / 2 + 10, Y + g + H / 2],
    [X + 40 + W / 2, Y], [X - 40 - W / 2, Y], [X, Y - 40 - H / 2], [X, Y + 40 + H / 2],
  ]
  for (const [cx, cy] of near) out.push({ cx, cy })
  // Sivupalstat (demon nykyinen ratkaisu) varavaihtoehtoina.
  for (const sx of [o.margin + W / 2 + 3, FRAME.w - o.margin - W / 2 - 3])
    for (let yy = 36; yy < 376; yy += 10) out.push({ cx: sx, cy: yy })
  return out
}
const rectOf = (c: Ehdokas["c"], o: Asetukset): Laatikko => [c.cx - o.chipW / 2, c.cy - o.chipH / 2, c.cx + o.chipW / 2, c.cy + o.chipH / 2]
const overlaps = (a: Laatikko, b: Laatikko, p: number) => !(a[2] + p <= b[0] || b[2] + p <= a[0] || a[3] + p <= b[1] || b[3] + p <= a[1])
const inside = (r: Laatikko, m: number) => r[0] >= m && r[1] >= m && r[2] <= FRAME.w - m && r[3] <= FRAME.h - m
const covers = (r: Laatikko, x: number, y: number, p: number) => r[0] - p < x && x < r[2] + p && r[1] - p < y && y < r[3] + p
const anchor = (r: Laatikko, x: number, y: number): [number, number] => [Math.min(Math.max(x, r[0]), r[2]), Math.min(Math.max(y, r[1]), r[3])]
function segmentHits(p1: [number, number], p2: [number, number], r: Laatikko) {
  for (let i = 1; i < 20; i++) {
    const t = i / 20, x = p1[0] + (p2[0] - p1[0]) * t, y = p1[1] + (p2[1] - p1[1]) * t
    if (r[0] < x && x < r[2] && r[1] < y && y < r[3]) return true
  }
  return false
}

/** Lappujen paikat prosentteina kartasta; ax,ay = johtoviivan pää lapun reunalla. null, jos ratkaisua ei löydy
 *  (kutsuja pienentää lappua ja yrittää uudelleen, ks. sijoitaLaput). */
export function placeLabels(pts: Piste[], options: Partial<Asetukset> = {}): Lappu[] | null {
  const o = { ...DEFAULTS, ...options }
  const cands = pts.map((p, i) => candidates(p.X, p.Y, o)
    .map(c => ({ c, r: rectOf(c, o) }))
    .filter(({ r }) => inside(r, o.margin) && !pts.some((q, j) => j !== i && covers(r, q.X, q.Y, o.dotClear)))
    .sort((a, b) => Math.hypot(a.c.cx - p.X, a.c.cy - p.Y) - Math.hypot(b.c.cx - p.X, b.c.cy - p.Y))
    .slice(0, o.maxPerPoint))
  let best = null as { cost: number; list: Ehdokas[] } | null
  const chosen: Ehdokas[] = []
  function rec(i: number, cost: number) {
    if (best && cost >= best.cost) return
    if (i === pts.length) { best = { cost, list: chosen.slice() }; return }
    const p = pts[i]
    for (const cr of cands[i]) {
      if (chosen.some(o2 => overlaps(cr.r, o2.r, o.gap))) continue
      const a = anchor(cr.r, p.X, p.Y)
      if (chosen.some(o2 => segmentHits([p.X, p.Y], a, o2.r))) continue
      if (chosen.some((o2, j) => segmentHits([pts[j].X, pts[j].Y], anchor(o2.r, pts[j].X, pts[j].Y), cr.r))) continue
      chosen.push(cr); rec(i + 1, cost + Math.hypot(a[0] - p.X, a[1] - p.Y)); chosen.pop()
    }
  }
  rec(0, 0)
  if (!best) return null
  return best.list.map(({ c, r }, i) => {
    const [ax, ay] = anchor(r, pts[i].X, pts[i].Y)
    return { cx: c.cx, cy: c.cy, ax, ay,
      left: r[0] / FRAME.w * 100, top: r[1] / FRAME.h * 100,
      width: o.chipW / FRAME.w * 100, height: o.chipH / FRAME.h * 100 }
  })
}


/** Lapun koko pikseleinä kartan leveyden mukaan; pienennetään 10 % kerrallaan, kunnes sijoittelu onnistuu. */
export function sijoitaLaput(pts: Piste[], leveysPx: number, w: number, h: number): Lappu[] {
  const k = leveysPx / FRAME.w;
  for (let s = 1; s > 0.4; s *= 0.9) {
    const l = placeLabels(pts, { chipW: (w * s) / k, chipH: (h * s) / k });
    if (l) return l;
  }
  return pts.map((p) => ({ cx: p.X, cy: p.Y, ax: p.X, ay: p.Y, left: (p.X / FRAME.w) * 100 - 10, top: (p.Y / FRAME.h) * 100 - 5, width: 20, height: 10 }));
}
