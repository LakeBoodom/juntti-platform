// KERROSTALOKYTTÄÄJÄ — pelin säännöt moottorin päällä: tasot, päivän siemen, tunniste, ristiriidat ja vihje (puhdas moduuli,
// ei piirtoa eikä Reactia). Päivän tehtävä johdetaan Suomen päivämäärästä: ei kantaa eikä sisältövarantoa.
import { tiiviste } from "../jako";
import type { SokkeloTaso } from "../tyypit";
import { MOOTTORIN_VERSIO, make, rays, step } from "./moottori";

export type KerrostaloTaso = SokkeloTaso;
export const KERROSTALO_TASOT: { id: KerrostaloTaso; nimi: string }[] = [
  { id: "helppo", nimi: "Helppo" },
  { id: "keskivaikea", nimi: "Keskitaso" },
  { id: "vaikea", nimi: "Vaikea" },
];
export const kerrostaloTasonNimi = (t: KerrostaloTaso) => KERROSTALO_TASOT.find((x) => x.id === t)!.nimi;
const MOOTTORIN_TASO = { helppo: "helppo", keskivaikea: "keski", vaikea: "vaikea" } as const;

export type Lauta = {
  n: number;
  /** Ruudun pihan numero tai −1. */
  lake: number[];
  tree: boolean[];
  rock: boolean[];
  /** Pihan rakennuspaikat. */
  cand: number[][];
  /** Ruudusta näkyvät ruudut. */
  see: Set<number>[];
  /** Pihan talon paikka ainoassa ratkaisussa. */
  sol: number[];
  /** Minkä pihan vieressä ruutu on, tai −1 (ei rakennuspaikka). */
  shore: number[];
};

export function teeLauta(taso: KerrostaloTaso, siemen: number): Lauta | null {
  const p = make(MOOTTORIN_TASO[taso], siemen) as Omit<Lauta, "shore"> | null;
  if (!p) return null;
  const shore: number[] = Array(p.n * p.n).fill(-1);
  p.cand.forEach((c, l) => c.forEach((i) => (shore[i] = l)));
  return { n: p.n, lake: p.lake, tree: p.tree, rock: p.rock, cand: p.cand, see: p.see, sol: p.sol, shore };
}

/** Ikkunavalon pituus ruutuina ylös, oikealle, alas ja vasemmalle. */
export const valot = (p: Lauta, i: number): number[] => (rays(p.n, p.tree, i) as number[][]).map((r) => r.length);

/* ───────── Tehtävän tunniste: "1-helppo-abc123" (moottorin versio, taso, siemen) ───────── */
export const siemenAvaimesta = (s: string) => tiiviste(`kerrostalo:${s}`) >>> 1;
export const kerrostaloTunniste = (taso: KerrostaloTaso, siemen: number) => `${MOOTTORIN_VERSIO}-${taso}-${siemen.toString(36)}`;
export const paivanSiemen = (iso: string, taso: KerrostaloTaso) => siemenAvaimesta(`paiva:${iso}:${taso}`);
/** Vanhan moottoriversion tai virheellinen tunniste → null. */
export function lueKerrostaloTunniste(t: string): { taso: KerrostaloTaso; siemen: number } | null {
  const m = t.match(/^(\d+)-(helppo|keskivaikea|vaikea)-([0-9a-z]{1,7})$/);
  if (!m || Number(m[1]) !== MOOTTORIN_VERSIO) return null;
  const siemen = parseInt(m[3], 36);
  return siemen <= 0x7fffffff ? { taso: m[2] as KerrostaloTaso, siemen } : null;
}

/** Tehtävä samassa muodossa kuin muissa Älypeleissä (paiva.ts Tehtava). Lauta arvotaan siemenestä selaimessa. */
export type KerrostaloTehtava = {
  peli: "kerrostalokyttaaja"; taso: KerrostaloTaso; siemen: number;
  paiva: string | null; tunniste: string; versio: number; uusinta: boolean;
};
export const kerrostaloTehtava = (taso: KerrostaloTaso, siemen: number, paiva: string | null): KerrostaloTehtava => ({
  peli: "kerrostalokyttaaja", taso, siemen, paiva, tunniste: kerrostaloTunniste(taso, siemen), versio: MOOTTORIN_VERSIO, uusinta: false,
});

/** Kurkkija vuorottelee päivittäin: Mikko ja Laura (etusivun banneri, hubin kuva ja nostoteksti samana päivänä samat). */
export type Kurkkija = "mikko" | "laura";
export const paivanKurkkija = (iso: string): Kurkkija => (Math.floor(Date.parse(`${iso}T12:00:00Z`) / 86400000) % 2 ? "mikko" : "laura");
export const KURKKIJAT: Record<Kurkkija, { nimi: string; kuva: string; alt: string }> = {
  mikko: { nimi: "Mikko", kuva: "/20/kerrostalo/mikko-kurkkii.webp", alt: "Mikko kurkkii ikkunasta verhon takaa" },
  laura: { nimi: "Laura", kuva: "/20/kerrostalo/laura-kurkkii.webp", alt: "Laura kurkkii ikkunasta verhon takaa" },
};
export const kurkkijaLause = (k: Kurkkija) => `Rakenna talot niin, ettei ${KURKKIJAT[k].nimi} näe naapureita.`;

/* ───────── Pelitila ───────── */
/** 0 tyhjä, 1 talo, 2 rasti. */
export type Merkki = 0 | 1 | 2;
export type Merkit = Merkki[];
export const talot = (m: Merkit) => m.flatMap((v, i) => (v === 1 ? [i] : []));

export type Ristiriita = [a: number, b: number, laji: "piha" | "nakyy"];
export function ristiriidat(p: Lauta, m: Merkit): Ristiriita[] {
  const c = talot(m);
  const r: Ristiriita[] = [];
  c.forEach((a, k) => c.slice(k + 1).forEach((b) => {
    if (p.shore[a] === p.shore[b]) r.push([a, b, "piha"]);
    else if (p.see[a].has(b)) r.push([a, b, "nakyy"]);
  }));
  return r;
}
export const ratkaistu = (p: Lauta, m: Merkit) => talot(m).length === p.cand.length && ristiriidat(p, m).length === 0;

/** Seuraava päättelyaskel perusteluineen. asetus = merkki, jonka vihje tekee (null = vain osoitus). */
export function vihje(p: Lauta, m: Merkit): { ruutu: number; asetus: Merkki | null; teksti: string } | null {
  const t = talot(m);
  const vaara = t.find((i) => !p.sol.includes(i));
  if (vaara !== undefined) return { ruutu: vaara, asetus: null, teksti: "Tämä talo on väärässä paikassa." };
  const x = m.findIndex((v, i) => v === 2 && p.sol.includes(i));
  if (x >= 0) return { ruutu: x, asetus: 0, teksti: "Tätä paikkaa ei kannata vielä sulkea pois." };
  const paikat = p.sol.map((i) => (m[i] === 1 ? i : null));
  const c = p.cand.map((q, l) => (paikat[l] != null ? [paikat[l]!] : q.filter((i) => m[i] !== 2 && !t.some((k) => p.see[k].has(i)))));
  const h = step(c, p.see, paikat) as { t: "place" | "block" | "chain"; cell: number } | null;
  if (!h) return null;
  if (h.t === "place") return { ruutu: h.cell, asetus: 1, teksti: "Tämän pihan vieressä oli enää yksi rauhallinen paikka." };
  return {
    ruutu: h.cell, asetus: 2,
    teksti: h.t === "block" ? "Tästä näkisi toisen pihan jokaiseen vapaaseen paikkaan." : "Jos talo olisi tässä, jokin piha jäisi lopulta ilman paikkaa.",
  };
}

/** Ruudunlukijan nimi ruudulle. */
export function ruudunNimi(p: Lauta, m: Merkit, i: number): string {
  const l = p.shore[i];
  const mika = p.lake[i] >= 0 ? `piha ${p.lake[i] + 1}` : p.tree[i] ? "puu" : p.rock[i] ? "auto" : l < 0 ? "tyhjä maa"
    : `pihan ${l + 1} vieressä, ${["vapaa", "talo", "ei tähän"][m[i]]}`;
  return `Rivi ${Math.floor(i / p.n) + 1}, sarake ${(i % p.n) + 1}: ${mika}`;
}
