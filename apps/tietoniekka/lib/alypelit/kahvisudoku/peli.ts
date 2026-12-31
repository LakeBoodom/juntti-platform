// KAHVISUDOKU — pelin säännöt moottorin päällä: tehtävän tunniste, päivän siemen, ristiriidat ja vihje (puhdas moduuli, ei
// piirtoa eikä Reactia). Joka koolla ja tasolla on oma päivän tehtävä, joka johdetaan Suomen päivämäärästä: ei kantaa.
import { tiiviste } from "../jako";
import { SUDOKU_KOOT, SUDOKU_TASOT, type SudokuKoko, type SudokuTaso } from "./asetukset";
import { geo, logic, make, MOOTTORIN_VERSIO } from "./moottori";

export type { SudokuKoko, SudokuTaso } from "./asetukset";

type Yksikko = { k: "r" | "c" | "b"; i: number; cells: number[] };
type Geo = { N: number; br: number; bc: number; units: Yksikko[]; peers: number[][] };
export const geometria = (koko: SudokuKoko) => geo(koko) as Geo;

/** Annetut numerot (0 = tyhjä) ja ainoa ratkaisu, rivi kerrallaan. */
export type SudokuLauta = { annettu: number[]; ratkaisu: number[] };
const MOOTTORIN_TASO = { helppo: "helppo", keskitaso: "keski", vaikea: "vaikea" } as const;
export function teeSudoku(koko: SudokuKoko, taso: SudokuTaso, siemen: number): SudokuLauta {
  const p = make(koko, MOOTTORIN_TASO[taso], siemen) as { given: number[]; sol: number[] };
  return { annettu: p.given, ratkaisu: p.sol };
}
/** Iso vaikea arvotaan jopa kymmenen kertaa: hitaalla puhelimella yli 300 ms, joten se lasketaan taustasäikeessä. */
export const raskas = (koko: SudokuKoko, taso: SudokuTaso) => koko === 9 && taso === "vaikea";

/* ───────── Tehtävän tunniste: "1-9-vaikea-abc123" (moottorin versio, koko, taso, siemen) ───────── */
export type KahvisudokuTehtava = {
  peli: "kahvisudoku"; koko: SudokuKoko; taso: SudokuTaso; siemen: number;
  paiva: string | null; tunniste: string; versio: number; uusinta: boolean;
};
export const siemenAvaimesta = (s: string) => tiiviste(`kahvisudoku:${s}`) >>> 1;
export const paivanSiemen = (iso: string, koko: SudokuKoko, taso: SudokuTaso) => siemenAvaimesta(`paiva:${iso}:${koko}:${taso}`);
export const sudokuTunniste = (koko: SudokuKoko, taso: SudokuTaso, siemen: number) => `${MOOTTORIN_VERSIO}-${koko}-${taso}-${siemen.toString(36)}`;
export const sudokuTehtava = (koko: SudokuKoko, taso: SudokuTaso, siemen: number, paiva: string | null): KahvisudokuTehtava => ({
  peli: "kahvisudoku", koko, taso, siemen, paiva, tunniste: sudokuTunniste(koko, taso, siemen), versio: MOOTTORIN_VERSIO, uusinta: false,
});
export const paivanSudoku = (iso: string, koko: SudokuKoko = 6, taso: SudokuTaso = "helppo") => sudokuTehtava(koko, taso, paivanSiemen(iso, koko, taso), iso);

export const lueKoko = (s: string | null | undefined): SudokuKoko | null => SUDOKU_KOOT.find((x) => String(x.id) === s)?.id ?? null;
export const lueTaso = (s: string | null | undefined): SudokuTaso | null => SUDOKU_TASOT.find((x) => x.id === s)?.id ?? null;
/** Vanhan moottoriversion tai virheellinen tunniste → null. Tämän päivän tehtävän linkki on päivän tehtävä myös kaverille. */
export function sudokuTunnisteesta(t: string, iso: string): KahvisudokuTehtava | null {
  const m = t.match(/^(\d+)-([69])-(helppo|keskitaso|vaikea)-([0-9a-z]{1,7})$/);
  if (!m || Number(m[1]) !== MOOTTORIN_VERSIO) return null;
  const [koko, taso, siemen] = [Number(m[2]) as SudokuKoko, m[3] as SudokuTaso, parseInt(m[4], 36)];
  if (siemen > 0x7fffffff) return null;
  return sudokuTehtava(koko, taso, siemen, siemen === paivanSiemen(iso, koko, taso) ? iso : null);
}

/* ───────── Pelitila: ruutujen numerot (0 = tyhjä) ja merkinnät bitteinä ───────── */
export const ristiriidat = (koko: SudokuKoko, v: number[]) => { const { peers } = geometria(koko); return v.map((d, i) => d > 0 && peers[i].some((p) => v[p] === d)); };
export const ratkaistu = (koko: SudokuKoko, v: number[]) => v.every(Boolean) && !ristiriidat(koko, v).some(Boolean);
/** Numeron sijoitus: ruudun merkinnät tyhjenevät ja sama numero poistuu rivin, sarakkeen ja lohkon merkinnöistä. */
export function sijoita(koko: SudokuKoko, v: number[], n: number[], i: number, d: number): { v: number[]; n: number[] } {
  const [uv, un] = [v.slice(), n.slice()];
  uv[i] = d; un[i] = 0;
  for (const p of geometria(koko).peers[i]) un[p] &= ~(1 << (d - 1));
  return { v: uv, n: un };
}
export const merkinnat = (koko: SudokuKoko, bitit: number) => Array.from({ length: koko }, (_, k) => k + 1).filter((d) => (bitit >> (d - 1)) & 1);


const PERUSTELU: Record<Yksikko["k"], (n: number, d: number) => string> = {
  r: (n, d) => `Rivillä ${n} numero ${d} mahtuu vain tähän.`,
  c: (n, d) => `Sarakkeessa ${n} numero ${d} mahtuu vain tähän.`,
  b: (_, d) => `Tässä lohkossa numero ${d} mahtuu vain tähän.`,
};
/** Seuraava päättelyaskel perusteluineen; d = null, kun laudalla on väärä numero (vihje vain osoittaa sen). */
export function vihje(koko: SudokuKoko, p: SudokuLauta, v: number[]): { ruutu: number; d: number | null; teksti: string } | null {
  const vaara = v.findIndex((d, i) => d > 0 && d !== p.ratkaisu[i]);
  if (vaara >= 0) return { ruutu: vaara, d: null, teksti: "Tämä numero on väärin." };
  const h = logic(geo(koko), v, true, true) as { t: "naked" | "hidden"; cell: number; d: number; u: Yksikko; why: { t: "lock"; d: number } | { t: "pair" } | null; bad?: true };
  if (!h || h.bad || h.cell == null) return null;
  const syy = h.t === "naked" ? `Tähän ruutuun sopii enää ${h.d}.` : PERUSTELU[h.u.k](h.u.i + 1, h.d);
  const lisa = !h.why ? "" : h.why.t === "lock" ? ` Numero ${h.why.d} on naapurilohkossa lukittu samalle linjalle.` : " Kaksi ruutua varaa samat kaksi numeroa.";
  return { ruutu: h.cell, d: h.d, teksti: syy + lisa };
}

/** Ruudunlukijan nimi ruudulle. */
export function ruudunNimi(koko: SudokuKoko, p: SudokuLauta, v: number[], n: number[], i: number, ristiriita: boolean): string {
  const m = merkinnat(koko, n[i]);
  const mika = v[i] ? `${p.annettu[i] ? "annettu" : "oma"} ${v[i]}${ristiriita ? ", ristiriita" : ""}` : m.length ? `merkinnät ${m.join(" ")}` : "tyhjä";
  return `Rivi ${Math.floor(i / koko) + 1}, sarake ${(i % koko) + 1}: ${mika}`;
}
export const sudokuAika = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
