// Älypelit 1.0 — Leffailta (Kuka istuu missä?): pulmageneraattori ja tarkistin (18.12.2026).
//
//   node scripts/run-ts.cjs scripts/alypelit-leffailta.ts             → tarkistaa nykyisen lib/alypelit/sisalto/leffailta.ts:n
//   node scripts/run-ts.cjs scripts/alypelit-leffailta.ts --jakauma   → näyttää mittarin jakauman satunnaisista pulmista
//   node scripts/run-ts.cjs scripts/alypelit-leffailta.ts --kirjoita  → generoi pulmat siemenestä, kirjoittaa tiedoston ja tarkistaa
//
// Generointi on toistettava (SIEMEN): sama siemen tuottaa saman tiedoston. Järjestys on pysyvä: indeksit 3d, 3d+1, 3d+2
// ovat päivän d vaikeudet 1, 2, 3 (alkulämmittely, pähkinä, haaste). Uusia päiviä lisätään kasvattamalla PAIVIA;
// aiemmat pulmat eivät muutu, koska jokainen päivä arvotaan omalla, päivästä johdetulla siemenellä.
//
// Tarkistin kaatuu (exit 1), jos jokin ehto rikkoutuu:
//  · kaikki 120 järjestystä käydään läpi → täsmälleen yksi täyttää vihjeet, ja se on `ratkaisu`
//  · vihjejoukko on minimaalinen: minkä tahansa vihjeen poisto tuo lisää ratkaisuja
//  · 3–6 vihjettä, vihjeet tosia ratkaisussa, ei samaa vihjettä kahdesti, a ≠ b binäärivihjeissä
//  · vaikeus vastaa mittaria (alla) ja päivän järjestys on 1, 2, 3
//  · nimet: viisi eri nimeä, eri alkukirjaimet, molempia sukupuolia, genetiivi = nimi + "n" (ei astevaihtelua)
//  · sama kanoninen vihjerakenne (tyypit + nimikuvio, nimet uudelleen numeroituna) ei esiinny kahdesti
//  · sama tyyppijono (tyypit näyttöjärjestyksessä) enintään MAX_TYYPPIJONO kertaa eikä kahdesti saman viikon sisällä
//
// VAIKEUSMITTARI (ratkaisijan simulaatio, ks. ratkaise()):
//  Ihmismäinen päättely: jokaisella ystävällä on mahdolliset paikat. Kierros = kaikki vihjeet käydään läpi ja karsitaan
//  paikat, jotka eivät sovi mihinkään jäljellä olevaan vastinpaikkaan; lisäksi "vain yksi paikka" ja "paikalle sopii
//  vain yksi" -päätelmät. Jos karsinta jumittuu, ratkaisija kokeilee yhtä paikkaa (hakuaskel) ja hylkää sen, jos
//  karsinta johtaa ristiriitaan. Pisteet = vihjeet + epäsuorat vihjeet (tyypit 3 ja 6, "jossain vasemmalla" ja
//  "eivät vierekkäin") + karsintakierrokset + 3 × hakuaskeleet.
//    vaikeus 1 (alkulämmittely): ei hakuaskelia ja pisteet ≤ 9
//    vaikeus 2 (pähkinä):        ei hakuaskelia ja pisteet ≥ 10, tai yksi hakuaskel ja pisteet ≤ 15
//    vaikeus 3 (haaste):         yksi hakuaskel ja pisteet ≥ 16, tai 2–3 hakuaskelta
//    hylätään:                   yli 3 hakuaskelta (liian raskas puhelimella ilman muistiinpanoja)
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { LeffaPulma, LeffaVihje } from "../lib/alypelit/tyypit";

const SIEMEN = 20261218;
const PAIVIA = 90;
const MAX_TYYPPIJONO = 3;
const TIEDOSTO = join(__dirname, "..", "lib", "alypelit", "sisalto", "leffailta.ts");

/* ───────── Nimet: vain nimiä, joiden genetiivi on nimi + "n" (vokaaliloppu, ei astevaihtelua) ───────── */
const NAISET = [
  "Laura", "Aino", "Sara", "Emma", "Ella", "Oona", "Iida", "Veera", "Noora", "Hanna", "Elina", "Tiina", "Katja",
  "Petra", "Vilma", "Aada", "Ronja", "Mira", "Ulla", "Satu", "Rosa", "Julia", "Fanni", "Minna", "Jenna", "Helmi",
  "Selma", "Pihla", "Riina", "Saana", "Venla", "Ilona", "Maija", "Heli", "Outi", "Nelli", "Usva",
];
const MIEHET = [
  "Eetu", "Ville", "Jussi", "Juha", "Timo", "Kalle", "Sami", "Teemu", "Joni", "Aleksi", "Henri", "Eero", "Tero",
  "Oskari", "Lauri", "Olli", "Niko", "Leo", "Veli", "Ari", "Ossi", "Paavo", "Onni", "Aapo", "Iiro", "Uula", "Miro",
  "Valtteri", "Juuso", "Roope", "Ilmari", "Pasi", "Risto", "Mauri", "Hugo",
];
const SUKUPUOLI = new Map<string, "n" | "m">([...NAISET.map((n) => [n, "n"] as const), ...MIEHET.map((n) => [n, "m"] as const)]);
/** Genetiivi nimi + "n" kelpaa, kun nimi loppuu vokaaliin eikä viimeisen tavun alussa ole astevaihtelun alaista
 *  geminaattaa tai yhtymää (Mikko → Mikon, Antti → Antin, Hilkka → Hilkan, Into → Innon). */
export function genetiiviOk(nimi: string): boolean {
  return /[aeiouyäö]$/i.test(nimi) && !/(kk|pp|tt|nk|nt|mp|lt|rt|ht|lk|rk|lp|rp)[aeiouyäö]$/i.test(nimi);
}

/* ───────── Satunnaisluvut (mulberry32) ───────── */
function rng(siemen: number) {
  let a = siemen >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type R = () => number;
const kokonais = (r: R, n: number) => Math.floor(r() * n);
function sekoita<T>(r: R, xs: T[]): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = kokonais(r, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ───────── Järjestykset ja vihjeet ───────── */
/** Kaikki 120 järjestystä: jarj[paikka] = nimi-indeksi. */
const KAIKKI: number[][] = (() => {
  const out: number[][] = [];
  const perm = (pre: number[], rest: number[]) => {
    if (!rest.length) out.push(pre);
    rest.forEach((x, i) => perm([...pre, x], [...rest.slice(0, i), ...rest.slice(i + 1)]));
  };
  perm([], [0, 1, 2, 3, 4]);
  return out;
})();
/** paikat[nimi] = paikka 0–4. */
const paikat = (jarj: number[]) => jarj.reduce<number[]>((p, n, i) => ((p[n] = i), p), []);

/** Vihjeen totuus paikkojen pa (nimi → paikka) perusteella; sama numerointi kuin tyypit.ts ja proton clue(). */
function tosi([t, a, b]: LeffaVihje, pa: number[]): boolean {
  const x = pa[a], y = pa[b];
  switch (t) {
    case 0: return x === 2;
    case 1: return x === 0 || x === 4;
    case 2: return y - x === 1;
    case 3: return x < y;
    case 4: return Math.abs(x - y) === 2;
    case 5: return Math.abs(x - y) === 1;
    case 6: return Math.abs(x - y) > 1;
  }
}
const ratkaisut = (v: LeffaVihje[]) => KAIKKI.filter((j) => { const pa = paikat(j); return v.every((c) => tosi(c, pa)); });

/** Kaikki ratkaisussa todet vihjeet (symmetriset tyypit 4–6 molemmin päin, valitaan näyttöjärjestys myöhemmin). */
function todetVihjeet(jarj: number[]): LeffaVihje[] {
  const pa = paikat(jarj);
  const out: LeffaVihje[] = [];
  for (let a = 0; a < 5; a++) {
    if (tosi([0, a, a], pa)) out.push([0, a, a]);
    if (tosi([1, a, a], pa)) out.push([1, a, a]);
    for (let b = 0; b < 5; b++) {
      if (a === b) continue;
      for (const t of [2, 3] as const) if (tosi([t, a, b], pa)) out.push([t, a, b]);
      if (a < b) for (const t of [4, 5, 6] as const) if (tosi([t, a, b], pa)) out.push([t, a, b]);
    }
  }
  return out;
}

/* ───────── Ratkaisijan simulaatio (vaikeusmittari) ───────── */
type Mittari = { kierrokset: number; haku: number; ratkesi: boolean };
function karsi(d: Set<number>[], v: LeffaVihje[]): { kierrokset: number; ristiriita: boolean } {
  let kierrokset = 0;
  for (;;) {
    let muuttui = false;
    kierrokset++;
    for (const [t, a, b] of v) {
      if (t <= 1) {
        for (const p of [...d[a]]) if (!tosi([t, a, b], (() => { const pa = [0, 0, 0, 0, 0]; pa[a] = p; return pa; })())) { d[a].delete(p); muuttui = true; }
        continue;
      }
      for (const [x, y, eka] of [[a, b, true], [b, a, false]] as const) {
        for (const p of [...d[x]]) {
          const ok = [...d[y]].some((q) => q !== p && tosi([t, a, b], (() => { const pa = [0, 0, 0, 0, 0]; pa[a] = eka ? p : q; pa[b] = eka ? q : p; return pa; })()));
          if (!ok) { d[x].delete(p); muuttui = true; }
        }
      }
    }
    // Kaikki eri paikoilla: varma paikka poistuu muilta; paikka, joka sopii vain yhdelle, kuuluu hänelle.
    for (let n = 0; n < 5; n++) if (d[n].size === 1) { const p = [...d[n]][0]; for (let m = 0; m < 5; m++) if (m !== n && d[m].delete(p)) muuttui = true; }
    for (let p = 0; p < 5; p++) {
      const kenelle = [0, 1, 2, 3, 4].filter((n) => d[n].has(p));
      if (kenelle.length === 1 && d[kenelle[0]].size > 1) { d[kenelle[0]] = new Set([p]); muuttui = true; }
    }
    if (d.some((s) => s.size === 0)) return { kierrokset, ristiriita: true };
    if (!muuttui) return { kierrokset, ristiriita: false };
  }
}
export function ratkaise(v: LeffaVihje[]): Mittari {
  const d = [0, 1, 2, 3, 4].map(() => new Set([0, 1, 2, 3, 4]));
  let { kierrokset } = karsi(d, v);
  let haku = 0;
  while (d.some((s) => s.size > 1)) {
    // Yhden tason kokeilu: etsi paikka, jonka kokeilu johtaa ristiriitaan, ja karsi se.
    let edistyi = false;
    for (let n = 0; n < 5 && !edistyi; n++) {
      if (d[n].size < 2) continue;
      for (const p of [...d[n]]) {
        const koe = d.map((s) => new Set(s));
        koe[n] = new Set([p]);
        if (karsi(koe, v).ristiriita) {
          haku++;
          d[n].delete(p);
          kierrokset += karsi(d, v).kierrokset;
          edistyi = true;
          break;
        }
      }
    }
    if (!edistyi) return { kierrokset, haku: haku + 10, ratkesi: false };
  }
  return { kierrokset, haku, ratkesi: true };
}
const EPASUORAT = new Set([3, 6]);
export function pisteet(v: LeffaVihje[]) {
  const m = ratkaise(v);
  const epasuorat = v.filter((c) => EPASUORAT.has(c[0])).length;
  return { ...m, epasuorat, pisteet: v.length + epasuorat + m.kierrokset + 3 * m.haku };
}
/** 0 = hylätty (liian raskas: yli 3 hakuaskelta tai karsinta ei riitä). */
export function vaikeus(v: LeffaVihje[]): 0 | 1 | 2 | 3 {
  const p = pisteet(v);
  if (!p.ratkesi || p.haku > 3) return 0;
  if (p.haku === 0) return p.pisteet <= 9 ? 1 : 2;
  if (p.haku === 1) return p.pisteet <= 15 ? 2 : 3;
  return 3;
}

/* ───────── Rakenteet ───────── */
const tyyppijono = (v: LeffaVihje[]) => v.map((c) => c[0]).join("");
/** Kanoninen rakenne: tyypit näyttöjärjestyksessä ja nimet numeroituna ensiesiintymän mukaan (symmetriset parit
 *  järjestetty), jolloin sama pulma eri nimillä tai eri ratkaisulla tunnistetaan samaksi. */
function kanoninen(v: LeffaVihje[]): string {
  const m = new Map<number, number>();
  const k = (n: number) => { if (!m.has(n)) m.set(n, m.size); return m.get(n)!; };
  return v.map(([t, a, b]) => {
    if (t <= 1) return `${t}:${k(a)}`;
    const x = k(a), y = k(b);
    return t >= 4 ? `${t}:${Math.min(x, y)}${Math.max(x, y)}` : `${t}:${x}${y}`;
  }).join(" ");
}

/* ───────── Generointi ───────── */
const PAINOT: Record<1 | 2 | 3, number[]> = {
  // tyypit 0..6
  1: [3, 3, 4, 1, 2, 3, 1],
  2: [1, 2, 3, 3, 2, 2, 2],
  3: [1, 1, 2, 4, 2, 2, 4],
};
function painotettu(r: R, xs: LeffaVihje[], tavoite: 1 | 2 | 3): LeffaVihje[] {
  // Painotettu satunnaisjärjestys (Efraimidis–Spirakis).
  return xs.map((c) => ({ c, k: Math.pow(r(), 1 / PAINOT[tavoite][c[0]]) })).sort((x, y) => y.k - x.k).map((x) => x.c);
}
function luoPulma(r: R, tavoite: 1 | 2 | 3): { ratkaisu: number[]; vihjeet: LeffaVihje[] } | null {
  const ratkaisu = sekoita(r, [0, 1, 2, 3, 4]);
  let ehdokkaat = painotettu(r, todetVihjeet(ratkaisu), tavoite);
  // Keskipaikka-vihje (tyyppi 0) tekee pulmasta helpon: haasteeseen ei lainkaan.
  if (tavoite === 3) ehdokkaat = ehdokkaat.filter((c) => c[0] !== 0);
  const v: LeffaVihje[] = [];
  for (const c of ehdokkaat) {
    v.push(c);
    if (ratkaisut(v).length === 1) break;
  }
  if (ratkaisut(v).length !== 1) return null;
  // Minimointi satunnaisessa järjestyksessä: poista vihje, jos yksikäsitteisyys säilyy.
  for (const c of sekoita(r, v.slice())) {
    const ilman = v.filter((x) => x !== c);
    if (ratkaisut(ilman).length === 1) v.splice(v.indexOf(c), 1);
  }
  if (v.length < 3 || v.length > 6) return null;
  // Näyttöjärjestys satunnainen; symmetrisissä tyypeissä nimijärjestys satunnainen.
  const nayta = sekoita(r, v).map(([t, a, b]): LeffaVihje => (t >= 4 && r() < 0.5 ? [t, b, a] : [t, a, b]));
  return { ratkaisu, vihjeet: nayta };
}

function valitseNimet(r: R, kaytto: Map<string, number>, viimeisimmat: string[][]): LeffaPulma["nimet"] {
  // Vähiten käytetyt ensin (tasapelit satunnaisesti), eri alkukirjaimet, ei edellisten kolmen pulman nimiä.
  const tuoreet = new Set(viimeisimmat.slice(-3).flat());
  const naisia = r() < 0.5 ? 2 : 3;
  const kirjaimet = new Set<string>();
  const out: string[] = [];
  for (const [pool, n] of sekoita(r, [[NAISET, naisia], [MIEHET, 5 - naisia]] as [string[], number][])) {
    const jono = sekoita(r, pool).sort((x, y) => (kaytto.get(x) ?? 0) - (kaytto.get(y) ?? 0));
    let otettu = 0;
    for (const x of [...jono.filter((x) => !tuoreet.has(x)), ...jono.filter((x) => tuoreet.has(x))]) {
      if (otettu === n) break;
      if (kirjaimet.has(x[0])) continue;
      kirjaimet.add(x[0]);
      out.push(x);
      otettu++;
    }
  }
  const nimet = sekoita(r, out) as LeffaPulma["nimet"];
  for (const x of nimet) kaytto.set(x, (kaytto.get(x) ?? 0) + 1);
  return nimet;
}

export function generoi(paivia = PAIVIA): LeffaPulma[] {
  const out: LeffaPulma[] = [];
  const kanoniset = new Set<string>();
  const jonot = new Map<string, number[]>(); // tyyppijono → pulmaindeksit
  const kaytto = new Map<string, number>();
  const viimeisimmat: string[][] = [];
  for (let d = 0; d < paivia; d++) {
    const r = rng(SIEMEN * 31 + d * 7919);
    for (const tavoite of [1, 2, 3] as const) {
      const i = out.length;
      let pulma: { ratkaisu: number[]; vihjeet: LeffaVihje[] } | null = null;
      for (let yritys = 0; yritys < 20000; yritys++) {
        const p = luoPulma(r, tavoite);
        if (!p || vaikeus(p.vihjeet) !== tavoite) continue;
        if (kanoniset.has(kanoninen(p.vihjeet))) continue;
        const jono = jonot.get(tyyppijono(p.vihjeet)) ?? [];
        if (jono.length >= MAX_TYYPPIJONO || jono.some((j) => i - j < 21)) continue;
        pulma = p;
        break;
      }
      if (process.env.DEBUG) console.log(d, tavoite, Date.now());
      if (!pulma) throw new Error(`Päivä ${d + 1}, vaikeus ${tavoite}: ei löytynyt pulmaa`);
      kanoniset.add(kanoninen(pulma.vihjeet));
      jonot.set(tyyppijono(pulma.vihjeet), [...(jonot.get(tyyppijono(pulma.vihjeet)) ?? []), i]);
      const nimet = valitseNimet(r, kaytto, viimeisimmat);
      viimeisimmat.push(nimet);
      out.push({
        id: `l-${String(i + 1).padStart(3, "0")}`,
        nimet,
        ratkaisu: pulma.ratkaisu as LeffaPulma["ratkaisu"],
        vihjeet: pulma.vihjeet,
        vaikeus: tavoite,
      });
    }
  }
  return out;
}

function kirjoita(pulmat: LeffaPulma[]) {
  const rivi = (p: LeffaPulma) =>
    `  { id: ${JSON.stringify(p.id)}, vaikeus: ${p.vaikeus}, nimet: ${JSON.stringify(p.nimet)}, ratkaisu: ${JSON.stringify(p.ratkaisu)}, vihjeet: ${JSON.stringify(p.vihjeet)} },`;
  const teksti = `// Älypelit 1.0 — Leffailta (Kuka istuu missä?): ${pulmat.length} pulmaa = ${pulmat.length / 3} päivää.
// GENEROITU: node scripts/run-ts.cjs scripts/alypelit-leffailta.ts --kirjoita (siemen ${SIEMEN}). Älä muokkaa käsin.
// Järjestys on pysyvä: indeksit 3d, 3d+1, 3d+2 ovat päivän d alkulämmittely (1), pähkinä (2) ja haaste (3).
// Jokainen pulma on tarkistettu kaikkia 120 järjestystä vasten (täsmälleen yksi ratkaisu) ja vihjejoukko on minimaalinen.
// Vihjetyypit: ks. lib/alypelit/tyypit.ts (LeffaVihje). Tyypissä 0 ja 1 b = a. Nimien genetiivi on aina nimi + "n".
import type { LeffaPulma } from "../tyypit";

export const LEFFAPULMAT: LeffaPulma[] = [
${pulmat.map(rivi).join("\n")}
];
`;
  writeFileSync(TIEDOSTO, teksti);
  console.log(`Kirjoitettu ${TIEDOSTO} (${pulmat.length} pulmaa)`);
}

/* ───────── Tarkistus ja raportti ───────── */
export function tarkista(pulmat: LeffaPulma[]): string[] {
  const virheet: string[] = [];
  const v = (s: string) => virheet.push(s);
  if (pulmat.length < 270) v(`Pulmia ${pulmat.length} < 270 (90 päivää)`);
  if (pulmat.length % 3) v(`Pulmien määrä ${pulmat.length} ei ole jaollinen kolmella`);
  const idt = new Set<string>();
  const kanoniset = new Map<string, string>();
  const jonot = new Map<string, number[]>();
  pulmat.forEach((p, i) => {
    const tunnus = p.id;
    if (p.id !== `l-${String(i + 1).padStart(3, "0")}`) v(`${tunnus}: id ei vastaa indeksiä ${i}`);
    if (idt.has(p.id)) v(`${tunnus}: id kahdesti`);
    idt.add(p.id);
    if (p.vaikeus !== ((i % 3) + 1)) v(`${tunnus}: vaikeus ${p.vaikeus}, päivän paikalla ${i % 3} pitää olla ${(i % 3) + 1}`);
    // Nimet
    if (p.nimet.length !== 5 || new Set(p.nimet).size !== 5) v(`${tunnus}: nimiä ei ole viisi eri`);
    if (new Set(p.nimet.map((n) => n[0])).size !== 5) v(`${tunnus}: sama alkukirjain kahdesti (${p.nimet.join(", ")})`);
    for (const n of p.nimet) {
      if (!genetiiviOk(n)) v(`${tunnus}: nimen ${n} genetiivi ei ole ${n}n`);
      if (!SUKUPUOLI.has(n)) v(`${tunnus}: nimi ${n} ei ole nimilistalla`);
    }
    const sp = new Set(p.nimet.map((n) => SUKUPUOLI.get(n)));
    if (sp.size !== 2) v(`${tunnus}: sukupuolet eivät ole sekaisin`);
    // Ratkaisu
    if ([...p.ratkaisu].sort().join("") !== "01234") v(`${tunnus}: ratkaisu ei ole järjestys`);
    // Vihjeet
    if (p.vihjeet.length < 3 || p.vihjeet.length > 6) v(`${tunnus}: ${p.vihjeet.length} vihjettä (3–6)`);
    const pa = paikat(p.ratkaisu);
    const avaimet = new Set<string>();
    for (const c of p.vihjeet) {
      const [t, a, b] = c;
      if (![0, 1, 2, 3, 4, 5, 6].includes(t) || a < 0 || a > 4 || b < 0 || b > 4) v(`${tunnus}: viallinen vihje ${JSON.stringify(c)}`);
      if (t >= 2 && a === b) v(`${tunnus}: vihjeessä ${JSON.stringify(c)} a = b`);
      if (!tosi(c, pa)) v(`${tunnus}: vihje ${JSON.stringify(c)} ei ole tosi ratkaisussa`);
      const avain = t <= 1 ? `${t}${a}` : t >= 4 ? `${t}${Math.min(a, b)}${Math.max(a, b)}` : `${t}${a}${b}`;
      if (avaimet.has(avain)) v(`${tunnus}: sama vihje kahdesti`);
      avaimet.add(avain);
    }
    const rr = ratkaisut(p.vihjeet);
    if (rr.length !== 1) v(`${tunnus}: ${rr.length} ratkaisua 120:stä`);
    else if (rr[0].join("") !== p.ratkaisu.join("")) v(`${tunnus}: ainoa ratkaisu ei ole merkitty ratkaisu`);
    p.vihjeet.forEach((c, k) => {
      const ilman = p.vihjeet.filter((_, j) => j !== k);
      if (ratkaisut(ilman).length === 1) v(`${tunnus}: vihje ${k + 1} ${JSON.stringify(c)} on tarpeeton (ei minimaalinen)`);
    });
    const mitattu = vaikeus(p.vihjeet);
    if (mitattu !== p.vaikeus) v(`${tunnus}: merkitty vaikeus ${p.vaikeus}, mittari ${mitattu}`);
    // Rakenteet
    const k = kanoninen(p.vihjeet);
    if (kanoniset.has(k)) v(`${tunnus}: sama vihjerakenne kuin ${kanoniset.get(k)}`);
    kanoniset.set(k, p.id);
    const j = tyyppijono(p.vihjeet);
    const aiemmat = jonot.get(j) ?? [];
    if (aiemmat.some((x) => i - x < 21)) v(`${tunnus}: tyyppijono ${j} toistuu saman viikon sisällä`);
    jonot.set(j, [...aiemmat, i]);
  });
  for (const [j, is] of jonot) if (is.length > MAX_TYYPPIJONO) v(`Tyyppijono ${j} esiintyy ${is.length} kertaa (> ${MAX_TYYPPIJONO})`);
  return virheet;
}

function raportti(pulmat: LeffaPulma[]) {
  const tyypit = ["keskellä", "päässä", "heti vasemmalla", "jossain vasemmalla", "yksi välissä", "vierekkäin", "ei vierekkäin"];
  console.log(`\nPulmia ${pulmat.length} = ${pulmat.length / 3} päivää.`);
  for (const d of [1, 2, 3] as const) {
    const ps = pulmat.filter((p) => p.vaikeus === d).map((p) => ({ n: p.vihjeet.length, ...pisteet(p.vihjeet) }));
    const ka = (f: (x: (typeof ps)[number]) => number) => (ps.reduce((s, x) => s + f(x), 0) / ps.length).toFixed(2);
    const jakauma = (f: (x: (typeof ps)[number]) => number) => {
      const m = new Map<number, number>();
      for (const x of ps) m.set(f(x), (m.get(f(x)) ?? 0) + 1);
      return [...m].sort((a, b) => a[0] - b[0]).map(([k, n]) => `${k}:${n}`).join(" ");
    };
    console.log(`Vaikeus ${d} (${ps.length} kpl): vihjeitä ka ${ka((x) => x.n)} [${jakauma((x) => x.n)}], epäsuoria ka ${ka((x) => x.epasuorat)}, ` +
      `karsintakierroksia ka ${ka((x) => x.kierrokset)}, hakuaskelia ka ${ka((x) => x.haku)}, pisteet [${jakauma((x) => x.pisteet)}]`);
  }
  const tyyppimaara = new Map<number, number>();
  for (const p of pulmat) for (const c of p.vihjeet) tyyppimaara.set(c[0], (tyyppimaara.get(c[0]) ?? 0) + 1);
  console.log("Vihjetyypit: " + [...tyyppimaara].sort((a, b) => a[0] - b[0]).map(([t, n]) => `${t} ${tyypit[t]} ${n}`).join(" · "));
  const jonot = new Map<string, number>();
  const multi = new Map<string, number>();
  for (const p of pulmat) {
    jonot.set(tyyppijono(p.vihjeet), (jonot.get(tyyppijono(p.vihjeet)) ?? 0) + 1);
    const m = p.vihjeet.map((c) => c[0]).sort().join("");
    multi.set(m, (multi.get(m) ?? 0) + 1);
  }
  const hist = (m: Map<string, number>) => {
    const h = new Map<number, number>();
    for (const n of m.values()) h.set(n, (h.get(n) ?? 0) + 1);
    return [...h].sort((a, b) => a[0] - b[0]).map(([k, n]) => `${n} rakennetta × ${k}`).join(", ");
  };
  console.log(`Tyyppijonot (tyypit samoilla paikoilla): ${jonot.size} eri; toistuvuus: ${hist(jonot)}`);
  console.log(`Tyyppijoukot (järjestyksestä riippumatta): ${multi.size} eri; yleisimmät: ` +
    [...multi].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k}×${n}`).join(", "));
  console.log(`Kanoniset rakenteet (tyypit + nimikuvio): ${new Set(pulmat.map((p) => kanoninen(p.vihjeet))).size} eri / ${pulmat.length}`);
  const kaytto = new Map<string, number>();
  for (const p of pulmat) for (const n of p.nimet) kaytto.set(n, (kaytto.get(n) ?? 0) + 1);
  const arvot = [...kaytto.values()];
  console.log(`Nimiä käytössä ${kaytto.size}, kukin ${Math.min(...arvot)}–${Math.max(...arvot)} kertaa.`);
}

(async () => {
  let pulmat: LeffaPulma[];
  if (process.argv.includes("--jakauma")) {
    for (const t of [1, 2, 3] as const) {
      const r = rng(t);
      const h = new Map<string, number>();
      for (let k = 0; k < 600; k++) {
        const p = luoPulma(r, t);
        if (!p) continue;
        const m = pisteet(p.vihjeet);
        const a = `h${Math.min(m.haku, 9)} p${m.pisteet}`;
        h.set(a, (h.get(a) ?? 0) + 1);
      }
      console.log(t, [...h].sort().map(([a, n]) => `${a}:${n}`).join("  "));
    }
    return;
  }
  if (process.argv.includes("--kirjoita")) {
    pulmat = generoi();
    kirjoita(pulmat);
  } else {
    pulmat = (await import("../lib/alypelit/sisalto/leffailta")).LEFFAPULMAT;
  }
  const virheet = tarkista(pulmat);
  raportti(pulmat);
  if (virheet.length) {
    console.log(`\n✗ ${virheet.length} virhettä:`);
    for (const x of virheet.slice(0, 50)) console.log("  ✗ " + x);
    process.exit(1);
  }
  console.log("\n✓ Kaikki Leffailta-tarkistukset läpi.");
})();
