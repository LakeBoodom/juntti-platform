// PÄIVÄN PELIT — kolmannen paikan viikkokierto (Heikki 14.12.2026: Kelikamera tiistaisin ja torstaisin, muina päivinä muut
// karttapelit). Heikki 31.12.2026: paikalla on aina peli, jonka sisältö on uusi samana päivänä. Reittipelien viikon reitti vaihtuu
// maanantaina, joten Rajanaapurit ja Kuntaliitos ovat vuoroviikoin maanantaina. Kartanlukija keskiviikkona ja sunnuntaina.
// Kierto alkaa Kelikameran julkaisusta; sitä ennen paikalla on Mikä maa?. Jos päivän pelillä ei ole sisältöä (ei kuvaa,
// viikon reittien lista lopussa), paikalla on Mikä maa?. Uusi peli = uusi rivi kiertoon ja paivanNosto-haara.

import { JK_OLETUSTASO, JK_SIVU } from "./junankuljettaja";
import { paivanValinta, vuoronNimet } from "./junankuljettaja/vuoro";
import { KA_NIMI, KA_SIVU, kartanlukijaKuva } from "./kartanlukija/kartanlukija";
import { KK_JULKAISU } from "./kelikamera/kelikamera";
import { KL_SIVU } from "./kuntaliitos";
import { RN_SIVU } from "./rajanaapurit";
import { maanantai, viikonReitti, viikonSiemen } from "./reittipeli/viikonReitit";

export type PaikanPeli = "kelikamera" | "mika-maa" | "rajanaapurit" | "kuntaliitos" | "junankuljettaja" | "kartanlukija";

/** Viikonpäivänumero (0 = su) → peli. Maanantai: ks. maanantainPeli. */
const KIERTO: Partial<Record<number, PaikanPeli>> = {
  2: "kelikamera",
  3: "kartanlukija",
  4: "kelikamera",
  5: "junankuljettaja",
  6: "mika-maa",
  0: "kartanlukija",
};
/** Ma 11.1.2027 Rajanaapurit, 18.1. Kuntaliitos, siitä vuorotellen. */
const maanantainPeli = (iso: string): PaikanPeli =>
  Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse("2027-01-11T12:00:00Z")) / 6048e5) % 2 === 0 ? "rajanaapurit" : "kuntaliitos";

/** TILAPÄINEN (Heikki 18.12.2026): Kelikamera on lanseerauksen ajan kolmannessa paikassa joka päivä, myös kuvattomina
 *  päivinä uusimmalla kierroksella. Tämän päivän jälkeen palataan viikkokiertoon itsestään. */
export const KK_JOKA_PAIVA_ASTI = "2027-01-06";
export const kelikameraJokaPaiva = (iso: string) => iso >= KK_JULKAISU && iso <= KK_JOKA_PAIVA_ASTI;

const viikonPeli = (iso: string): PaikanPeli => KIERTO[new Date(`${iso}T12:00:00Z`).getUTCDay()] ?? maanantainPeli(iso);

export const paivanPaikka = (iso: string): PaikanPeli =>
  iso < KK_JULKAISU ? "mika-maa" : kelikameraJokaPaiva(iso) ? "kelikamera" : viikonPeli(iso);

/** Karttapelit-hubin päivän peli: sama kierto kuin etusivulla. saatavilla = pelit, joilla on tänään uusi tehtävä. Jos päivän peli ei ole
 *  niiden joukossa (Kelikamera päivänä, jona kamera ei ole uusi), seuraavien päivien kierrosta ensimmäinen, joka on. */
export function hubinPaivanPeli(iso: string, saatavilla: string[]): string | undefined {
  for (let i = 0; i < 7; i++) {
    const p = i ? viikonPeli(new Date(Date.parse(`${iso}T12:00:00Z`) + i * 864e5).toISOString().slice(0, 10)) : paivanPaikka(iso);
    if (saatavilla.includes(p)) return p;
  }
  return saatavilla[0];
}

/** Reittipelin tai Kartanlukijan nosto: pelin nimi, päivän tai viikon reitti (Kartanlukijassa kysymys) otsikkona ja kuva (kartta, tai junalla lähtö, määränpää ja kaksi asemaa). */
export type ReittiNosto = {
  slug: "rajanaapurit" | "kuntaliitos" | "junankuljettaja" | "kartanlukija";
  nimi: string;
  href: string;
  reitti: string;
  kuva: string | null;
  juna: { lahto: string; maaranpaa: string; irti: [string, string] } | null;
};

export function reittiNosto(peli: PaikanPeli, iso: string): ReittiNosto | null {
  if (peli === "rajanaapurit" || peli === "kuntaliitos") {
    const viikko = maanantai(iso);
    const otsikko = viikonReitti(peli, viikko)?.otsikko;
    if (!otsikko) return null;
    return {
      slug: peli, nimi: peli === "rajanaapurit" ? "Rajanaapurit" : "Kuntaliitos", href: peli === "rajanaapurit" ? RN_SIVU : KL_SIVU,
      reitti: otsikko, kuva: `/og/reitti/${peli}/nosto?reitti=${viikonSiemen(viikko)}`, juna: null,
    };
  }
  if (peli === "kartanlukija") return { slug: peli, nimi: KA_NIMI, href: KA_SIVU, reitti: "Missä Mikko on?", kuva: kartanlukijaKuva(iso), juna: null };
  if (peli === "junankuljettaja") {
    const v = paivanValinta(iso, JK_OLETUSTASO);
    const n = vuoronNimet(v);
    /* Irtopalat ovat pelissä muutenkin näkyvissä; kaksi lyhintä nimeä mahtuu kuvaan. Järjestys ei kerro ratkaisua. */
    const irti = v.valitut.map((i) => v.reitti.asemat[i].n).sort((a, b) => a.length - b.length || a.localeCompare(b, "fi")).slice(0, 2);
    return { slug: peli, nimi: "Junankuljettaja", href: JK_SIVU, reitti: n.otsikko, kuva: null, juna: { lahto: n.lahto, maaranpaa: n.maaranpaa, irti: [irti[0], irti[1]] } };
  }
  return null;
}
