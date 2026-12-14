// PÄIVÄN PELIT — kolmannen paikan viikkokierto (Heikki 14.12.2026: Kelikamera tiistaisin ja torstaisin, muina päivinä muut
// karttapelit). Maanantaina vaihtuu reittipelien viikon reitti, joten Rajanaapurit on silloin tuore.
// Kierto alkaa Kelikameran julkaisusta; sitä ennen paikalla on Mikä maa?. Jos päivän pelillä ei ole sisältöä (ei kuvaa,
// viikon reittien lista lopussa), paikalla on Mikä maa?. Uusi peli = uusi rivi kiertoon ja paivanNosto-haara.

import { JK_OLETUSTASO, JK_SIVU } from "./junankuljettaja";
import { paivanValinta, vuoronNimet } from "./junankuljettaja/vuoro";
import { KK_JULKAISU } from "./kelikamera/kelikamera";
import { KL_SIVU } from "./kuntaliitos";
import { RN_SIVU } from "./rajanaapurit";
import { maanantai, viikonReitti, viikonSiemen } from "./reittipeli/viikonReitit";

export type PaikanPeli = "kelikamera" | "mika-maa" | "rajanaapurit" | "kuntaliitos" | "junankuljettaja";

/** Viikonpäivänumero (0 = su) → peli. */
const KIERTO: Record<number, PaikanPeli> = {
  1: "rajanaapurit",
  2: "kelikamera",
  3: "mika-maa",
  4: "kelikamera",
  5: "junankuljettaja",
  6: "kuntaliitos",
  0: "mika-maa",
};

export const paivanPaikka = (iso: string): PaikanPeli =>
  iso < KK_JULKAISU ? "mika-maa" : KIERTO[new Date(`${iso}T12:00:00Z`).getUTCDay()];

/** Reittipelin nosto: pelin nimi, päivän tai viikon reitti otsikkona ja kuva (kartta, tai junalla lähtö, määränpää ja kaksi asemaa). */
export type ReittiNosto = {
  slug: "rajanaapurit" | "kuntaliitos" | "junankuljettaja";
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
  if (peli === "junankuljettaja") {
    const v = paivanValinta(iso, JK_OLETUSTASO);
    const n = vuoronNimet(v);
    /* Irtopalat ovat pelissä muutenkin näkyvissä; kaksi lyhintä nimeä mahtuu kuvaan. Järjestys ei kerro ratkaisua. */
    const irti = v.valitut.map((i) => v.reitti.asemat[i].n).sort((a, b) => a.length - b.length || a.localeCompare(b, "fi")).slice(0, 2);
    return { slug: peli, nimi: "Junankuljettaja", href: JK_SIVU, reitti: n.otsikko, kuva: null, juna: { lahto: n.lahto, maaranpaa: n.maaranpaa, irti: [irti[0], irti[1]] } };
  }
  return null;
}
