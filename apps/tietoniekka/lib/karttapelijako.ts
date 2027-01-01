// KARTTAPELIEN JAKOTEKSTIT (Karttapelit 2.4 §7, Heikki 17.12.2026). Jokaisella osalla oma tehtävä, ei toistoa:
//   jakokuva   = kiinnostus (pelin sisältö, ei tekstiä eikä tulosta, app/og/…)
//   og:title   = haaste: "Belgiasta Turkkiin – Rajanaapurit" (taivutus lib/reittipeli/sijamuodot.ts)
//   og:description = mekaniikka: "Kuusi välimaata. Kolme yritystä. Löydätkö oikean reitin?"
//   viesti     = haastaa vastaanottajan: ilman tulosta pelin oma kysymys, tuloksen kanssa tulos + haaste.
// Tulos lisätään viestiin vain, kun pelaaja valitsee "Lisää oma tulokseni" (JakoIkkuna); muuten tulos ei näy viestissä,
// osoitteessa, kuvassa eikä esikatselussa. Poikkeaa Jakotekstit v4:n linjasta (ei emojia, ei "Pystytkö parempaan?"):
// Heikki hyväksyi karttapeleille 17.12.2026. Kelikameran tekstit ovat lib/kelikamera/kelikamera.ts (1.6).
// Tavallinen moduuli: kelpaa selaimeen ja palvelimelle.

import { lukusana } from "@/lib/esikatselu";
import { jarjestysluvulla } from "@/lib/korttinimi";
import { mistaMihin, type Sijataulu } from "@/lib/reittipeli/sijamuodot";
import { KL_KUNTIA, KL_YHTEYKSIA, KL_YRITYKSET } from "@/lib/kuntaliitos";
import { ARVAUKSIA } from "@/lib/vihjepeli/tyypit";

export type Reittijako = "rajanaapurit" | "osavaltiot" | "kuntaliitos" | "junankuljettaja";

const REITTI: Record<Reittijako, { nimi: string; taulu: Sijataulu | null; valit: string; perus: string; rajat: string; loysin: string; luovutin: string }> = {
  rajanaapurit: { nimi: "Rajanaapurit", taulu: "valtiot", valit: "välimaata", perus: "Pääsetkö perille? 🌍", rajat: "rajaa", loysin: "Löysin reitin", luovutin: "Luovutin tämän reitin." },
  kuntaliitos: { nimi: "Kuntaliitos", taulu: "kunnat", valit: "välikuntaa", perus: "Löydätkö perille kunta kerrallaan?", rajat: "kuntarajaa", loysin: "Löysin reitin", luovutin: "Luovutin tämän reitin." },
  osavaltiot: { nimi: "Osavaltionaapurit", taulu: "osavaltiot", valit: "väliosavaltiota", perus: "Kuinka hyvin tunnet USA:n kartan? 🇺🇸", rajat: "rajaa", loysin: "Löysin reitin", luovutin: "Luovutin tämän reitin." },
  junankuljettaja: { nimi: "Junankuljettaja", taulu: null, valit: "väliasemaa", perus: "Osaatko ajaa junan perille? 🚂", rajat: "asemaväliä", loysin: "Ajoin junan perille", luovutin: "Luovutin tämän vuoron." },
};

const iso = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Viesti ilman tulosta. */
export const reittiJakoPerus = (peli: Reittijako) => REITTI[peli].perus;

/** Linkin esikatselu: otsikko haasteena, kuvaus mekaniikkana. otsikko = valmis taivutettu "Helsingistä Kuopioon"
 *  (viikon reitti, Junankuljettajan vuoro); muuten lähtö ja maali perusmuodossa taivutetaan taulusta. */
export function reittiLinkkikortti(peli: Reittijako, r: { alku: string; loppu: string; otsikko?: string | null }) {
  const g = REITTI[peli];
  const haaste = r.otsikko ?? (g.taulu ? mistaMihin(g.taulu, r.alku, r.loppu) : `${r.alku} → ${r.loppu}`);
  return {
    otsikko: `${haaste} – ${g.nimi}`,
    kuvaus: `${iso(lukusana(KL_KUNTIA - 2))} ${g.valit}. ${iso(lukusana(KL_YRITYKSET))} yritystä. ${peli === "junankuljettaja" ? "Saatko junan perille?" : "Löydätkö oikean reitin?"}`,
  };
}

/** Viesti tuloksen kanssa: täydellinen, onnistunut, epäonnistunut ja luovutettu omilla lauseillaan.
 *  oikein = oikeat rajat viimeisellä tarkistuksella, yritys = monennellako löytyi (vain onnistuessa). */
export function reittiTuloslause(peli: Reittijako, t: { lopetus: "onnistui" | "loppui" | "paljastus"; oikein: number; yritys: number }): string {
  const g = REITTI[peli];
  if (t.lopetus === "onnistui") {
    return t.yritys <= 1
      ? `${g.loysin} ensimmäisellä yrityksellä! Pystytkö samaan?`
      : `${g.loysin} ${jarjestysluvulla(t.yritys)} yrityksellä. Pystytkö parempaan?`;
  }
  if (t.lopetus === "paljastus") return `${g.luovutin} Löydätkö sinä perille?`;
  /* "rajaa", "kuntarajaa", "asemaväliä": sama partitiivi käy sekä "5/7 rajaa" että "yhtään rajaa". */
  if (t.oikein <= 0) return `En saanut yhtään ${g.rajat} oikein. Löydätkö sinä perille?`;
  return `Sain ${t.oikein}/${KL_YHTEYKSIA} ${g.rajat} oikein. Pystytkö parempaan?`;
}

// ── Mikä maa? ──

export const MM_JAKO_PERUS = "Montako vihjettä tarvitset? 🌍";

export function mmLinkkikortti(paivan: boolean) {
  return {
    otsikko: paivan ? "Mikä maa? – Päivän karttapeli" : "Mikä maa? – Karttapeli",
    /* Ei samaa kysymystä kuin viestissä ("Montako vihjettä tarvitset?"): kuvaus kertoo mekaniikan. */
    kuvaus: `Viisi vihjettä. ${iso(lukusana(ARVAUKSIA))} yritystä. Tunnistatko maan?`,
  };
}

export function mmTuloslause(t: { ratkesi: boolean; yritys: number }): string {
  if (!t.ratkesi) return `Tämä maa jäi minulta arvaamatta. Tunnistatko sinä?`;
  return t.yritys <= 1
    ? "Tunnistin maan ensimmäisestä vihjeestä! Pystytkö samaan?"
    : `Tunnistin maan ${jarjestysluvulla(t.yritys)} yrityksellä. Pystytkö parempaan?`;
}

// ── Sääniekka (Heikki 22.12.2026: uusi jakomalli) ──

/** Viesti ilman tulosta: pelin oma kysymys. */
export const SN_JAKO_PERUS = "Missä Suomessa oli kylmintä? Arvaa kartalta. ⛅";

/** Viesti tuloksen kanssa. pisteet / max (Sääniekan enimmäispisteet). */
export function snTuloslause(t: { pisteet: number; max: number; taysosumia: number }): string {
  if (t.taysosumia >= 6) return `Osuin kaikkiin kuuteen säähavaintoon! Pystytkö samaan?`;
  return `Sain ${t.pisteet}/${t.max} pistettä ja ${t.taysosumia}/6 täysosumaa. Pystytkö parempaan?`;
}

// ── Kartanlukija (vaihe 5, 31.12.2026) ── Teksti ei paljasta paikkoja.

/** Viesti ilman tulosta: pelin oma kysymys. */
export const KA_JAKO_PERUS = "Missä Mikko on? Tienviitta kertoo ajomatkat, sinä etsit paikan kartalta.";

/** Viesti tuloksen kanssa: "Löysin Mikon 2/3 · 1 840 p". */
export const kaTuloslause = (t: { oikein: number; paikkoja: number; pisteet: string }) => `Löysin Mikon ${t.oikein}/${t.paikkoja} · ${t.pisteet} p`;
