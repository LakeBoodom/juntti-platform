// KELIKAMERA – ARVAA PAIKKA (CC-brief 11.12.2026, Kelikamera 1.5 Heikki 16.12.2026). Selaimen ja palvelimen yhteiset vakiot,
// kierroksen muoto, arvausten tulkinta, pisteet, tallenne ja jakoteksti.
//   - 1.5: aloitus 1 000 p ja kolme yritystä. Viisi vihjettä (tie, kaksi kohdekohtaista, maakunta, alkukirjain) avataan
//     vapaasti missä järjestyksessä tahansa hintaa vastaan; vihje ei vie yritystä. Väärä arvaus −150 p ja yksi yritys.
//   - Arvaus on kunta tai kohteen lisänimi (Ruka → Kuusamo). Oikein, jos kunta = vastaus tai nimi on kohteen hyväksytyissä.
//   - Väärästä arvauksesta etäisyys ja suunta arvatun kunnan keskipisteestä (lib/kelikamera/kunnat.json) kameraan.
// Ei tuo kunnat.jsonia: selain saa hakulistan propsina.

import { haversineKm } from "../duel";
import { taita } from "../vihjepeli/arvonta";
import { suunta8, suuntaAsteet } from "../vihjepeli/palaute/etaisyys";
import type { Kohde, Suunta } from "../vihjepeli/tyypit";

export const KK_NIMI = "Kelikamera";
export const KK_SIVU = "/peli/kelikamera";
export const KK_KOTI = { href: "/peli/karttapelit", nimi: "Karttapelit", linkki: "Kaikki karttapelit" };
/** Julkaisupäivä: etusivun ja hubin rivit syttyvät, sivukartta ja hakukoneet avautuvat (Heikki 16.12.2026 ilta:
 *  1.5-malli valmis, julkaisu to 17.12.2026 Keilaniemellä, Forssa ti 22.12.). */
export const KK_JULKAISU = "2026-12-17";
/** Tahti (Heikki 14.12.2026): uusi kamera tiistaisin ja torstaisin, jotta kuvat riittävät ja pysyvät hyvinä. Uusin kuva on
 *  pelattavissa seuraavaan asti. Päivät viikonpäivänumeroina (0 = su). */
export const KK_VIIKONPAIVAT = [2, 4];
/** Arkisto avautuu 31.12.2026; aina kymmenen edellistä kameraa pelattavissa (Heikki 31.12.2026, ennen kahdeksan). */
export const KK_ARKISTO = "2026-12-31";
export const KK_ARKISTO_KPL = 10;
export const siirraPaivaa = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const onJulkaisupaiva = (iso: string) => KK_VIIKONPAIVAT.includes(new Date(`${iso}T12:00:00Z`).getUTCDay());
/** Viimeisin julkaisupäivä, joka on viimeistään iso. */
export function uusinJulkaisu(iso: string): string {
  let d = iso;
  while (!onJulkaisupaiva(d)) d = siirraPaivaa(d, -1);
  return d;
}
export const edellinenJulkaisu = (iso: string) => uusinJulkaisu(siirraPaivaa(iso, -1));
/** Ensimmäinen julkaisupäivä iso-päivän jälkeen. */
export function seuraavaJulkaisu(iso: string): string {
  let d = siirraPaivaa(iso, 1);
  while (!onJulkaisupaiva(d)) d = siirraPaivaa(d, 1);
  return d;
}
/** "tiistaina 22.12." – seuraavan kameran päivä tulosnäkymään (paikka pysyy yllätyksenä, Heikki 16.12.2026). */
export function seuraavaKameraTeksti(tanaan: string): string {
  const d = seuraavaJulkaisu(tanaan);
  const vp = ["sunnuntaina", "maanantaina", "tiistaina", "keskiviikkona", "torstaina", "perjantaina", "lauantaina"][new Date(`${d}T12:00:00Z`).getUTCDay()];
  return `${vp} ${Number(d.slice(8, 10))}.${Number(d.slice(5, 7))}.`;
}
/** Arkiston vanhin julkaisupäivä, kun tänään on tanaan (ei ennen pelin julkaisua). */
export function arkistonAlku(tanaan: string): string {
  let d = uusinJulkaisu(tanaan);
  for (let i = 0; i < KK_ARKISTO_KPL; i++) d = edellinenJulkaisu(d);
  return d < KK_JULKAISU ? KK_JULKAISU : d;
}
/** Onko pvm arkistossa, kun tänään on tanaan. Uusin kamera ei ole arkistoa. */
export const arkistossa = (pvm: string, tanaan: string) =>
  tanaan >= KK_ARKISTO && onJulkaisupaiva(pvm) && pvm < uusinJulkaisu(tanaan) && pvm >= arkistonAlku(tanaan);
/** Jaettu kierros (?pvm=) aukeaa myöhemminkin (Kelikamera 1.6, Heikki 17.12.2026): mikä tahansa julkaistu, jo vaihtunut
 *  kamera. Arkistolista näyttää silti vain kymmenen edellistä. Tulevat päivät eivät aukea. */
export const jaettuKierros = (pvm: string, tanaan: string) =>
  pvm >= KK_JULKAISU && onJulkaisupaiva(pvm) && pvm < uusinJulkaisu(tanaan);
/** Kelikamera 1.5:n jakolinkit olivat muotoa /peli/kelikamera?j=<tunnus> ilman päivää. 1.5 ehti jakaa vain avauskierroksen
 *  (17.12.2026), ja 1.6 lisää jakoon aina ?pvm=. Siksi ?j= ilman ?pvm=:ää avaa avauskierroksen (Heikki 17.12.2026). */
export const KK_15_KIERROS = "2026-12-17";
/** Kierroksen pysyvä jakolinkki: päivä osoitteessa, jotta WhatsAppin välimuisti ei näytä toisen kierroksen kuvaa. */
export const kierrosLinkki = (iso: string) => `${KK_SIVU}?pvm=${iso}`;
export const KK_LAHDE = "Kuva: Fintraffic / digitraffic.fi, CC BY 4.0";

// ── 1.5: pisteet, yritykset ja vihjeet ───────────────────
/** Sääntöversio (tallenne, tilasto). null/puuttuu = vanha kuuden yrityksen malli. */
export const KK_SAANTO = 2;
export const KK_ALKUPISTEET = 1000;
export const KK_YRITYKSET = 3;
export const KK_VIRHE = 150;
export type KkVihjeId = "tie" | "k1" | "k2" | "maakunta" | "alkukirjain";
export const KK_VIHJEET: { id: KkVihjeId; hinta: number }[] = [
  { id: "tie", hinta: 80 }, { id: "k1", hinta: 100 }, { id: "k2", hinta: 120 }, { id: "maakunta", hinta: 150 }, { id: "alkukirjain", hinta: 200 },
];
export const vihjeenHinta = (id: KkVihjeId) => KK_VIHJEET.find((v) => v.id === id)?.hinta ?? 0;
export type KkVihje = { id: KkVihjeId; aihe: string; hinta: number; teksti: string };

/** Viisi vihjettä napeiksi (aihe ja hinta näkyvät ennen avaamista). Alkukirjain johdetaan kunnan nimestä. */
/* VIHJESÄÄNTÖ (Heikki 16.12.2026). Kohdevihjeet k1 (100 p) ja k2 (120 p) ovat halvempia kuin Maakunta ja Alkukirjain, joten
   kumpikaan ei saa yksin paljastaa kuntaa: ei kunnan nimeä tai sen osaa, ei yleisesti tunnettuja tunnusmerkkejä (Särkänniemi,
   Olavinlinna, Aurajoki…), tievihjeessä vain numero (ei Kehä I, Länsiväylä). Napin aihe näkyy ilmaiseksi: neutraali aihe.
   Suuret kaupungit (yli 100 000 asukasta) selvästi vaikeampia: vihjeen pitää sopia vähintään viiteen kuntaan eri
   maakunnissa (ei "yli 300 000 asukasta", ei raitiovaunua, ei suurinta lentoasemaa). Pienellä paikkakunnalla vihje saa olla
   tarkempi. Vihjeet ovat taulussa vihjepeli_vihjeet (aihe kelikamera, taso 1 = tie, 2 = k1, 3 = k2). */
export function vihjeet(k: Pick<KkKierros, "oikea" | "vihjeet">): KkVihje[] {
  const [tie, k1, k2] = k.vihjeet;
  const teksti: Record<KkVihjeId, { aihe: string; teksti: string }> = {
    tie: { aihe: tie.aihe ?? "Tie", teksti: tie.teksti },
    k1: { aihe: k1.aihe ?? "Paikka", teksti: k1.teksti },
    k2: { aihe: k2.aihe ?? "Paikka", teksti: k2.teksti },
    maakunta: { aihe: "Maakunta", teksti: `Maakunta on ${k.oikea.maakunta}.` },
    alkukirjain: { aihe: "Alkukirjain", teksti: `Kunnan nimi alkaa kirjaimella ${k.oikea.kunta.charAt(0).toLocaleUpperCase("fi")}.` },
  };
  return KK_VIHJEET.map((v) => ({ ...v, ...teksti[v.id] }));
}

export type KkLoppu = "ratkaistu" | "yritykset" | "luovutus";
/** Kierroksen tila selaimessa (avain = julkaisupäivä). arvaukset = paikkojen nimet järjestyksessä, viimeinen voi olla oikea. */
export type KkTila = {
  kohde: string;
  saanto: number;
  avatut: KkVihjeId[];
  arvaukset: string[];
  loppu: KkLoppu | null;
  /** Tilastoon kirjattu: aloitus ja lopputulos (tuplakirjausten esto päivityksen ja paluun yli). */
  aloitettu?: boolean;
  kirjattu?: boolean;
  arkisto?: boolean;
};
export const uusiTila = (kohde: string, arkisto = false): KkTila => ({ kohde, saanto: KK_SAANTO, avatut: [], arvaukset: [], loppu: null, ...(arkisto ? { arkisto } : {}) });

/** Jäljellä oleva pistesaalis. vaarat = väärien arvausten määrä. Ratkaisematon lopetus = 0. */
export function kkPisteet(t: Pick<KkTila, "avatut" | "loppu">, vaarat: number): number {
  if (t.loppu && t.loppu !== "ratkaistu") return 0;
  return Math.max(0, KK_ALKUPISTEET - t.avatut.reduce((a, id) => a + vihjeenHinta(id), 0) - KK_VIRHE * vaarat);
}

export const KK_TALLENNE = "tn-kk15-";
export const tallenneAvain = (iso: string) => `${KK_TALLENNE}${iso}`;
const VIHJE_IDT = new Set<string>(KK_VIHJEET.map((v) => v.id));
export function lueTila(iso: string): KkTila | null {
  try {
    const v = JSON.parse(localStorage.getItem(tallenneAvain(iso)) ?? "null");
    const ok = v && typeof v.kohde === "string" && v.saanto === KK_SAANTO && Array.isArray(v.avatut) && v.avatut.every((x: unknown) => typeof x === "string" && VIHJE_IDT.has(x)) &&
      Array.isArray(v.arvaukset) && v.arvaukset.length <= KK_YRITYKSET && v.arvaukset.every((x: unknown) => typeof x === "string") &&
      (v.loppu === null || ["ratkaistu", "yritykset", "luovutus"].includes(v.loppu));
    return ok ? (v as KkTila) : null;
  } catch {
    return null;
  }
}
export function tallennaTila(iso: string, t: KkTila) {
  try {
    localStorage.setItem(tallenneAvain(iso), JSON.stringify(t));
  } catch {
    // ei tallennusta selaimeen
  }
}
/** Vanhan mallin (kuusi yritystä) tulos: luetaan vain arkistorivin merkintään, ei muuteta. */
export type KkVanhaTulos = { kohde: string; arvaukset: string[]; ratkesi: boolean };
export function lueVanhaTulos(iso: string): KkVanhaTulos | null {
  try {
    const v = JSON.parse(localStorage.getItem(`tn-kk-${iso}`) ?? "null");
    return v && typeof v.kohde === "string" && typeof v.ratkesi === "boolean" && Array.isArray(v.arvaukset) ? (v as KkVanhaTulos) : null;
  } catch {
    return null;
  }
}

/** Hakulistan paikka: kunta tai lisänimi. id = nimi; kunta = kunta, johon nimi kuuluu (etäisyys lasketaan siitä). */
export type KkPaikka = Kohde & { kunta: string; lat: number; lon: number };

/** Kierros palvelimelta pelinäkymälle. */
export type KkKierros = {
  iso: string;
  /** "17.12." */
  paiva: string;
  kohde: string;
  ryhma: "A" | "B";
  teema: string | null;
  oikea: {
    kunta: string;
    /** Tunnettu paikannimi (Kilpisjärvi), tulosnäkymässä kunnan yläpuolella isona; null = kunta. */
    paikka: string | null;
    maakunta: string;
    /** Kameran sijainti. */
    lat: number;
    lon: number;
    /** Lyhyt kuvaus paikasta; null, jos kannassa on vain "Kunta, Maakunta." (toistaisi kortin nimen ja maakuntarivin). */
    kuvaus: string | null;
    vaakuna: string | null;
    /** Kaupunkisivu, jos kunnalla on sellainen. */
    kaupunki: { href: string; elatiivi: string } | null;
    /** Julkaistu kaupunkivisa ("Pelaa Espoo-visa →"); null = ei nappia. */
    kaupunkivisa: { href: string; nimi: string } | null;
    /** Tie kameran nimestä ("valtatie 21"), näytetään tulosnäkymässä. */
    tie: string | null;
  };
  /** Kohteen hyväksytyt lisänimet (Kilpisjärvi). */
  hyvaksytyt: string[];
  /** Vihjeet 1–3 (vihjepeli_vihjeet, vain tarkistetut): tie ja kaksi kohdekohtaista, aihe = napin otsikko. */
  vihjeet: [KkTekstiVihje, KkTekstiVihje, KkTekstiVihje];
  /** rivi = 288 × 216 -kopio hubin riviin. */
  kuva: { src: string; rivi: string; leveys: number; korkeus: number; kuvattu: string | null };
  paikat: KkPaikka[];
  /** Arkiston kamera: kirjataan tilastoon erikseen (paivan_kohde = false). */
  vanha?: boolean;
};
export type KkTekstiVihje = { teksti: string; aihe: string | null };

/** Arkistorivin kortti. nimi näytetään vasta, kun päivä on pelattu. */
export type KkArkistoPaiva = { iso: string; paiva: string; uusin: boolean; href: string; kuva: string; kohde: string; nimi: string };

/** Arvaus tekstistä: paikka, jonka nimi on täsmälleen sama vertailumuodossa (Tšekki = Tsekki kuten Mikä maa?). */
export function tunnistaPaikka(paikat: KkPaikka[], teksti: string): KkPaikka | null {
  const t = taita(teksti);
  return t ? paikat.find((p) => taita(p.nimi) === t) ?? null : null;
}

export const onOikein = (k: Pick<KkKierros, "oikea" | "hyvaksytyt">, p: KkPaikka) =>
  p.nimi === k.oikea.kunta || k.hyvaksytyt.some((h) => taita(h) === taita(p.nimi));

/** Suunta illatiivissa: "312 km koilliseen". */
export const SUUNTAAN: Record<Suunta, string> = {
  pohjoinen: "pohjoiseen", koillinen: "koilliseen", "itä": "itään", kaakko: "kaakkoon",
  "etelä": "etelään", lounas: "lounaaseen", "länsi": "länteen", luode: "luoteeseen",
};

/** Etäisyys arvatun kunnan keskipisteestä kameraan, kymmeniin pyöristettynä (alle 10 km: 5 km tarkkuus ei ole tarpeen). */
export function palaute(p: Pick<KkPaikka, "lat" | "lon">, oikea: { lat: number; lon: number }): { km: number; suunta: Suunta } {
  const km = haversineKm(p, oikea);
  return { km: km < 10 ? Math.max(1, Math.round(km)) : Math.round(km / 10) * 10, suunta: suunta8(suuntaAsteet(p, oikea)) };
}

// ── Jako (Kelikamera 1.6, Heikki 17.12.2026) ─────────────────
/** Hakutulos ja jakokortti. Pelin nimi pysyy Kelikamerana; kelikamerapeli on hakusana. */
export const KK_SEO_OTSIKKO = "Kelikamerapeli – Tunnistatko paikan?";
export const KK_SEO_KUVAUS = "Tunnistatko, missä päin Suomea kelikameran kuva on otettu? Kolme arvausta ja viisi vihjettä. Uusi paikka tiistaisin ja torstaisin.";
export const KK_OG_KUVAUS = "Kolme arvausta, viisi vihjettä ja 1\u00a0000 pistettä pelissä.";
/** Saateviesti ilman tulosta (linkki omalle rivilleen). */
export const KK_JAKO_PERUS = "Montako vihjettä tarvitset? 👀";
/** Saateviesti tuloksen kanssa: täydet pisteet, nolla ja muut omilla lauseillaan. */
export function kkTuloslause(pisteet: number): string {
  if (pisteet >= KK_ALKUPISTEET) return "Sain täydet 1\u00a0000 pistettä! Tunnistatko sinäkin?";
  if (pisteet <= 0) return "Tämä jäi minulta ratkaisematta. Tunnistatko paikan?";
  return `Sain ${String(pisteet).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")} pistettä. Pystytkö parempaan?`;
}

/* ── Banneri (Heikki 23.12.2026) ────────────────────────────────────────────────────────────────────────── */
/** Virallisten kelikameroiden määrä, "yli 750": liikennetilanne.fintraffic.fi/kelikamerat (luettu 23.12.2026). */
export const KK_KAMEROITA = 750;
export type KkKylttikohde = { kohde: string; vastaus_kunta: string; hyvaksytyt: string[] };
/** Bannerin kaksi muuta kylttiä: aktiivisten kohteiden kuntia, ei koskaan oikea kunta eikä sen hyväksytty nimi. Sama pari
 *  koko kierroksen ajan (siemen = kierroksen päivä). null = kahta nimeä ei löydy. */
export function kylttipaikat(kohteet: KkKylttikohde[], oikea: KkKylttikohde, siemen: string): [string, string] | null {
  const kielletyt = new Set([oikea.vastaus_kunta, ...oikea.hyvaksytyt].map(taita));
  const nimet = [...new Set(kohteet.filter((k) => ![k.vastaus_kunta, ...k.hyvaksytyt].some((n) => kielletyt.has(taita(n)))).map((k) => k.vastaus_kunta))]
    .filter((n) => n.length <= 12);
  const arvo = (n: string) => { let h = 2166136261; for (const c of `${siemen}|${n}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return Math.imul(h, 2246822519) >>> 0; };
  const [a, b] = nimet.sort((x, y) => arvo(x) - arvo(y) || x.localeCompare(y, "fi"));
  return a && b ? [a, b] : null;
}
