// KARTTAPELIT — kolme karttaa yhdellä sivulla (CD-handoff "Rajanaapurit: Yhdysvallat", 4a; Heikki 1.11.2026).
// Sivu /peli/karttapelit on järjestetty karttojen mukaan: pelien nimet jäävät yläotsikoiksi. Uusi kartta = uusi rivi
// tähän. Koukku on viikon reitin käsin taivutettu otsikko, joten se vaihtuu maanantaisin. Kelpaa myös selaimeen.

import { RN_SIVU, RN_USA_SIVU } from "./rajanaapurit";
import { KL_SIVU } from "./kuntaliitos";
import { viikonReitti, viikonSiemen, type VIIKON_REITIT } from "./reittipeli/viikonReitit";

export const KARTTAPELIT_SIVU = "/peli/karttapelit";

export type Karttapeli = {
  peli: keyof typeof VIIKON_REITIT;
  laji: string;
  nimi: string;
  href: string;
  /** Koukun loppu viikon reitin otsikon perässä. */
  loppu: string;
  /** Kortin yksi lause: mitä pelissä tehdään ja mikä sääntö puree. */
  kuvaus: string;
  /** Aluevalinnan parametri; null = ei aluevalintaa. */
  param: string | null;
  /** Rajaukset ja lähteet hubin alalaitaan (pelaajalle toissijaista, Heikki 2.11.2026). */
  huomautus: string;
};

export const KARTTAPELIT: Karttapeli[] = [
  { peli: "rajanaapurit", laji: "Rajanaapurit", nimi: "Maailma", href: RN_SIVU, loppu: "maa kerrallaan", kuvaus: "Järjestä maat reitiksi. Vain maarajat kelpaavat.", param: "maanosa",
    huomautus: "Saarivaltiot, merentakaiset alueet sekä Vatikaani, San Marino ja Monaco eivät ole mukana." },
  { peli: "kuntaliitos", laji: "Kuntaliitos", nimi: "Suomi", href: KL_SIVU, loppu: "kunta kerrallaan", kuvaus: "Järjestä kunnat reitiksi. Vain rajanaapurit kelpaavat.", param: "maakunta",
    huomautus: "Yhteinen raja voi kulkea myös vesialueella, esimerkiksi Naantalin ja Turun välillä." },
  { peli: "osavaltiot", laji: "Rajanaapurit", nimi: "Yhdysvallat", href: RN_USA_SIVU, loppu: "osavaltio kerrallaan", kuvaus: "Järjestä osavaltiot reitiksi.", param: null,
    huomautus: "Mukana ovat 48 manner-osavaltiota: Alaska ja Havaiji eivät rajaudu muihin osavaltioihin, eikä Washington D.C. ole osavaltio. Nurkkapiste ei ole raja, joten Arizona ja Colorado eivät ole naapureita." },
];

/** "Kanadasta Panamaan maa kerrallaan"; kun lista on lopussa, pelkkä kartan nimi jää kortille. */
export function karttapelinKoukku(k: Karttapeli, viikko: string): string | null {
  const o = viikonReitti(k.peli, viikko)?.otsikko;
  return o ? `${o} ${k.loppu}` : null;
}

export const karttapelinKuva = (k: Karttapeli, viikko: string) => `/og/reitti/${k.peli}/hub?reitti=${viikonSiemen(viikko)}`;

/** Hub-sivun rivikuva 288 × 216 (hub-runko §4, 12.11.2026): sama viikon reitti, vain lähtö- ja maalitunnus. */
export const karttapelinRivikuva = (k: Karttapeli, viikko: string) => `/og/reitti/${k.peli}/rivi?reitti=${viikonSiemen(viikko)}`;

// ── KARTTAPELIT-HUBI (pelimuotojen vaihe 5) ─────────────────────────────────────────────────────────────────
// Pelit ja niiden järjestys: PERHEEN_PELIT (lib/peliperheet.ts). Kortit: lib/promo/karttapelit.ts. Karttapassin luku lasketaan samasta listasta.

/** Hubin kärki heron alla: uusi peli leveänä korttina. Näkyy vain, kun peli on hubissa eikä ole samana päivänä päivän peli. */
export const KARTTAPELIT_KARKI: { peli: string; merkki: string } | null = { peli: "kartanlukija", merkki: "Uusi peli" };

/** Toimitukselliset nostot (Suomen päivä → peli). Lisää rivi, kun haluat tietyn pelin tietylle päivälle. */
export const KARTTAPELIT_NOSTOT: Record<string, string> = {};

/** Varakierto viikonpäivän mukaan (0 = sunnuntai): maanantaina uudet viikon reitit, ti ja to uusi kamera. */
const KIERTO = ["junankuljettaja", "rajanaapurit", "kelikamera", "kuntaliitos", "kelikamera", "mika-maa", "vaalipiiriketju"];

/** Päivän peli: sama kaikille Suomen päivän perusteella. saatavilla = pelit, joilla on tänään uusi tehtävä. */
export function paivanNosto(iso: string, saatavilla: string[]): string | undefined {
  const toim = KARTTAPELIT_NOSTOT[iso];
  if (toim && saatavilla.includes(toim)) return toim;
  const vp = new Date(`${iso}T12:00:00Z`).getUTCDay();
  for (let i = 0; i < 7; i++) {
    const p = KIERTO[(vp + i) % 7];
    if (saatavilla.includes(p)) return p;
  }
  return saatavilla[0];
}
