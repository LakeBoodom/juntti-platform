// SÄÄNIEKKA — päivän sää kartalla (toimeksianto 13.–14.12.2026, Heikin korjaukset 14.12.2026).
// Puhdas logiikka ilman verkkoa ja DOMia: ajat, havaintojen luku, kierroksen muodostus, pisteet ja tekstit.
// Haku ja tallennus: lib/saaniekka/data.ts. Testi: scripts/saaniekka-tarkistus.ts.
//
// Kuusi tehtävää kierroksessa, kuusi asemaa tehtävässä. Demosta poiketen (Heikki 14.12.):
//   - sama asema ei voita samaa tehtävää uudelleen kahteen päivään (lumi kolmeen), ja tehtävälajit vuorottelevat
//   - sadetta kysytään vain, kun voittaja sai yli 0,3 mm ja ainakin kolmella asemalla satoi
//   - näkyvyys rajataan 20 km:iin (osa mittareista ei näe pidemmälle) ja kysytään vain, kun jossain on sumua;
//     pisteet logaritmisella asteikolla, jotta 300 m ja 3 km erottuvat toisistaan
//   - tulostason rajat 420 ja 520 (demossa 350 ja 500): pelkkä arvaus tuo noin 300 p

import asemaAineisto from "./asemat.json";

export { SN_KOTI, SN_NIMI, SN_SIVU } from "./nimet";
export const SN_MAX = 600;
export const VIHJE_HINTA = 15;
export const TASOT = [{ raja: 520, nimi: "Sääniekka!" }, { raja: 420, nimi: "Hyvä sääsilmä" }, { raja: 0, nimi: "Kierros pelattu" }];
export const tasonimi = (p: number) => TASOT.find((t) => p >= t.raja)!.nimi;

export type Slotti = "aamu" | "ilta";
export type Laji = "kylmin" | "puuska" | "lampimin" | "sade" | "nakyvyys" | "lumi" | "kosteus" | "paine" | "tyyni";
export type Asema = { id: string; nimi: string; n: string; t: string; x: number; y: number; v: number };
/** rajattu = koko maan kärki jätettiin pois toiston takia → kysymys "Missä näistä …". Asemat lännestä itään (ei paljasta järjestystä). */
export type Tehtava = { laji: Laji; rajattu: boolean; asemat: Asema[] };
export type Kierros = { pvm: string; slotti: Slotti; havaittu: string; tehtavat: Tehtava[] };
/** Edelliset kierrokset uusimmasta vanhimpaan: lajit ja voittaja-asemat toiston estoon. */
export type Historia = Array<Array<{ laji: Laji; voittaja: string }>>;

/* ── Ajat (Europe/Helsinki) ─────────────────────────────────────────────────────────────────────────────── */
const HAVAINTO: Record<Slotti, number> = { aamu: 5, ilta: 18 };
export const tunti = (s: Slotti) => HAVAINTO[s];
const DAY = 864e5;
export const siirra = (iso: string, d: number) => new Date(Date.parse(iso) + d * DAY).toISOString().slice(0, 10);

/** Helsingin kellonaika UTC-millisekunteina. Siirtymä luetaan puoleltapäivin: kesäaikaan siirrytään yöllä ennen klo 5:tä. */
export function helsinki(pvm: string, h: number, min = 0): number {
  const noon = Date.parse(`${pvm}T12:00:00Z`);
  const paikallinen = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Helsinki", hour: "2-digit", hourCycle: "h23" }).format(noon));
  return Date.parse(`${pvm}T00:00:00Z`) + (h - (paikallinen - 12)) * 36e5 + min * 6e4;
}
export const havaintohetki = (pvm: string, s: Slotti) => helsinki(pvm, HAVAINTO[s]);
/** Julkaisu 30 minuuttia havainnosta (klo 5.30 ja 18.30). */
export const julkaisuhetki = (pvm: string, s: Slotti) => helsinki(pvm, HAVAINTO[s], 30);
export const helsinginPvm = (ms: number) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" }).format(ms);

/** Vuoron uusin julkaistu päivä hetkellä ms. */
export function uusinPvm(ms: number, s: Slotti): string {
  const tanaan = helsinginPvm(ms);
  return ms >= julkaisuhetki(tanaan, s) ? tanaan : siirra(tanaan, -1);
}
export const uusinSlotti = (ms: number): Slotti => (julkaisuhetki(uusinPvm(ms, "aamu"), "aamu") > julkaisuhetki(uusinPvm(ms, "ilta"), "ilta") ? "aamu" : "ilta");
export const edellinen = (pvm: string, s: Slotti): [string, Slotti] => (s === "ilta" ? [pvm, "aamu"] : [siirra(pvm, -1), "ilta"]);

export const tunnus = (k: Pick<Kierros, "pvm" | "slotti">) => `${k.pvm}-${k.slotti}`;
export function tunnuksesta(v: unknown): { pvm: string; slotti: Slotti } | null {
  const m = typeof v === "string" ? v.match(/^(\d{4}-\d{2}-\d{2})-(aamu|ilta)$/) : null;
  return m && Number.isFinite(Date.parse(m[1])) ? { pvm: m[1], slotti: m[2] as Slotti } : null;
}
export const lyhytPvm = (iso: string) => { const [, k, p] = iso.split("-").map(Number); return `${p}.${k}.`; };
export const slottiNimi = (s: Slotti) => (s === "aamu" ? "Aamu" : "Ilta");

/* ── Havainnot ──────────────────────────────────────────────────────────────────────────────────────────── */
/** n ja t = nimilapun rivit, k = kunta. */
export type AsemaTieto = { nimi: string; n: string; t: string; x: number; y: number; k: string };
export const ASEMAT = asemaAineisto as Record<string, AsemaTieto>;
const KENTAT = ["t2m", "ws_10min", "wg_10min", "rh", "r_1h", "snow_aws", "p_sea", "vis"] as const;
type Kentta = (typeof KENTAT)[number];
export type Havainnot = Array<{ id: string } & Record<Kentta, number | null>>;

/** Uskottavat rajat kentittäin; muut arvot (puuttuva, −1 = ei lunta tai sadetta, rikkinäinen mittari) hylätään. */
const RAJAT: Record<Kentta, [number, number]> = {
  t2m: [-55, 40], ws_10min: [0, 50], wg_10min: [0, 70], rh: [5, 100], r_1h: [0, 100], snow_aws: [0, 250], p_sea: [920, 1070], vis: [0, 80000],
};
export const NAKYVYYS_KATTO = 20000;
export const MIN_ASEMIA = 100;

/** Ilmatieteen laitoksen multipointcoverage-vastaus → havainnot. Nimiavaruuden etuliitteellä ei ole väliä. */
export function lueHavainnot(xml: string, hetkiMs: number): Havainnot {
  const out: Havainnot = lueRivit(xml).filter((r) => r.ms === hetkiMs).map(({ ms: _, ...h }) => h);
  if (out.length < MIN_ASEMIA) throw new Error(`Liian vähän asemia: ${out.length}`);
  return out;
}
/** Kaikki havainnot aikoineen (Eilen Suomessa: koko vuorokausi 10 minuutin välein). Puuttuva kenttä = null. */
export function lueRivit(xml: string): Array<Havainnot[number] & { ms: number }> {
  const osa = (tagi: string) => xml.match(new RegExp(`<(?:[\\w.-]+:)?${tagi}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[\\w.-]+:)?${tagi}>`))?.[1]?.trim();
  const rivit = (t: string | undefined) => (t ? t.split(/\s*\n\s*/) : []);
  const kentat = [...xml.matchAll(/<(?:[\w.-]+:)?field\s[^>]*?name="([^"]+)"/g)].map((m) => m[1]);
  const idx = KENTAT.map((k) => kentat.indexOf(k));
  const pisteet = new Map<string, string>();
  for (const m of xml.matchAll(/<(?:[\w.-]+:)?Point\s[^>]*?id="point-(\d+)"[\s\S]*?<(?:[\w.-]+:)?pos>([^<]+)</g))
    pisteet.set(m[2].trim().split(/\s+/).map(Number).join(" "), m[1]);
  const sijainnit = rivit(osa("positions"));
  const arvot = rivit(osa("doubleOrNilReasonTupleList"));
  if (!sijainnit.length || sijainnit.length !== arvot.length) throw new Error("Havaintoaineisto on vajaa");
  const out: ReturnType<typeof lueRivit> = [];
  sijainnit.forEach((s, i) => {
    const [lat, lon, t] = s.split(/\s+/).map(Number);
    const id = pisteet.get(`${lat} ${lon}`);
    if (!id || !ASEMAT[id]) return;
    const r = arvot[i].split(/\s+/).map(Number);
    const h = { id, ms: t * 1000 } as (typeof out)[number];
    KENTAT.forEach((k, j) => {
      const v = idx[j] >= 0 ? r[idx[j]] : NaN;
      h[k] = Number.isFinite(v) && v >= RAJAT[k][0] && v <= RAJAT[k][1] ? (k === "vis" ? Math.min(v, NAKYVYYS_KATTO) : v) : null;
    });
    out.push(h);
  });
  return out;
}

/* ── Tehtävälajit ───────────────────────────────────────────────────────────────────────────────────────── */
type LajiTieto = {
  kentta: Kentta; suunta: 1 | -1; otsikko: string;
  /** [normaali, rajattu] kysymys. */
  kysymys: [string, string];
  /** Painotus vuorottelussa; puuttuu ydintehtäviltä, jotka ovat joka kierroksella. */
  paino?: number;
  /** Montako kierrosta sama asema on jäähyllä voiton jälkeen. */
  jaahy: number;
  kelpaa?: (valitut: number[]) => boolean;
};
export const LAJIT: Record<Laji, LajiTieto> = {
  kylmin: { kentta: "t2m", suunta: -1, otsikko: "Kylmin", kysymys: ["Missä oli kylmintä?", "Missä näistä oli kylmintä?"], jaahy: 4 },
  puuska: { kentta: "wg_10min", suunta: 1, otsikko: "Kovin puuska", kysymys: ["Missä mitattiin voimakkain tuulenpuuska?", "Missä näistä mitattiin voimakkain tuulenpuuska?"], jaahy: 4 },
  lampimin: { kentta: "t2m", suunta: 1, otsikko: "Lämpimin", kysymys: ["Missä oli lämpimintä?", "Missä näistä oli lämpimintä?"], jaahy: 4 },
  sade: { kentta: "r_1h", suunta: 1, otsikko: "Eniten sadetta", kysymys: ["Missä satoi eniten?", "Missä näistä satoi eniten?"], paino: 1.4, jaahy: 4,
    kelpaa: (v) => v[0] > 0.3 && v.filter((x) => x > 0).length >= 3 },
  nakyvyys: { kentta: "vis", suunta: -1, otsikko: "Heikoin näkyvyys", kysymys: ["Missä oli heikoin näkyvyys?", "Missä näistä oli heikoin näkyvyys?"], paino: 1.3, jaahy: 4,
    kelpaa: (v) => v[0] < 5000 && v.filter((x) => x >= NAKYVYYS_KATTO).length <= 2 },
  lumi: { kentta: "snow_aws", suunta: 1, otsikko: "Eniten lunta", kysymys: ["Missä oli eniten lunta?", "Missä näistä oli eniten lunta?"], paino: 1.2, jaahy: 6,
    kelpaa: (v) => v[0] >= 5 && v.filter((x) => x > 0).length >= 4 },
  kosteus: { kentta: "rh", suunta: -1, otsikko: "Kuivin ilma", kysymys: ["Missä oli kuivin ilma?", "Missä näistä oli kuivin ilma?"], paino: 0.9, jaahy: 4, kelpaa: (v) => v[0] < 90 },
  paine: { kentta: "p_sea", suunta: 1, otsikko: "Korkein ilmanpaine", kysymys: ["Missä ilmanpaine oli korkein?", "Missä näistä ilmanpaine oli korkein?"], paino: 0.8, jaahy: 4 },
  tyyni: { kentta: "ws_10min", suunta: -1, otsikko: "Heikoin tuuli", kysymys: ["Missä tuuli heikoimmin?", "Missä näistä tuuli heikoimmin?"], paino: 0.8, jaahy: 4 },
};
const VAIHTUVAT = (Object.keys(LAJIT) as Laji[]).filter((l) => LAJIT[l].paino);

/* ── Kierroksen muodostus ───────────────────────────────────────────────────────────────────────────────── */
/** Sijoitusikkunat, joista viisi muuta vaihtoehtoa poimitaan: yksi aivan kärjen takaa, viimeinen häntäpäästä. */
const IKKUNAT: Array<[number, number]> = [[1, 6], [3, 12], [8, 22], [16, 38], [42, 78]];

function muodostaTehtava(laji: Laji, h: Havainnot, historia: Historia, kaytetyt: Set<string>, siemen: number): Tehtava | null {
  const L = LAJIT[laji];
  const kaikki: Asema[] = h
    .filter((r) => r[L.kentta] !== null)
    .map((r) => ({ id: r.id, nimi: ASEMAT[r.id].nimi, n: ASEMAT[r.id].n, t: ASEMAT[r.id].t, x: ASEMAT[r.id].x, y: ASEMAT[r.id].y, v: r[L.kentta]! }))
    .sort((a, b) => L.suunta * (b.v - a.v) || a.nimi.localeCompare(b.nimi, "fi"));
  if (kaikki.length < 12) return null;
  const jaahylla = new Set(historia.slice(0, L.jaahy).flatMap((k) => k.filter((t) => t.laji === laji).map((t) => t.voittaja)));
  const lista = kaikki.filter((a) => !jaahylla.has(a.id));
  if (lista.length < 12) return null;

  const valitut: Asema[] = [];
  const lisaa = (a: Asema | undefined, vali: number, eriArvo: boolean) => {
    if (!a || valitut.some((o) => o.id === a.id || o.n === a.n || Math.hypot(a.x - o.x, a.y - o.y) < vali || (eriArvo && o.v === a.v))) return false;
    valitut.push(a);
    return true;
  };
  lisaa(lista[0], 0, false);
  for (const [lo, hi] of IKKUNAT) {
    const ryhma = lista.slice(lo, Math.min(hi, lista.length));
    const alku = ryhma.length ? siemen % ryhma.length : 0;
    const jarj = [...ryhma.slice(alku), ...ryhma.slice(0, alku)];
    /* Ensin uusi asema eri lukemalla, sitten sama lukema sallittuna, viimeisenä mikä tahansa riittävän kaukana oleva. */
    if (jarj.some((a) => !kaytetyt.has(a.id) && lisaa(a, 26, true)) || jarj.some((a) => !kaytetyt.has(a.id) && lisaa(a, 26, false))) continue;
    lista.some((a) => lisaa(a, 22, false));
  }
  if (valitut.length !== 6) return null;
  const v = valitut.map((a) => a.v).sort((a, b) => L.suunta * (b - a));
  if (v[0] === v[5] || v[0] === v[2] || (L.kelpaa && !L.kelpaa(v))) return null;
  const rajattu = L.suunta * (kaikki[0].v - v[0]) > 0;
  return { laji, rajattu, asemat: valitut.sort((a, b) => a.x - b.x || a.y - b.y) };
}

/** Kuusi tehtävää: kylmin, puuska ja lämpimin aina, muut kolme vuorotellen sen mukaan, mitä säässä oli ja mitä on viime
 *  kierroksilla kysytty. Sama aineisto ja historia tuottavat aina saman kierroksen. */
export function muodosta(h: Havainnot, pvm: string, slotti: Slotti, historia: Historia = []): Kierros {
  const siemen = Math.round(Date.parse(pvm) / DAY) * 2 + (slotti === "ilta" ? 1 : 0);
  const kaytetyt = new Set<string>();
  const tee = (laji: Laji, i: number) => {
    const t = muodostaTehtava(laji, h, historia, kaytetyt, siemen * 7 + i * 3);
    if (t) for (const a of t.asemat) kaytetyt.add(a.id);
    return t;
  };
  const ydin = (["kylmin", "puuska", "lampimin"] as const).map(tee).filter((t) => t !== null);
  const ika = (l: Laji) => { const i = historia.slice(0, 5).findIndex((k) => k.some((t) => t.laji === l)); return i < 0 ? 6 : i + 1; };
  const muut: Tehtava[] = [];
  for (const l of [...VAIHTUVAT].sort((a, b) => ika(b) * LAJIT[b].paino! - ika(a) * LAJIT[a].paino!)) {
    if (ydin.length + muut.length >= 6) break;
    const t = tee(l, 3 + muut.length);
    if (t) muut.push(t);
  }
  const tehtavat: Tehtava[] = [];
  for (let i = 0; i < 6; i++) { if (ydin[i]) tehtavat.push(ydin[i]); if (muut[i]) tehtavat.push(muut[i]); }
  if (tehtavat.length !== 6) throw new Error(`Vain ${tehtavat.length} tehtävää`);
  return { pvm, slotti, havaittu: new Date(havaintohetki(pvm, slotti)).toISOString(), tehtavat };
}
export const historiaksi = (k: Pick<Kierros, "tehtavat">): Historia[number] => k.tehtavat.map((t) => ({ laji: t.laji, voittaja: jarjestys(t)[0].id }));

/* ── Pisteet ────────────────────────────────────────────────────────────────────────────────────────────── */
/** Asemat parhaasta heikoimpaan. */
export const jarjestys = (t: Tehtava): Asema[] => [...t.asemat].sort((a, b) => LAJIT[t.laji].suunta * (b.v - a.v) || a.x - b.x);
/** Sijoitus = 1 + parempien määrä (tasatulos jakaa sijan). */
export const sija = (t: Tehtava, a: Asema) => 1 + t.asemat.filter((o) => LAJIT[t.laji].suunta * (o.v - a.v) > 0).length;
export function pisteet(t: Tehtava, a: Asema, vihje = false): number {
  const j = jarjestys(t);
  const s = (v: number) => (t.laji === "nakyvyys" ? Math.log(Math.max(v, 50)) : v);
  const raaka = Math.round(100 * (1 - Math.abs(s(a.v) - s(j[0].v)) / Math.abs(s(j[5].v) - s(j[0].v))));
  return Math.max(0, (sija(t, a) === 1 ? 100 : Math.min(99, raaka)) - (vihje ? VIHJE_HINTA : 0));
}
/** Vihje: kolme parasta asemaa kartan järjestyksessä. */
export const vihjeAsemat = (t: Tehtava): Asema[] => { const k = new Set(jarjestys(t).slice(0, 3).map((a) => a.id)); return t.asemat.filter((a) => k.has(a.id)); };

/* ── Tekstit ────────────────────────────────────────────────────────────────────────────────────────────── */
const YKS: Record<Laji, string> = { kylmin: "°C", lampimin: "°C", puuska: "m/s", tyyni: "m/s", sade: "mm", lumi: "cm", kosteus: "%", paine: "hPa", nakyvyys: "m" };
export const luku = (n: number, d = 1, v = 0) => (n === 0 ? 0 : n).toLocaleString("fi-FI", { minimumFractionDigits: v, maximumFractionDigits: d }).replace("-", "−");
function km(v: number) { return v < 1000 ? `${luku(v, 0)} m` : `${luku(v / 1000)} km`; }
/** "−30,1 °C", "730 m", "yli 20 km". */
export function lukema(laji: Laji, v: number): string {
  if (laji === "nakyvyys") return v >= NAKYVYYS_KATTO ? "yli 20 km" : km(v);
  return `${luku(v, 1, laji === "kylmin" || laji === "lampimin" ? 1 : 0)} ${YKS[laji]}`;
}
export function ero(laji: Laji, d: number): string {
  if (laji === "nakyvyys") return km(d);
  if (laji === "kylmin" || laji === "lampimin") return `${luku(d, 1, 1)} astetta`;
  return `${luku(d)} ${laji === "kosteus" ? "prosenttiyksikköä" : YKS[laji]}`;
}
export const kysymys = (t: Tehtava) => LAJIT[t.laji].kysymys[t.rajattu ? 1 : 0];

/** "Tänään klo 4.50–5.00 · 10 minuutin kovin puuska". */
export function aikarivi(k: Pick<Kierros, "pvm" | "slotti">, laji: Laji, tanaan: string): string {
  const pv = k.pvm === tanaan ? "Tänään" : k.pvm === siirra(tanaan, -1) ? "Eilen" : lyhytPvm(k.pvm);
  const h = HAVAINTO[k.slotti];
  const kello = laji === "sade" ? `${h - 1}–${h}` : laji === "puuska" || laji === "tyyni" ? `${h - 1}.50–${h}.00` : `${h}`;
  const mita: Record<Laji, string> = {
    kylmin: "mitattu lämpötila", lampimin: "mitattu lämpötila", puuska: "10 minuutin kovin puuska", tyyni: "10 minuutin keskituuli", sade: "tunnin sademäärä",
    nakyvyys: "vaakasuora näkyvyys", lumi: "lumensyvyys", kosteus: "suhteellinen kosteus", paine: "merenpinnan tasolla",
  };
  return `${pv} klo ${kello} · ${mita[laji]}`;
}

/** Aseman nimi lauseessa: "Kevojärvi", "Kuusamo lentoasema". Toinen rivi pienellä = aseman laji, isolla = kunta. */
export const lyhytNimi = (a: Pick<Asema, "n" | "t">) => (/^\p{Ll}/u.test(a.t) ? `${a.n} ${a.t}` : a.n);
/** Aseman nimi yksinään: "Kevojärvi, Utsjoki", "Kuusamo lentoasema". Ilmatieteen laitoksen nimi on "Utsjoki Kevo Kevojärvi". */
export const asemanNimi = (a: Pick<Asema, "n" | "t">) => (/^\p{Ll}/u.test(a.t) ? `${a.n} ${a.t}` : `${a.n}, ${a.t}`);

/** Paikka kuntineen (Eilen Suomessa): "Tulppio, Savukoski", "Ivalo lentoasema, Inari", "Kuusamo lentoasema". */
export const paikkaKuntineen = (a: Pick<AsemaTieto, "n" | "t" | "k">) => (a.n === a.k ? lyhytNimi(a) : `${lyhytNimi(a)}, ${a.k}`);

/** Haastelinkin kierros: "2026-12-14-aamu" → [pvm, slotti]. */
export function lueTunnus(s: unknown): [string, Slotti] | null {
  const m = typeof s === "string" ? s.match(/^(\d{4}-\d{2}-\d{2})-(aamu|ilta)$/) : null;
  return m && !Number.isNaN(Date.parse(m[1])) ? [m[1], m[2] as Slotti] : null;
}

/** Sääuutinen vastauksen jälkeen: vain näiden kuuden aseman lukemista, ei väitteitä koko maasta. */
export function saauutinen(t: Tehtava): { otsikko: string; teksti: string } {
  const j = jarjestys(t);
  const [a, b] = j, z = j[5];
  const karjessa = j.filter((x) => x.v === a.v);
  const vali = ero(t.laji, Math.abs(a.v - z.v));
  const toiseen = ero(t.laji, Math.abs(a.v - b.v));
  if (karjessa.length > 1) return { otsikko: karjessa.map(asemanNimi).join(" ja "), teksti: `Kummallakin asemalla mitattiin sama lukema, ${lukema(t.laji, a.v)}.` };
  const otsikko = `${asemanNimi(a)} · ${lukema(t.laji, a.v)}`;
  const L = (x: Asema) => lukema(t.laji, x.v);
  switch (t.laji) {
    case "kylmin": return { otsikko, teksti: `Lämpimintä näistä kuudesta paikasta oli asemalla ${lyhytNimi(z)}, ${L(z)}. Eroa oli ${vali}.` };
    case "lampimin": return { otsikko, teksti: `Kylmintä näistä kuudesta paikasta oli asemalla ${lyhytNimi(z)}, ${L(z)}. Eroa oli ${vali}.` };
    case "puuska": return { otsikko, teksti: `Puuska oli ${toiseen} voimakkaampi kuin toiseksi tulleella asemalla (${lyhytNimi(b)}).` };
    case "tyyni": return { otsikko, teksti: `Kovin keskituuli näistä kuudesta paikasta oli ${L(z)} (${lyhytNimi(z)}).` };
    case "sade": return { otsikko, teksti: `Kuudesta asemasta ${j.filter((x) => x.v > 0).length} sai sadetta. Toiseksi eniten satoi asemalla ${lyhytNimi(b)}, ${L(b)}.` };
    case "lumi": return { otsikko, teksti: `Toisena oli ${lyhytNimi(b)}, jossa lunta oli ${toiseen} vähemmän. Vähiten lunta näistä kuudesta paikasta oli asemalla ${lyhytNimi(z)}, ${L(z)}.` };
    case "kosteus": return { otsikko, teksti: `Kosteinta oli asemalla ${lyhytNimi(z)}, ${L(z)}.` };
    case "paine": return { otsikko, teksti: `Matalin ilmanpaine oli ${L(z)} (${lyhytNimi(z)}). Eroa oli ${vali}.` };
    case "nakyvyys": return { otsikko, teksti: z.v >= NAKYVYYS_KATTO ? `Asemalla ${lyhytNimi(z)} näkyi yli 20 kilometrin päähän.` : `Paras näkyvyys näistä kuudesta paikasta oli ${L(z)} (${lyhytNimi(z)}).` };
  }
}

/* ── Etusivun banneri: päivän sääuutinen (Heikki 14.12.2026) ───────────────────────────────────────────────
   "Klo 5 mitattiin −33,4 °C. Missä?" (Heikki 23.12.2026) Kierroksen puhuttelevin lukema ilman paikkaa. Teksti väittää vain, että lukema
   mitattiin (ei "Suomen kylmin"), koska kierroksen asemat voivat olla rajattu joukko. uutisarvo: 1 = arkinen, 2+ = uutinen. */
const uutisarvo = (laji: Laji, v: number): number => {
  switch (laji) {
    case "kylmin": return v <= -10 ? -v / 12 : v <= 0 ? 0.8 : 0.5;
    case "lampimin": return v >= 15 ? v / 14 : 0.6;
    case "puuska": return v / 14;
    case "lumi": return v >= 10 ? v / 25 : 0.3;
    case "sade": return v / 3;
    case "nakyvyys": return v < 1000 ? 1.3 - v / 2000 : 0;
    default: return 0;
  }
};
/** aika = selitteen loppu "tänään klo 18". */
export type Uutinen = { laji: Laji; alku: string; lukema: string; aika: string };
/** Kärkilukema on usealla asemalla samana näytettynä → "Missä?" olisi epäselvä. */
export const tasatulos = (t: Tehtava) => { const [a, b] = jarjestys(t); return lukema(t.laji, a.v) === lukema(t.laji, b.v); };
/** Edellisen kierroksen aihe saa väistyä (× 0,6), jotta banneri ei ole pakkasjaksolla aina sama. null = ei kerrottavaa. */
export function bannerinUutinen(k: Pick<Kierros, "pvm" | "slotti" | "tehtavat">, tanaan: string, edellinenKierros?: Pick<Kierros, "tehtavat"> | null): Uutinen | null {
  const paras = (teht: Tehtava[], vaista?: Laji) => teht
    .filter((t) => !tasatulos(t))
    .map((t) => ({ laji: t.laji, v: jarjestys(t)[0].v }))
    .map((x) => ({ ...x, arvo: uutisarvo(x.laji, x.v) * (x.laji === vaista ? 0.6 : 1) }))
    .filter((x) => x.arvo > 0).sort((a, b) => b.arvo - a.arvo)[0];
  const u = paras(k.tehtavat, edellinenKierros ? paras(edellinenKierros.tehtavat)?.laji : undefined);
  if (!u) return null;
  const klo = `Klo ${tunti(k.slotti)}`;
  const alku: Partial<Record<Laji, string>> = {
    kylmin: `${klo} mitattiin`, lampimin: `${klo} mitattiin`, puuska: `${klo} tuuli puuskissa`, lumi: "Lunta on jo", sade: "Tunnissa satoi", nakyvyys: `${klo} näkyi vain`,
  };
  const paiva = k.pvm === tanaan ? "tänään" : k.pvm === siirra(tanaan, -1) ? "eilen" : lyhytPvm(k.pvm);
  return { laji: u.laji, alku: alku[u.laji]!, lukema: lukema(u.laji, u.v), aika: `${paiva} klo ${tunti(k.slotti)}` };
}

export type BanneriPaikka = { nimi: string; lukema: string; x: number; y: number };
/** Bannerin kartalle kelpaavat asemat: uutisen tehtävän muut asemat. Kärki, sen kunnan asemat ja kärjen lukema jäävät pois,
 *  joten vastaus ei lähde bannerin mukana selaimeen. Kukin kunta kerran, lännestä itään. */
export function bannerinPaikat(k: Pick<Kierros, "tehtavat">, laji: Laji): BanneriPaikka[] {
  const t = k.tehtavat.find((x) => x.laji === laji);
  if (!t) return [];
  const karki = jarjestys(t)[0], karjenLukema = lukema(laji, karki.v);
  const kunnat = new Set([ASEMAT[karki.id]?.k]);
  return t.asemat.flatMap((a) => {
    const kunta = ASEMAT[a.id]?.k, l = lukema(laji, a.v);
    if (a.id === karki.id || !kunta || kunnat.has(kunta) || l === karjenLukema) return [];
    kunnat.add(kunta);
    return [{ nimi: a.n, lukema: l, x: a.x, y: a.y }];
  });
}

/* ── Kartan rajaus (demon kehys 420 × 410) ──────────────────────────────────────────────────────────────── */
export const KEHYS = { w: 420, h: 410 };
export function rajaus(asemat: Array<{ x: number; y: number }>) {
  const xs = asemat.map((p) => p.x), ys = asemat.map((p) => p.y);
  const l = Math.min(...xs), r = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const z = Math.min(1.7, 148 / (r - l || 1), 326 / (y1 - y0 || 1)), cx = (l + r) / 2, cy = (y0 + y1) / 2;
  return { z, cx, cy, pisteet: asemat.map((p) => ({ X: 210 + z * (p.x - cx), Y: 205 + z * (p.y - cy) })) };
}
