// EILEN SUOMESSA — päättyneen päivän ääripäät (CC-brief 14.12.2026). Puhtaat funktiot, haku ja tallennus data.ts:ssä.
//
// Aineisto on sama kuin pelissä: Ilmatieteen laitoksen havainnot 10 minuutin välein. Päivä on vuorokausi klo 0–24 Suomen
// aikaa. Sade on tuntisademäärien summa. Rivi jätetään pois, jos havaintoja puuttuu tai ilmiötä ei ollut (ei nollia).
// Yksittäinen muista irtoava lukema hylätään: ääriarvon lähellä (30 min) pitää olla samalta asemalta tukeva havainto.
import { ASEMAT, helsinki, julkaisuhetki, helsinginPvm, LAJIT, lueRivit, lukema, luku, paikkaKuntineen, siirra, type AsemaTieto } from "./saa";

export type PaivaLaji = "kylmin" | "lampimin" | "lumi" | "sade" | "puuska" | "vaihtelu" | "nakyvyys" | "paine";
export type PaivaAsema = { id: string } & Pick<AsemaTieto, "n" | "t" | "k" | "x" | "y">;
/** asemat = kärki (jaettu kärki: kaikki), vali = vaihtelun alin ja ylin lämpötila. */
export type PaivaRivi = { laji: PaivaLaji; v: number; asemat: PaivaAsema[]; vali?: [number, number] };
export type Paiva = { pvm: string; rivit: PaivaRivi[] };

/** Arkiston ensimmäinen päivä. */
export const ARKISTO_ALKU = "2026-12-01";
export const paivaNimi = (pvm: string) => { const [v, k, p] = pvm.split("-").map(Number); return `${p}.${k}.${v}`; };
export const luePvm = (s: unknown): string | null => {
  const ok = typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(Date.parse(s)).toISOString().slice(0, 10) === s;
  return ok ? (s as string) : null;
};
/** Uusin päivä, jonka saa näyttää: päivän ääripäät julkaistaan klo 5.30, kun aamun kierros korvaa eilisillan kierroksen.
 *  `pelattavat` = pelissä olevien kierrosten päivät: niistä vanhin rajaa, jos aamun kierros viivästyy. */
export function viimeisinPvm(ms: number, pelattavat: string[]): string {
  const tanaan = helsinginPvm(ms);
  const raja = siirra(tanaan, julkaisuhetki(tanaan, "aamu") <= ms ? -1 : -2);
  return [raja, ...pelattavat.map((p) => siirra(p, -1))].sort()[0];
}

export const PAIVAN_VALI = (pvm: string): [number, number] => [helsinki(pvm, 0), helsinki(siirra(pvm, 1), 0)];
const MIN_ASEMIA = 100;

type Sarja = Array<{ ms: number; v: number }>;
/** Ääriarvo, jolla on tukeva naapurihavainto (enintään 30 min päässä). */
function aari(s: Sarja, suunta: 1 | -1, tukee: (v: number, naapuri: number) => boolean): number | null {
  const j = [...s.keys()].sort((a, b) => suunta * (s[b].v - s[a].v));
  for (const i of j) {
    const tuki = [-3, -2, -1, 1, 2, 3].some((d) => { const o = s[i + d]; return o && Math.abs(o.ms - s[i].ms) <= 30 * 60_000 && tukee(s[i].v, o.v); });
    if (tuki) return s[i].v;
  }
  return null;
}

export function muodostaPaiva(xml: string, pvm: string): Paiva {
  const [alku, loppu] = PAIVAN_VALI(pvm), tunteja = Math.round((loppu - alku) / 3_600_000);
  const asemittain = new Map<string, ReturnType<typeof lueRivit>>();
  for (const r of lueRivit(xml)) if (r.ms >= alku && r.ms <= loppu) asemittain.set(r.id, [...(asemittain.get(r.id) ?? []), r]);
  if (asemittain.size < MIN_ASEMIA) throw new Error(`Liian vähän asemia: ${asemittain.size}`);
  const arvot: Record<PaivaLaji, Array<{ id: string; v: number; vali?: [number, number] }>> = { kylmin: [], lampimin: [], lumi: [], sade: [], puuska: [], vaihtelu: [], nakyvyys: [], paine: [] };
  for (const [id, rivit] of asemittain) {
    rivit.sort((a, b) => a.ms - b.ms);
    const sarja = (k: "t2m" | "wg_10min" | "snow_aws" | "vis" | "p_sea"): Sarja => rivit.filter((r) => r.ms < loppu && r[k] !== null).map((r) => ({ ms: r.ms, v: r[k]! }));
    const lisaa = (l: PaivaLaji, v: number | null) => { if (v !== null) arvot[l].push({ id, v }); };
    const t = sarja("t2m"), asteet = (a: number, b: number) => Math.abs(a - b) <= 3;
    const alin = aari(t, -1, asteet), ylin = aari(t, 1, asteet);
    lisaa("kylmin", alin); lisaa("lampimin", ylin);
    /* Vaihtelu vain, kun lähes koko vuorokausi on mitattu. */
    if (alin !== null && ylin !== null && t.length >= tunteja * 6 * 0.9) arvot.vaihtelu.push({ id, v: Math.round((ylin - alin) * 10) / 10, vali: [alin, ylin] });
    lisaa("puuska", aari(sarja("wg_10min"), 1, (a, b) => b >= a * 0.6));
    lisaa("lumi", aari(sarja("snow_aws"), 1, (a, b) => Math.abs(a - b) <= 2));
    lisaa("nakyvyys", aari(sarja("vis"), -1, (a, b) => b <= Math.max(a * 3, 1000)));
    lisaa("paine", aari(sarja("p_sea"), 1, (a, b) => Math.abs(a - b) <= 1));
    /* Tuntisade tasatunnein (klo 1 = klo 0–1); enintään kaksi tuntia saa puuttua. */
    const sade = rivit.filter((r) => r.ms > alku && r.ms % 3_600_000 === 0 && r.r_1h !== null);
    if (sade.length >= tunteja - 2) lisaa("sade", Math.round(sade.reduce((s, r) => s + r.r_1h!, 0) * 10) / 10);
  }
  const kelpaa: Partial<Record<PaivaLaji, (v: number) => boolean>> = { lumi: (v) => v >= 2, sade: (v) => v >= 0.5, nakyvyys: (v) => v < 2000, puuska: (v) => v >= 5 };
  const rivit: PaivaRivi[] = [];
  for (const laji of Object.keys(arvot) as PaivaLaji[]) {
    const suunta = laji === "kylmin" || laji === "nakyvyys" ? -1 : 1;
    const j = arvot[laji].sort((a, b) => suunta * (b.v - a.v));
    /* Ilman riittävää vertailujoukkoa "eniten" ei kerro mitään. */
    if (j.length < 30 || !(kelpaa[laji]?.(j[0].v) ?? true)) continue;
    const asemat = j.filter((x) => x.v === j[0].v).map((x) => { const a = ASEMAT[x.id]; return { id: x.id, n: a.n, t: a.t, k: a.k, x: a.x, y: a.y }; });
    rivit.push({ laji, v: j[0].v, asemat, ...(j[0].vali ? { vali: j[0].vali } : {}) });
  }
  if (!rivit.some((r) => r.laji === "kylmin")) throw new Error("Päivän lämpötilat puuttuvat");
  return { pvm, rivit };
}

/* ── Tekstit ── */
export const paivaOtsikko = (l: PaivaLaji) => (l === "vaihtelu" ? "Suurin lämpötilan vaihtelu" : LAJIT[l].otsikko);
/** Lyhyt merkintä kartan lappuun. */
export const KARTTANIMI: Record<PaivaLaji, string> = { kylmin: "Kylmin", lampimin: "Lämpimin", lumi: "Eniten lunta", sade: "Eniten sadetta", puuska: "Kovin puuska", vaihtelu: "Vaihtelu", nakyvyys: "Näkyvyys", paine: "Ilmanpaine" };
export function paivaLukema(r: PaivaRivi): string {
  if (r.laji === "vaihtelu") return `${luku(r.v, 1, 1)} astetta`;
  return lukema(r.laji, r.v);
}
/** "Tulppio, Savukoski", jaettu kärki "Kilpisjärvi kyläkeskus, Enontekiö ja Sjundby, Siuntio"; yli kaksi: "… ja 3 muuta". */
export function paivaPaikka(r: PaivaRivi): string {
  const n = r.asemat.map(paikkaKuntineen);
  if (n.length <= 2) return n.join(" ja ");
  return `${n[0]} ja ${n.length - 1} muuta`;
}
/** Hakutuloksen kuvaus ja jakoteksti: "Kylmin −33,3 °C: Tulppio, Savukoski. Lämpimin 1,0 °C: …". */
export const paivaTiivis = (p: Paiva, n = 3) => p.rivit.slice(0, n).map((r) => `${paivaOtsikko(r.laji)} ${paivaLukema(r)}: ${paivaPaikka(r)}.`).join(" ");
