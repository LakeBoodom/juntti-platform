"use client";
// KAHVISUDOKUN SELAINMUISTI: viimeksi pelattu koko ja taso sekä tämän päivän tehtävät ja viimeisin arvottu tehtävä. Kesken
// jäänyt peli jatkuu, ja ratkaistu näyttää tuloksensa. Muiden päivien pelit siivotaan. Ei palvelinta.
import { helsinginPaiva } from "@/lib/aika";
import type { AlyYritys } from "../mittaus";
import { lueKoko, lueTaso, type KahvisudokuTehtava, type SudokuKoko, type SudokuTaso } from "./peli";

const AVAIN = "tn-kahvisudoku";
export const KAHVISUDOKU_TAPAHTUMA = "tn-kahvisudoku";
export type SudokuTallenne = { paiva: string | null; koko: SudokuKoko; taso: SudokuTaso; v: number[]; n: number[]; sek: number; vihjeet: number; valmis: boolean; yritys: AlyYritys | null };
type Muisti = { koko?: SudokuKoko; taso?: SudokuTaso; pelit: Record<string, SudokuTallenne> };

function lue(): Muisti {
  try {
    const m = JSON.parse(localStorage.getItem(AVAIN) ?? "null") as Muisti | null;
    return m && typeof m.pelit === "object" && m.pelit ? m : { pelit: {} };
  } catch {
    return { pelit: {} };
  }
}
function kirjoita(m: Muisti) {
  try {
    localStorage.setItem(AVAIN, JSON.stringify(m));
    window.dispatchEvent(new Event(KAHVISUDOKU_TAPAHTUMA));
  } catch { /* ei muistia: peli toimii silti */ }
}

/** Uusi pelaaja: pieni kuppi ja vaalea paahto. */
export function viimeksiPelattu(): { koko: SudokuKoko; taso: SudokuTaso } {
  const m = lue();
  return { koko: lueKoko(String(m.koko)) ?? 6, taso: lueTaso(m.taso) ?? "helppo" };
}
export const muistaValinta = (koko: SudokuKoko, taso: SudokuTaso) => kirjoita({ ...lue(), koko, taso });

export function lueTallenne(t: KahvisudokuTehtava): SudokuTallenne | null {
  const x = lue().pelit[t.tunniste];
  const n = t.koko * t.koko;
  const kelpaa = (l: unknown, yla: number) => Array.isArray(l) && l.length === n && l.every((q) => Number.isInteger(q) && q >= 0 && q <= yla);
  return x && kelpaa(x.v, t.koko) && kelpaa(x.n, 511) ? x : null;
}
export function tallenna(t: KahvisudokuTehtava, x: Pick<SudokuTallenne, "v" | "n" | "sek" | "vihjeet" | "valmis">) {
  const m = lue();
  const tanaan = helsinginPaiva().iso;
  const pelit = Object.fromEntries(Object.entries(m.pelit).filter(([k, p]) => k === t.tunniste || (p.paiva ? p.paiva === tanaan : !!t.paiva)));
  pelit[t.tunniste] = { ...x, paiva: t.paiva, koko: t.koko, taso: t.taso, yritys: m.pelit[t.tunniste]?.yritys ?? null };
  kirjoita({ koko: t.koko, taso: t.taso, pelit });
}
/** Saman tehtävän yritys jatkuu sivun päivityksen ja selaimen sulkemisen yli, joten aloitus ja loppu kirjataan kerran. */
export function tallennaYritys(tunniste: string, yritys: AlyYritys | null) {
  const m = lue();
  if (!m.pelit[tunniste]) return;
  m.pelit[tunniste].yritys = yritys;
  kirjoita(m);
}

export type SudokuTila = { tila: "kesken" | "tehty"; koko: SudokuKoko; taso: SudokuTaso } | null;
/** Pelikortin tila: yksikin tämän päivän tehtävä ratkaistu = tehty, muuten viimeksi pelattu keskeneräinen. */
export function sudokunTila(iso: string = helsinginPaiva().iso): SudokuTila {
  const m = lue();
  const tanaan = Object.values(m.pelit).filter((p) => p.paiva === iso);
  const tehty = tanaan.find((p) => p.valmis);
  if (tehty) return { tila: "tehty", koko: m.koko ?? tehty.koko, taso: m.taso ?? tehty.taso };
  const kesken = tanaan.find((p) => p.koko === m.koko && p.taso === m.taso) ?? tanaan[tanaan.length - 1];
  return kesken ? { tila: "kesken", koko: kesken.koko, taso: kesken.taso } : null;
}
/** Tänään ratkaistut päivän tehtävät ("6-helppo"). */
export const ratkaistutTanaan = (iso: string = helsinginPaiva().iso) => new Set(Object.values(lue().pelit).filter((p) => p.valmis && p.paiva === iso).map((p) => `${p.koko}-${p.taso}`));
