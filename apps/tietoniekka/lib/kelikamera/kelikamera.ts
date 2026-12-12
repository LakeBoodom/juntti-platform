// KELIKAMERA – ARVAA PAIKKA (CC-brief 11.12.2026). Selaimen ja palvelimen yhteiset vakiot, kierroksen muoto,
// arvausten tulkinta, vihjeiden avautumisjärjestys, tallenne ja jakoteksti.
//   - Mekaniikka kuten Mikä maa?: kuusi yritystä, pisteet 6 → 1, jokainen väärä arvaus tai ohitus avaa vihjeen.
//   - Arvaus on kunta tai kohteen lisänimi (Ruka → Kuusamo). Oikein, jos kunta = vastaus tai nimi on kohteen hyväksytyissä.
//   - Väärästä arvauksesta etäisyys ja suunta arvatun kunnan keskipisteestä (lib/kelikamera/kunnat.json) kameraan.
// Ei tuo kunnat.jsonia: selain saa hakulistan propsina.

import { haversineKm } from "../duel";
import { taita } from "../vihjepeli/arvonta";
import { suunta8, suuntaAsteet } from "../vihjepeli/palaute/etaisyys";
import { ARVAUKSIA, type Kohde, type Suunta } from "../vihjepeli/tyypit";

export const KK_NIMI = "Kelikamera";
export const KK_SIVU = "/peli/kelikamera";
export const KK_KOTI = { href: "/peli/karttapelit", nimi: "Karttapelit", linkki: "Kaikki karttapelit" };
/** Julkaisupäivä: etusivun ja hubin rivit syttyvät, sivukartta ja hakukoneet avautuvat (brief: to 17.12.2026). */
export const KK_JULKAISU = "2026-12-17";
/** Arkisto (Heikki 12.12.2026): avautuu, kun kaksi viikkoa on täynnä; aina 14 edellistä päivää pelattavissa. */
export const KK_ARKISTO = "2026-12-31";
export const KK_ARKISTO_PV = 14;
export const siirraPaivaa = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** Onko pvm arkistossa, kun tänään on tanaan. */
export const arkistossa = (pvm: string, tanaan: string) =>
  tanaan >= KK_ARKISTO && pvm >= KK_JULKAISU && pvm < tanaan && pvm >= siirraPaivaa(tanaan, -KK_ARKISTO_PV);
export const KK_TALLENNE = "tn-kk-";
export const KK_LAHDE = "Kuva: Fintraffic / digitraffic.fi, CC BY 4.0";
/** Arvaus, joka ohitettiin (kuten Mikä maa?). */
export const OHITA = "-";
export { ARVAUKSIA };

/** Hakulistan paikka: kunta tai lisänimi. id = nimi; kunta = kunta, johon nimi kuuluu (etäisyys lasketaan siitä). */
export type KkPaikka = Kohde & { kunta: string; lat: number; lon: number };

export type KkVihje =
  | { tyyppi: "teksti"; teksti: string }
  | { tyyppi: "maakunta"; teksti: string }
  | { tyyppi: "vaakuna"; src: string; teksti: string }
  | { tyyppi: "alkukirjain"; teksti: string };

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
    /** Tie kameran nimestä ("valtatie 21"), näytetään tulosnäkymässä. */
    tie: string | null;
  };
  /** Kohteen hyväksytyt lisänimet (Kilpisjärvi). */
  hyvaksytyt: string[];
  /** Vihjeet 1–3 (vihjepeli_vihjeet, vain tarkistetut). */
  vihjeet: [string, string, string];
  /** rivi = 288 × 216 -kopio hubin riviin. */
  kuva: { src: string; rivi: string; leveys: number; korkeus: number; kuvattu: string | null };
  paikat: KkPaikka[];
  /** Arkiston päivä: ei kasvata putkea, kirjataan tilastoon erikseen (paivan_kohde = false). */
  vanha?: boolean;
};

/** Arkistorivin kortti. nimi näytetään vasta, kun päivä on pelattu. */
export type KkArkistoPaiva = { iso: string; paiva: string; tanaan: boolean; href: string; kuva: string; kohde: string; nimi: string };

/** Vihje, joka näkyy alusta asti: B-päivänä maakunta (brief: "kuva ja maakunta"). */
export function alkuvihje(k: Pick<KkKierros, "ryhma" | "oikea">): KkVihje | null {
  return k.ryhma === "B" ? { tyyppi: "maakunta", teksti: `Maakunta: ${k.oikea.maakunta}.` } : null;
}

/** Vihjeet 1.–5. väärän arvauksen jälkeen (brief, taulukko "Vihjeiden avautumisjärjestys"). */
export function vihjejono(k: Pick<KkKierros, "ryhma" | "oikea" | "vihjeet">): KkVihje[] {
  const [v1, v2, v3] = k.vihjeet.map((teksti): KkVihje => ({ tyyppi: "teksti", teksti }));
  const alkukirjain: KkVihje = { tyyppi: "alkukirjain", teksti: `Kunnan nimi alkaa kirjaimella ${k.oikea.kunta.charAt(0).toLocaleUpperCase("fi")}.` };
  if (k.ryhma === "A") return [v1, { tyyppi: "maakunta", teksti: `Maakunta: ${k.oikea.maakunta}.` }, v2, v3, alkukirjain];
  const vaakuna: KkVihje = k.oikea.vaakuna
    ? { tyyppi: "vaakuna", src: k.oikea.vaakuna, teksti: "Kunnan vaakuna" }
    : { tyyppi: "teksti", teksti: `Kunnan nimessä on ${[...k.oikea.kunta].length} kirjainta.` };
  return [v1, v2, v3, vaakuna, alkukirjain];
}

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

// ── Tallenne ja jako ──────────────────────────────────
/** Päivän tulos selaimessa. arvaukset = paikkojen nimet järjestyksessä (OHITA = ohitettu). */
export type KkTallenne = { kohde: string; arvaukset: string[]; ratkesi: boolean; /** Pelattu jälkikäteen arkistosta. */ arkisto?: boolean };
export const tallenneAvain = (iso: string) => `${KK_TALLENNE}${iso}`;

export function lueTallenne(iso: string): KkTallenne | null {
  try {
    const v = JSON.parse(localStorage.getItem(tallenneAvain(iso)) ?? "null");
    const ok = v && typeof v.kohde === "string" && typeof v.ratkesi === "boolean" && Array.isArray(v.arvaukset) &&
      v.arvaukset.length >= 1 && v.arvaukset.length <= ARVAUKSIA && v.arvaukset.every((x: unknown) => typeof x === "string");
    return ok ? (v as KkTallenne) : null;
  } catch {
    return null;
  }
}

/** Putki: peräkkäiset päivät, joina päivän paikka ratkesi samana päivänä (tallenteista; arkistopelit eivät kasvata). */
export function putki(iso: string): number {
  let n = 0;
  for (let d = Date.parse(`${iso}T12:00:00Z`); n < 400; d -= 864e5) {
    const t = lueTallenne(new Date(d).toISOString().slice(0, 10));
    if (!t?.ratkesi || t.arkisto) break;
    n++;
  }
  return n;
}

/** Jakoteksti (brief): päivä, yritysmäärä ja ruudut, ei paikkaa. "yrityksellä" kuten Mikä maa? (Heikki 8.11.). */
export function jakoteksti(paiva: string, t: Pick<KkTallenne, "arvaukset" | "ratkesi">, oikea: (nimi: string) => boolean): string {
  const ruudut = t.arvaukset.map((a) => (oikea(a) ? "🟩" : a === OHITA ? "⬜" : "🟥")).join("");
  const lause = t.ratkesi ? `Löysin paikan ${t.arvaukset.length}. yrityksellä` : "En löytänyt paikkaa kuudella yrityksellä";
  return `${KK_NIMI} ${paiva} 📷\n${lause}\n${ruudut}\nKokeile itse:`;
}
