// KUMPI? 2.0 — laatuportti (brief A5). Puhdas: data → raportti. Ajetaan skriptillä scripts/kumpi-laatu.ts ja
// esikatselun rajapinnassa /api/kumpi/laatu (palvelimella service role -datalla; tuotannossa 404).

import { AIHEET, HARRY_POTTER, aiheTeemalle, seuraAihe, type Aihe } from "./aiheet";
import { ERAN_PAREJA, ERAN_TASOT, FLAG_VUODET, LUVUTTOMIA_VAHINTAAN, PELIN_PAREJA, YLEISVISAN_AIHE_MAKSIMI, aiheenVisat, nimenOsat, onRakenne, pelinPuutteet, teePeli, teemanPooli, tunnettuusluokka } from "./generate";
import { OSIA_ENINTAAN, aikarajaPitaa, faktaVuotaa, faktanArvo, nollapari, onFakta, pariSopii, samaaAlaa } from "./saannot";
import { KP_ATTR, MV_ATTR, SEURAT, type Teema } from "@/lib/kumpi/teemat";
import type { KEnt, KumpiData, KumpiKysymys } from "./tyypit";

/** Kysymyksen enimmäispituus (merkkiä) ja nimen pisimmän sanan enimmäispituus korttisäännön rajoissa:
 *  kysymys mahtuu 26 px:iin neljälle riville @320. Nimen pisin sana (Kristiinankaupunki 18) mahtuu kuvattomaan korttiin
 *  @320 noin 18 px:llä; sovitus pienentää tarvittaessa alle 20 px:n (KumpiPeli), joten nimi ei koskaan leikkaudu. */
export const MAX_KYSYMYS = 66;
export const MAX_SANA = 18;
/** Visakysymyksissä ei ole kuvia (kortti täysleveä), joten pisin sana saa olla pidempi: "Kristillisdemokraatit" (21)
 *  mahtuu @320 noin 17 px:llä. Sovitus pienentää tarvittaessa (KumpiPeli), ei leikkausta. */
export const MAX_SANA_VISA = 22;

export type AiheRaportti = {
  slug: string;
  nimi: string;
  pooli: number;
  pelit: number;
  /** Pelit, joissa on 15 paria ja viisi jokaisella tasolla. */
  taydet: number;
  /** Eri pareja yhteensä tasoittain: montako peliä riittää ilman toistoa. */
  eriPareja: Record<string, number>;
  /** Keskimäärin pelissä: eri kysymystyyppejä, saman kohteen toistoja, pareja ilman lukua. */
  tyyppeja: number;
  toistoja: number;
  luvuttomia: number;
  /** Saman kysymystyypin suurin määrä ja eri tyyppien pienin määrä yhdessä pelissä (ilman visakysymyksiä). */
  tyyppiaEnintaan: number;
  tyyppejaVahintaan: number;
  /** Pelit, joissa vuosi- tai kokokatto (KATOT) ylittyy. */
  vuosiYli: number;
  kokoYli: number;
  /** Helppo-erän parit, joissa jompikumpi kohde ei ole tunnettuusluokkaa 1. */
  helpotOudot: number;
  /** Erien 2 ja 3 parit, joissa jompikumpi kohde on harvinainen (tunnettuusluokka 3). */
  harvinaiset: number;
  /** Muita kuin lukukysymyksiä pelissä vähintään, ja pelit, joissa niitä on alle tavoitteen (7). */
  luvuttomiaVahintaan: number;
  luvuttomiaVajaa: number;
  /** Osa-aiheita pelissä vähintään ja enintään, ja pelit, joissa jostakin osa-aiheesta on vain yksi kysymys. */
  osia: [number, number];
  yksinaisia: number;
  /** Kaupungit: pelit, joissa on yli kolme asukaslukua. Yleisvisa: pelit, joissa on yli kaksi kysymystä samasta aiheesta. */
  asukasYli: number;
  aiheYli: number;
  /** Kymmenen esimerkkiparia luettavaksi. */
  esimerkit: string[];
  virheet: string[];
};

function arvo(e: KEnt, avain: string, teema: Teema): number | undefined {
  const [key, mod] = avain.split("@");
  if (mod === "seura" && teema.pooli.tapa === "seura") return e.s[teema.pooli.seura]?.[key];
  return e.v[key];
}

/** Visakysymyksen tarkistukset: lause, avainsana, nimien ja faktojen pituus, ei vastausvuotoa. */
function tarkistaVisa(q: KumpiKysymys): string[] {
  const v: string[] = [];
  const [a, b] = q.vaihtoehdot;
  const nimi = `visa: ${q.lause}`;
  if (!q.osat.avain) v.push(`avainsana puuttuu (${nimi})`);
  if (q.lause.length > MAX_KYSYMYS) v.push(`kysymys liian pitkä ${q.lause.length} (${nimi})`);
  // Kysymyksen ei tarvitse alkaa Kumpi-sanalla, kunhan valitaan kahdesta (Heikki 15.12.2026); listalause() taivuttaa muut
  // muotoon "…: A vai B?". Kysymysmerkki vaaditaan, jotta muoto pysyy kysymyksenä.
  if (!q.lause.trim().endsWith("?")) v.push(`ei pääty kysymysmerkkiin (${nimi})`);
  if (a.nimi === b.nimi) v.push(`sama nimi kahdesti (${nimi})`);
  for (const x of q.vaihtoehdot) {
    if (x.nimi.length > 30) v.push(`nimi liian pitkä: ${x.nimi}`);
    if (x.arvo.length > 28) v.push(`fakta liian pitkä: ${x.arvo}`);
    const pisin = Math.max(...x.nimi.split(/[\s\-–]+/).map((w) => w.length));
    if (pisin > MAX_SANA_VISA) v.push(`nimen sana liian pitkä: ${x.nimi}`);
  }
  const oikea = q.vaihtoehdot[q.oikea].nimi.toLowerCase();
  if (oikea.length > 3 && q.lause.toLowerCase().includes(oikea)) v.push(`vastaus vuotaa kysymyksestä (${nimi})`);
  return v;
}

export function tarkistaKysymys(q: KumpiKysymys, data: KumpiData, teema: Teema, ent: Map<string, KEnt>): string[] {
  if (q.attr === "visa") return tarkistaVisa(q);
  const v: string[] = [];
  const [a, b] = q.vaihtoehdot.map((x) => ent.get(x.id)!);
  const avain = q.pari.split("|")[0];
  const def = data.defs[q.attr];
  const nimi = `${q.attr}: ${a.nimi} – ${b.nimi}`;
  if (a.ihminen === b.ihminen) v.push(`same_as samassa kysymyksessä (${nimi})`);
  if (MV_ATTR.has(q.attr) && (a.paikka !== "mv" || b.paikka !== "mv")) v.push(`maalivahtisääntö (${nimi})`);
  if (KP_ATTR.has(q.attr) && (a.paikka !== "kp" || b.paikka !== "kp")) v.push(`kenttäpelaajasääntö (${nimi})`);
  if (!pariSopii(teema, q.attr, a, b)) v.push(`parisääntö (${nimi})`);
  if (onFakta(q.attr)) {
    const x = q.pari.split("|")[3];
    const [oikea, vaara] = q.oikea === 0 ? [a, b] : [b, a];
    const vaaranArvo = faktanArvo(q.attr, vaara);
    if (faktanArvo(q.attr, oikea) !== x) v.push(`väärä oikea vastaus (${nimi})`);
    if (vaaranArvo === null || vaaranArvo === x) v.push(`väärän vaihtoehdon tieto puuttuu tai on sama (${nimi})`);
    else if (faktaVuotaa(data, def, x, oikea, vaara)) v.push(`vastaus vuotaa nimestä (${nimi})`);
    if (!samaaAlaa(a, b)) v.push(`eri alaa (${nimi})`);
    if (/[{}]/.test(q.lause + q.fakta)) v.push(`täyttämätön paikkamerkki (${q.lause})`);
    for (const y of q.vaihtoehdot) {
      if (!y.arvo || !q.fakta.includes(y.arvo)) v.push(`tieto "${y.arvo}" puuttuu faktasta (${nimi}): ${q.fakta}`);
      if (y.arvo.length > 40) v.push(`tieto liian pitkä: ${y.arvo}`);
    }
  }
  if (def.mode === "numeric") {
    const va = arvo(a, avain, teema);
    const vb = arvo(b, avain, teema);
    if (va !== undefined && vb !== undefined && nollapari(q.attr, va, vb)) v.push(`nollapari (${nimi})`);
    if (va !== undefined && vb !== undefined && !aikarajaPitaa(teema, q.attr, va, vb)) v.push(`aikaraja (${nimi})`);
    if (va === undefined || vb === undefined) v.push(`arvo puuttuu (${nimi})`);
    else if (va === vb) v.push(`tasapeli (${nimi})`);
    else {
      const aVoittaa = def.winner === "low" ? va < vb : va > vb;
      const aOikea = q.kaanteinen ? !aVoittaa : aVoittaa;
      if ((aOikea ? 0 : 1) !== q.oikea) v.push(`väärä oikea vastaus (${nimi}${q.kaanteinen ? ", käänteinen" : ""})`);
      if (q.kaanteinen && !def.kaanteinen) v.push(`käänteinen ilman käänteistä lausetta (${nimi})`);
    }
  }
  if (def.mode === "flag") {
    const va = arvo(a, avain, teema);
    const vb = arvo(b, avain, teema);
    if (!((va === 1 && vb === 0) || (va === 0 && vb === 1))) v.push(`kyllä/ei-pari ei ole 1/0 (${nimi})`);
    const w = q.oikea === 0 ? a : b;
    if (FLAG_VUODET[q.attr] && !w.d[FLAG_VUODET[q.attr]]) v.push(`voittajalta puuttuu vuosiattribuutti (${nimi})`);
    const l = q.vaihtoehdot[1 - q.oikea];
    if (/^Ei voittanut|^Kyllä$|^Ei$/.test(l.arvo) || /^Kyllä$|^Ei$/.test(q.vaihtoehdot[q.oikea].arvo)) v.push(`kielletty arvorivi (${nimi})`);
  }
  // Arvo ja faktalause täsmäävät: kortin arvorivi esiintyy faktassa (numeeriset ja seurat).
  if (def.mode === "numeric") {
    const norm = (t: string) => t.replace(/[\s\u00a0]/g, "");
    for (const x of q.vaihtoehdot) if (!norm(q.fakta).includes(norm(x.arvo.replace(/^s\. /, "")))) v.push(`arvo "${x.arvo}" puuttuu faktasta (${nimi}): ${q.fakta}`);
  }
  // Kuvasääntö.
  if (!!q.vaihtoehdot[0].kuva !== !!q.vaihtoehdot[1].kuva) v.push(`kuvasääntö (${nimi})`);
  // Korttisäännön rajat.
  if (q.lause.length > MAX_KYSYMYS) v.push(`kysymys liian pitkä ${q.lause.length} (${q.lause})`);
  for (const x of q.vaihtoehdot) {
    const pisin = Math.max(...x.nimi.split(/[\s\-–]+/).map((s) => s.length));
    if (pisin > MAX_SANA) v.push(`nimen sana liian pitkä: ${x.nimi}`);
  }
  // Jokainen lukutyyppi on näyttötaulussa (mittarit.ts NAYTOT); ilman riviä paljastuksessa ei ole mittaria.
  if (def.mode === "numeric" && !q.mittari.sarja) v.push(`mittari puuttuu (${q.attr})`);
  // Vuosiluvussa ei tuhaterotinta.
  for (const x of q.vaihtoehdot) if (/^(1[0-9]|20) \d{2}$/.test(x.arvo)) v.push(`vuosiluku erottimella "${x.arvo}"`);
  if (!q.osat.avain) v.push(`avainsana puuttuu (${q.lause})`);
  return v;
}

/** Pelaa aiheesta `n` peliä eri siemenillä ja tarkistaa jokaisen parin. */
export function tarkistaAihe(data: KumpiData, aihe: Aihe, n = 60, siemen = "laatu"): { raportti: AiheRaportti; kysymykset: KumpiKysymys[] } {
  const ent = new Map([...data.entities, ...(data.aikamatkaTapahtumat ?? [])].map((e) => [e.id, e]));
  const teemat = new Map(aihe.osat.map((t) => [t.slug, t]));
  const kysymykset: KumpiKysymys[] = [];
  const virheet: string[] = [];
  const eri: Record<string, Set<string>> = Object.fromEntries(ERAN_TASOT.map((t) => [t, new Set<string>()]));
  let taydet = 0, tyyppeja = 0, toistoja = 0, luvuttomia = 0;
  let tyyppiaEnintaan = 0, tyyppejaVahintaan = Infinity, vuosiYli = 0, kokoYli = 0, helpotOudot = 0;
  let harvinaiset = 0, luvuttomiaVahintaan = Infinity, luvuttomiaVajaa = 0, osiaVahintaan = Infinity, osiaEnintaan = 0, yksinaisia = 0, asukasYli = 0, aiheYli = 0;
  const visanAvain = new Map(aiheenVisat(data, aihe).map((x) => [`visa|${x.id}`, x.avain]));
  const visanTeemat = new Map(aiheenVisat(data, aihe).map((x) => [`visa|${x.id}`, x.teemat]));
  for (let i = 0; i < n; i++) {
    const peli = teePeli(data, aihe, `${siemen}-${aihe.slug}-${i}`);
    if (peli.length === PELIN_PAREJA && peli.every((q, j) => q.vaikeus === ERAN_TASOT[Math.floor(j / ERAN_PAREJA)])) taydet++;
    if (new Set(peli.map((q) => q.pari)).size !== peli.length) virheet.push(`sama pari kahdesti pelissä ${i}`);
    peli.forEach((q) => eri[q.vaikeus].add(q.pari));
    tyyppeja += new Set(peli.map((q) => q.attr)).size;
    const idt = peli.flatMap((q) => q.vaihtoehdot.map((v) => v.id));
    toistoja += idt.length - new Set(idt).size;
    luvuttomia += peli.filter((q) => q.arvoTyyppi !== "luku").length;
    const parit = peli.filter((q) => q.attr !== "visa");
    const maarat = new Map<string, number>();
    for (const q of parit) maarat.set(q.attr, (maarat.get(q.attr) ?? 0) + 1);
    tyyppiaEnintaan = Math.max(tyyppiaEnintaan, ...maarat.values());
    tyyppejaVahintaan = Math.min(tyyppejaVahintaan, maarat.size);
    const visat = peli.filter((q) => q.attr === "visa");
    const avaimet = visat.map((q) => visanAvain.get(q.pari)).filter(Boolean);
    if (new Set(avaimet).size !== avaimet.length) virheet.push(`sama kysymyslaji kahdesti pelissä ${i}: ${avaimet.join(", ")}`);
    const visaNimet = visat.flatMap((q) => [...new Set(q.vaihtoehdot.flatMap((v) => nimenOsat(v.nimi)))]);
    const muut = new Set(parit.flatMap((q) => q.vaihtoehdot.flatMap((v) => nimenOsat(ent.get(v.id)!.nimi))));
    const toistuva = visaNimet.find((n, j) => visaNimet.indexOf(n) !== j || muut.has(n));
    if (toistuva) virheet.push(`kohde "${toistuva}" kahdesti pelissä ${i}`);
    const p = pelinPuutteet(aihe, peli);
    if (p.vuosiYli) vuosiYli++;
    if (p.kokoYli) kokoYli++;
    if (p.asukasYli) asukasYli++;
    if (p.yksinaiset.length) yksinaisia++;
    luvuttomiaVahintaan = Math.min(luvuttomiaVahintaan, p.luvuttomia);
    if (p.luvuttomia < LUVUTTOMIA_VAHINTAAN) luvuttomiaVajaa++;
    osiaVahintaan = Math.min(osiaVahintaan, p.osia);
    osiaEnintaan = Math.max(osiaEnintaan, p.osia);
    if (aihe.slug === "yleisvisa") {
      const aiheet = new Map<string, number>();
      for (const q of peli) {
        const a = q.attr === "visa" ? visanTeemat.get(q.pari)?.filter((t) => !t.startsWith("seura-")).map((t) => aiheTeemalle(t)?.slug).find((s) => s && s !== "yleisvisa") : aiheTeemalle(q.teema)?.slug;
        if (a) aiheet.set(a, (aiheet.get(a) ?? 0) + 1);
      }
      if (Math.max(...aiheet.values()) > YLEISVISAN_AIHE_MAKSIMI) aiheYli++;
    }
    harvinaiset += parit.filter((q) => q.vaikeus !== "helppo" && q.vaihtoehdot.some((v) => tunnettuusluokka(ent.get(v.id)!) > 2)).length;
    helpotOudot += parit.filter((q) => q.vaikeus === "helppo" && q.vaihtoehdot.some((v) => tunnettuusluokka(ent.get(v.id)!) > 1)).length;
    kysymykset.push(...peli);
  }
  for (const q of kysymykset) virheet.push(...tarkistaKysymys(q, data, teemat.get(q.teema) ?? aihe.osat[0], ent));
  if (onRakenne(aihe) && osiaEnintaan > OSIA_ENINTAAN) virheet.push(`osa-aiheita ${osiaEnintaan}`);
  // Esimerkit tasaisesti kysymystyypeistä: yksi kustakin, sitten toinen kierros.
  const jonot = new Map<string, KumpiKysymys[]>();
  for (const q of kysymykset) jonot.set(q.attr, [...(jonot.get(q.attr) ?? []), q]);
  const esimerkit: string[] = [];
  for (let k = 0; esimerkit.length < 10 && k < 10; k++) for (const jono of jonot.values()) {
    const q = jono[Math.floor((k * jono.length) / 10)];
    const rivi = `${q.lause} ${q.vaihtoehdot.map((y, j) => `${y.nimi} (${q.mittari.arvot[j] || "–"})${j === q.oikea ? " ✓" : ""}`).join(" – ")}`;
    if (esimerkit.length < 10 && !esimerkit.includes(rivi)) esimerkit.push(rivi);
  }
  const ka = (x: number) => Math.round((x / n) * 10) / 10;
  return {
    raportti: {
      slug: aihe.slug, nimi: aihe.nimi, pooli: aihe.osat.reduce((x, t) => x + teemanPooli(data, t).length, 0), pelit: n, taydet,
      eriPareja: Object.fromEntries(ERAN_TASOT.map((t) => [t, eri[t].size])),
      tyyppeja: ka(tyyppeja), toistoja: ka(toistoja), luvuttomia: ka(luvuttomia),
      tyyppiaEnintaan, tyyppejaVahintaan, vuosiYli, kokoYli, helpotOudot,
      harvinaiset, luvuttomiaVahintaan, luvuttomiaVajaa, osia: [osiaVahintaan, osiaEnintaan], yksinaisia, asukasYli, aiheYli, esimerkit, virheet: [...new Set(virheet)].slice(0, 30),
    },
    kysymykset,
  };
}

/** Kaikki pelattavat: 18 aihetta, Harry Potter ja 17 seuraa. */
export const KAIKKI_AIHEET = (): Aihe[] => [...AIHEET, HARRY_POTTER, ...SEURAT.map((s) => seuraAihe(s.slug)!)];

/** `osa`/`osia`: vain joka osia:s aihe, jotta esikatselun rajapinta ehtii vastata (skripti hakee osat rinnakkain). */
export function laatuportti(data: KumpiData, n = 60, osa = 0, osia = 1) {
  const tulokset = KAIKKI_AIHEET().filter((_, i) => i % osia === osa).map((a) => tarkistaAihe(data, a, n));
  // Otos raporttiin: yksi kysymys jokaisesta kysymystyypistä, jotta harvinaisetkin (kyllä/ei, seura) näkyvät.
  const otos: KumpiKysymys[] = [];
  const nahty = new Set<string>();
  for (const q of tulokset.flatMap((t) => t.kysymykset)) if (!nahty.has(q.attr)) { nahty.add(q.attr); otos.push(q); }
  return { aiheet: tulokset.map((t) => t.raportti), otos };
}
