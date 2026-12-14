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
/** Tahti (Heikki 14.12.2026): uusi kamera tiistaisin ja torstaisin, jotta kuvat riittävät ja pysyvät hyvinä. Uusin kuva on
 *  pelattavissa seuraavaan asti. Päivät viikonpäivänumeroina (0 = su). */
export const KK_VIIKONPAIVAT = [2, 4];
/** Arkisto avautuu 31.12.2026; aina kahdeksan edellistä kameraa pelattavissa (Heikki 12. ja 14.12.2026). */
export const KK_ARKISTO = "2026-12-31";
export const KK_ARKISTO_KPL = 8;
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
/** Arkiston vanhin julkaisupäivä, kun tänään on tanaan (ei ennen pelin julkaisua). */
export function arkistonAlku(tanaan: string): string {
  let d = uusinJulkaisu(tanaan);
  for (let i = 0; i < KK_ARKISTO_KPL; i++) d = edellinenJulkaisu(d);
  return d < KK_JULKAISU ? KK_JULKAISU : d;
}
/** Onko pvm arkistossa, kun tänään on tanaan. Uusin kamera ei ole arkistoa. */
export const arkistossa = (pvm: string, tanaan: string) =>
  tanaan >= KK_ARKISTO && onJulkaisupaiva(pvm) && pvm < uusinJulkaisu(tanaan) && pvm >= arkistonAlku(tanaan);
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
  /** Arkiston kamera: kirjataan tilastoon erikseen (paivan_kohde = false). */
  vanha?: boolean;
};

/** Arkistorivin kortti. nimi näytetään vasta, kun päivä on pelattu. */
export type KkArkistoPaiva = { iso: string; paiva: string; uusin: boolean; href: string; kuva: string; kohde: string; nimi: string };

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
/** Kameran tulos selaimessa (avain = julkaisupäivä). arvaukset = paikkojen nimet järjestyksessä (OHITA = ohitettu). */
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

/** Jakoteksti (brief): päivä, yritysmäärä ja ruudut, ei paikkaa. "yrityksellä" kuten Mikä maa? (Heikki 8.11.). */
export function jakoteksti(paiva: string, t: Pick<KkTallenne, "arvaukset" | "ratkesi">, oikea: (nimi: string) => boolean): string {
  const ruudut = t.arvaukset.map((a) => (oikea(a) ? "🟩" : a === OHITA ? "⬜" : "🟥")).join("");
  const lause = t.ratkesi ? `Löysin paikan ${t.arvaukset.length}. yrityksellä` : "En löytänyt paikkaa kuudella yrityksellä";
  return `${KK_NIMI} ${paiva} 📷\n${lause}\n${ruudut}\nKokeile itse:`;
}
