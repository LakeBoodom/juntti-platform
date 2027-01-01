// MIKÄ MAA? — selaimen ja palvelimen yhteiset vakiot, kierroksen muoto, tallenne ja jakoteksti.
// Ei tuo maat.jsonia: selain saa vain kevyen maalistan propsina (siluetit ≈ 200 kt jäävät palvelimelle).

import { pelinKoti } from "../peliperheet";
import { jarjestysluvulla, tulosjakoteksti } from "../korttinimi";
import { ARVAUKSIA } from "./tyypit";
import type { MaaKohde, MaaTaysi } from "./aiheet/maa";

/** Julkaisupäivä: päivän maan historia (toistosuoja) alkaa tästä, etusivun paikka syttyy, sivukartta ja hakukoneet
 *  avautuvat. Heikki 7.11.2026: julkaistiin heti valmiina, 7.11.2026. */
export const MM_JULKAISU = "2026-11-07";

export const MM_NIMI = "Mikä maa?";
export const MM_SIVU = "/peli/mika-maa";
export const MM_KOTI = pelinKoti("mika-maa");

/** Pelin versio pelinäkymälle: Mikä maa? ja sen aihevariantit (Euroviisut, Heikki 5.12.2026) käyttävät samaa näkymää. */
export type MaaPeli = {
  /** Pelin nimi pelipalkissa ja jaossa ("Mikä maa? Euroviisut"). */
  nimi: string;
  sivu: string;
  koti: { href: string; nimi: string; linkki: string };
  /** Lähtökokoelma linkkinä tuloksen alla (nuoli vie aina perheen hubiin). */
  kokoelma?: { href: string; linkki: string };
  /** Aloitussivun yläotsikko ennen päivämäärää. */
  eyebrow: string;
  /** vihjepeli_pelit.aihe; null = ei tilastoa (aihe ei vielä kannan sallimissa arvoissa). */
  tilastoAihe: "maa" | "euroviisut" | null;
  /** Päivän tuloksen localStorage-avaimen etuliite. */
  tallenne: string;
  /** "Pelaa seuraavaksi": nykyisen pelin slug ja kokoelma, jonka pelit ensin. */
  seuraava: { slug: string; koti: string };
};

export const MM_PELI: MaaPeli = {
  nimi: MM_NIMI, sivu: MM_SIVU, koti: { ...MM_KOTI, linkki: "Kaikki karttapelit" }, eyebrow: "Päivän maa",
  tilastoAihe: "maa", tallenne: "tn-mm-", seuraava: { slug: "mika-maa", koti: "matkakohteet" },
};

/** Karttapelit 2.4: vapaan pelin maanosat (CD: viisi maanosaa ja Oseania). Karibia kuuluu Pohjois-Amerikkaan.
 *  m = maat.json-aineiston maanosat. */
export const MM_MAANOSAT: Array<{ nimi: string; tunnus: string; m: string[] }> = [
  { nimi: "Eurooppa", tunnus: "eurooppa", m: ["Eurooppa"] },
  { nimi: "Aasia", tunnus: "aasia", m: ["Aasia"] },
  { nimi: "Afrikka", tunnus: "afrikka", m: ["Afrikka"] },
  { nimi: "Etelä-Amerikka", tunnus: "etela-amerikka", m: ["Etelä-Amerikka"] },
  { nimi: "Pohjois-Amerikka", tunnus: "pohjois-amerikka", m: ["Pohjois-Amerikka", "Karibia"] },
  { nimi: "Oseania", tunnus: "oseania", m: ["Oseania"] },
];

/** Kierros palvelimelta pelinäkymälle. vihjeet = tasot 1–3 (null: tarkistettuja vihjeitä ei vielä ole). */
export type MaaKierros = {
  iso: string;
  /** "7.11." */
  paiva: string;
  /** Harjoitusmaan siemen tai haastetunniste (?kohde=…); null = päivän maa. */
  harjoitus: string | null;
  /** Jaetun päivän maan päivä "16.12." (?pvm=, Karttapelit 2.4 §9): vastaanottaja pelaa saman maan myöhemminkin. */
  haasteenPaiva?: string | null;
  /** Vapaan pelin maanosa (MM_MAANOSAT.tunnus) tai null; null myös, jos maanosasta ei ollut maata (tarjottiin muu alue). */
  maanosa: string | null;
  oikea: MaaTaysi;
  vihjeet: [string, string, string];
  kohteet: MaaKohde[];
};

/** Päivän maan tulos selaimessa ("jo pelattu"). arvaukset = maiden tunnukset järjestyksessä. */
export type MaaTallenne = { kohde: string; arvaukset: string[]; ratkesi: boolean };
export const tallenneAvain = (iso: string, etuliite = MM_PELI.tallenne) => `${etuliite}${iso}`;

export function lueTallenne(iso: string, etuliite = MM_PELI.tallenne): MaaTallenne | null {
  try {
    const v = JSON.parse(localStorage.getItem(tallenneAvain(iso, etuliite)) ?? "null");
    const ok = v && typeof v.kohde === "string" && typeof v.ratkesi === "boolean" && Array.isArray(v.arvaukset) &&
      v.arvaukset.length >= 1 && v.arvaukset.length <= ARVAUKSIA && v.arvaukset.every((x: unknown) => typeof x === "string");
    return ok ? (v as MaaTallenne) : null;
  } catch {
    return null;
  }
}

/** Jakotekstit v4: "Mikä maa?: sain oikein kolmannella yrityksellä. Kokeile itse:" (Heikki 8.11.: ei "arvasin"). */
export function jakoteksti(t: Pick<MaaTallenne, "arvaukset" | "ratkesi">, nimi = MM_NIMI): string {
  return tulosjakoteksti(
    nimi,
    t.ratkesi ? `sain oikein ${jarjestysluvulla(t.arvaukset.length)} yrityksellä` : "en saanut oikein kuudella yrityksellä" /* ARVAUKSIA = 6 */,
  );
}

/** Harjoitusmaan siemen: arvotaan vasta painettaessa (renderissä arvottu erottaisi palvelimen ja selaimen HTML:n). */
export const uusiSiemen = () => Math.random().toString(36).slice(2, 8);
