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

// ── KARTTAPELIT 2.4 (CD-paketti 17.12.2026, Heikki hyväksyi ilmeen ja konseptin) ─────────────────────────────
// Hubi: yksi päivän nosto, sen alla Lisää karttapelejä (Kaikki / Tunnista paikka / Löydä reitti) ja Karttapassi.
// Nosto on toimituksellinen paikka: KARTTAPELIT_NOSTOT (päivä → peli) voittaa, muuten viikonpäivän kierto.
// Pelien omat kierrokset vaihtuvat omalla aikataulullaan (reitit maanantaina, maa ja vuoro päivittäin, kamera ti ja to).
// Kartanlukija ei ole vielä tuotannossa (erillinen paketti Kartanlukija 1.2), joten hubissa on kuusi peliä.

import type { PassiPeli } from "./karttapassi";
import { SN_NIMI } from "./saaniekka/nimet";

export type KarttapeliRyhma = "tunnista" | "reitti";

/** Hubin korttien järjestys (CD: Junankuljettaja, Kartanlukija, Kelikamera, Mikä maa?, Rajanaapurit, Osavaltionaapurit, Kuntaliitos). */
/** tavut = tavuviivakohta kapeaan korttiin (KORTTISÄÄNTÖ: "Osavaltionaapurit" ei mahdu 320 px:llä 24 px:n koossa). */
export const KARTTAPELIT_24: Array<{ id: PassiPeli; nimi: string; tavut?: string; ryhma: KarttapeliRyhma }> = [
  { id: "junankuljettaja", nimi: "Junankuljettaja", tavut: "Junan|kuljettaja", ryhma: "reitti" },
  { id: "kelikamera", nimi: "Kelikamera", ryhma: "tunnista" },
  { id: "mika-maa", nimi: "Mikä maa?", ryhma: "tunnista" },
  { id: "saaniekka", nimi: SN_NIMI, ryhma: "tunnista" },
  { id: "rajanaapurit", nimi: "Rajanaapurit", ryhma: "reitti" },
  { id: "osavaltiot", nimi: "Osavaltionaapurit", tavut: "Osavaltio|naapurit", ryhma: "reitti" },
  { id: "kuntaliitos", nimi: "Kuntaliitos", ryhma: "reitti" },
];

/** Toimitukselliset nostot (Suomen päivä → peli). Lisää rivi, kun haluat tietyn pelin tietylle päivälle. */
export const KARTTAPELIT_NOSTOT: Record<string, PassiPeli> = {
  "2026-12-17": "kelikamera", // Kelikameran julkaisupäivä
};

/** Varakierto viikonpäivän mukaan (0 = sunnuntai): maanantaina uudet viikon reitit, ti ja to uusi kamera. */
const KIERTO: PassiPeli[] = ["junankuljettaja", "rajanaapurit", "kelikamera", "kuntaliitos", "kelikamera", "mika-maa", "osavaltiot"];

/** Päivän nosto: sama kaikille Suomen päivän perusteella. saatavilla = pelit, jotka ovat tänään auki. */
export function paivanNosto(iso: string, saatavilla: PassiPeli[]): PassiPeli {
  const toim = KARTTAPELIT_NOSTOT[iso];
  if (toim && saatavilla.includes(toim)) return toim;
  const vp = new Date(`${iso}T12:00:00Z`).getUTCDay();
  for (let i = 0; i < 7; i++) {
    const p = KIERTO[(vp + i) % 7];
    if (saatavilla.includes(p)) return p;
  }
  return saatavilla[0];
}
