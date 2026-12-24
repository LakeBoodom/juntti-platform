// SÄÄNIEKAN BANNERIN KARTTA (Heikki 23.12.2026): rajaus ja nimilaput. Puhdas funktio, joka saa vain näytettävät asemat,
// joten vastauksen sijainti ei voi vaikuttaa rajaukseen. Vastauksen kyltti on kehyksen vasemmassa alakulmassa (KYLTTI).
import type { BanneriPaikka } from "./saa";

export type Kehys = { w: number; h: number; enintaan: number; minZoom: number; /** Suurin zoom, oletus 1,7. */ maxZoom?: number; /** Vastauksen kyltin ala, jos muu kuin KYLTTI. */ kyltti?: { w: number; h: number } };
/** Kapea ja leveä muoto käyttävät samaa kehystä, tiivis ja mainos (300 × 250) omiaan. */
export const KEHYKSET = { iso: { w: 350, h: 290, enintaan: 3, minZoom: 0.7 }, tiivis: { w: 430, h: 172, enintaan: 2, minZoom: 0.9 }, mainos: { w: 298, h: 118, enintaan: 2, minZoom: 0.3, maxZoom: 0.6, kyltti: { w: 134, h: 66 } },
  /* Kokoelmasivun iso kortti 16:9: lukema on kortin kysymyksessä, ei kyltissä. */
  kortti: { w: 330, h: 186, enintaan: 3, minZoom: 0.3, maxZoom: 0.8, kyltti: { w: 0, h: 0 } } } satisfies Record<string, Kehys>;
/** Vastauksen kyltille varattu ala kehyksen vasemmassa alakulmassa. */
export const KYLTTI = { w: 176, h: 96 };
export const LAPPU_H = 42;
const REUNA = 6, RAKO = 6;
export type Lappu = BanneriPaikka & { X: number; Y: number; lx: number; ly: number; lw: number };
export type Kartta = { z: number; tx: number; ty: number; laput: Lappu[] };

const leveys = (p: BanneriPaikka) => Math.round(Math.max(p.nimi.length, p.lukema.length) * 8.4 + 16);
function yhdistelmat<T>(a: T[], n: number): T[][] {
  return n === 0 ? [[]] : a.flatMap((x, i) => yhdistelmat(a.slice(i + 1), n - 1).map((r) => [x, ...r]));
}
type Laatikko = [number, number, number, number];
const paallekkain = (a: Laatikko, b: Laatikko, r: number) => a[0] < b[2] + r && b[0] < a[2] + r && a[1] < b[3] + r && b[1] < a[3] + r;

/** Suurin zoom, jolla laput mahtuvat kehykseen, erilleen toisistaan ja vastauksen kyltistä; siirto lähinnä keskikohtaa. */
function sovita(ps: BanneriPaikka[], k: Kehys): Kartta | null {
  const cx = (Math.min(...ps.map((p) => p.x)) + Math.max(...ps.map((p) => p.x))) / 2;
  const cy = (Math.min(...ps.map((p) => p.y)) + Math.max(...ps.map((p) => p.y))) / 2;
  const siirrot: Array<[number, number]> = [];
  for (let x = 40; x <= k.w - 40; x += 10) for (let y = 10; y <= k.h - 30; y += 8) siirrot.push([x, y]);
  const e = ([x, y]: [number, number]) => Math.hypot(x - k.w * 0.58, y - k.h * 0.42);
  siirrot.sort((a, b) => e(a) - e(b));
  const ala = k.kyltti ?? KYLTTI;
  const kyltti: Laatikko = [0, k.h - ala.h, ala.w, k.h];
  for (let z = k.maxZoom ?? 1.7; z >= k.minZoom - 1e-9; z -= 0.1) {
    for (const [sx, sy] of siirrot) {
      const tx = sx - z * cx, ty = sy - z * cy, laatikot: Laatikko[] = [];
      const laput: Lappu[] = [];
      for (const p of ps) {
        const X = z * p.x + tx, Y = z * p.y + ty, lw = leveys(p);
        const l: Laatikko = [X - lw / 2, Y - 6, X + lw / 2, Y + 8 + LAPPU_H];
        if (l[0] < REUNA || l[1] < REUNA || l[2] > k.w - REUNA || l[3] > k.h - REUNA || paallekkain(l, kyltti, RAKO) || laatikot.some((o) => paallekkain(l, o, RAKO))) break;
        laatikot.push(l);
        laput.push({ ...p, X, Y, lx: l[0], ly: Y + 8, lw });
      }
      if (laput.length === ps.length) return { z, tx, ty, laput };
    }
  }
  return null;
}

/** Näytettävät asemat: mahdollisimman kaukana toisistaan olevat, joiden laput mahtuvat. Sama aineisto → sama kartta. */
export function banneriKartta(paikat: BanneriPaikka[], k: Kehys): Kartta | null {
  for (let n = Math.min(k.enintaan, paikat.length); n > 0; n--) {
    const vali = (r: BanneriPaikka[]) => (n === 1 ? 0 : Math.min(...yhdistelmat(r, 2).map(([a, b]) => Math.hypot(a.x - b.x, a.y - b.y))));
    for (const r of yhdistelmat(paikat, n).sort((a, b) => vali(b) - vali(a))) {
      const s = sovita(r, k);
      if (s) return s;
    }
  }
  return null;
}
