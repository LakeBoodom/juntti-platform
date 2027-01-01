// KARTANLUKIJA (vaihe 5, prototyyppi Kartanlukija 1.2, 31.12.2026): missä Mikko on? Kolme paikkaa päivässä, sama kaikille (Suomen päivä).
// Säännöt: 1 000 p paikkaa kohti, viisi vapaaehtoista vihjettä pisteillä, yksi arvaus. Oikea kaupunki = kaikki jäljellä olevat pisteet,
// väärästä osuus linnuntie-etäisyyden mukaan. Merkki tarttuu lähimpään kaupunkiin 5 km:n säteellä. Tavallinen moduuli: selain ja palvelin.
import { KAUPUNGIT } from "./kaupungit";
import { pelinKoti } from "@/lib/peliperheet";

export const KA_NIMI = "Kartanlukija";
export const KA_SIVU = "/peli/kartanlukija";
export const KA_KOTI = pelinKoti("kartanlukija");
/** Kiertolaskurin alku ja ensimmäinen jaettava päivä. */
export const KA_ALKU = "2026-12-31";
/** Promokuva: tienviitassa päivän ensimmäisen paikan ajomatkat (app/og/kartanlukija). */
export const kartanlukijaKuva = (iso: string) => `/og/kartanlukija/${iso}`;
export const KA_PAIKKOJA = 3;
export const KA_PAIKAN_MAX = 1000;
export const KA_MAX = KA_PAIKKOJA * KA_PAIKAN_MAX;
export const KA_SEO_OTSIKKO = "Kartanlukija – arvaa paikka tienviitoista";
export const KA_KUVAUS = "Tienviitta kertoo ajomatkat, sinä etsit paikan Suomen kartalta. Kolme uutta paikkaa joka päivä ja enintään 3 000 pistettä.";

export type Viitta = [nimi: string, km: number];
/** Paikka palvelimen listassa (paikat.ts). */
export type KartanPaikka = { nimi: string; inessiivi: string; maakunta: string; tuntomerkki: string; viitat: Viitta[] };
/** Paikka pelissä: ilmansuuntavihje valmiina lauseena ja kaupunkisivun linkki vain, jos sivu on olemassa. */
export type PeliPaikka = KartanPaikka & { suunta: string; kaupunki: { href: string; teksti: string } | null };
export type KaKierros = { iso: string; paiva: string; paikat: PeliPaikka[] };

export type Vihje = { id: number; nimi: string; hinta: number };
export const VIHJEET: Vihje[] = [
  { id: 0, nimi: "Etäisyys A", hinta: 110 },
  { id: 1, nimi: "Etäisyys B", hinta: 140 },
  { id: 2, nimi: "Ilmansuunta", hinta: 130 },
  { id: 3, nimi: "Maakunta", hinta: 220 },
  { id: 4, nimi: "Tuntomerkki", hinta: 260 },
];

// ── Kartta ──
export type Piste = { x: number; y: number; /** Kaupunki, johon merkki on tarttunut. */ n?: string };
export const PISTEET = new Map<string, Piste>(KAUPUNGIT.map(([n, x, y]) => [n, { x, y, n }]));
/** Kartan yksikkö kilometreinä (linnuntie). */
export const KM = 2.9;
export const km = (a: Piste, b: Piste) => Math.hypot(a.x - b.x, a.y - b.y) * KM;
const TARTTUU_KM = 5;

/** Merkki tarttuu lähimpään kaupunkiin, jos se on enintään 5 km:n päässä. */
export function tartu(p: Piste): Piste {
  if (p.n) return p;
  let lahin = p, min = TARTTUU_KM;
  for (const c of PISTEET.values()) {
    const d = km(p, c);
    if (d <= min) { lahin = c; min = d; }
  }
  return lahin;
}

// ── Pisteet ──
const OSUUDET: [km: number, osuus: number][] = [[5, 1], [10, 0.95], [25, 0.85], [50, 0.7], [100, 0.45], [200, 0.15], [300, 0]];
export function osuus(v: number): number {
  if (v <= OSUUDET[0][0]) return 1;
  for (let i = 1; i < OSUUDET.length; i++) {
    const [x, y] = OSUUDET[i], [a, b] = OSUUDET[i - 1];
    if (v <= x) return b + ((y - b) * (v - a)) / (x - a);
  }
  return 0;
}
export const jaljella = (avatut: number[]) => KA_PAIKAN_MAX - avatut.reduce((s, i) => s + VIHJEET[i].hinta, 0);

/** Yhden paikan tila. arvaus = lukittu merkki. */
export type Vastaus = { avatut: number[]; arvaus: Piste | null };
export type Tulos = { oikein: boolean; pisteet: number; km: number };
export function laske(p: Pick<KartanPaikka, "nimi">, v: Vastaus): Tulos | null {
  if (!v.arvaus) return null;
  const d = km(v.arvaus, PISTEET.get(p.nimi)!);
  return { oikein: v.arvaus.n === p.nimi, pisteet: Math.round(jaljella(v.avatut) * osuus(d)), km: Math.round(d) };
}

// ── Tallennus ──
/** i = paikka (3 = tulos), v = paikkojen vastaukset. e = päivän ensimmäinen tulos: uusinta ei muuta sitä. */
export type Tila = { i: number; v: Vastaus[]; e?: Vastaus[] };
export const uusiTila = (): Tila => ({ i: 0, v: Array.from({ length: KA_PAIKKOJA }, () => ({ avatut: [], arvaus: null })) });

const AVAIN = "tn-kartanlukija";
const SAILYTYS = 14;
const onVastaukset = (v: unknown): v is Vastaus[] =>
  Array.isArray(v) && v.length === KA_PAIKKOJA && v.every((x) =>
    x && Array.isArray(x.avatut) && x.avatut.every((a: unknown) => typeof a === "number" && a in VIHJEET) && (x.arvaus === null || (typeof x.arvaus?.x === "number" && typeof x.arvaus?.y === "number")));

function lueKaikki(): Record<string, Tila> {
  try {
    const m = JSON.parse(localStorage.getItem(AVAIN) ?? "null");
    return m && m.v === 1 && m.paivat && typeof m.paivat === "object" ? m.paivat : {};
  } catch {
    return {};
  }
}
export function lueTila(iso: string): Tila | null {
  const t = lueKaikki()[iso];
  return t && Number.isInteger(t.i) && t.i >= 0 && t.i <= KA_PAIKKOJA && onVastaukset(t.v) && (t.e === undefined || onVastaukset(t.e)) ? t : null;
}
export function tallennaTila(iso: string, t: Tila) {
  try {
    const kaikki = { ...lueKaikki(), [iso]: t };
    const paivat = Object.fromEntries(Object.entries(kaikki).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, SAILYTYS));
    localStorage.setItem(AVAIN, JSON.stringify({ v: 1, paivat }));
  } catch {
    /* tallennus estetty: peli jatkuu tämän sivulatauksen ajan */
  }
}

/** Tuhaterotin itse: Node ja selaimet ryhmittelevät nelinumeroiset eri tavoin (hydraatioero). */
export const luku = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
