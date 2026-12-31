// ÄLYPELIT — noston tekstit päivän tehtävästä (sama tehtävä kuin pelissä). Sisältö ensin: pieni värillinen pelimuoto,
// suuri päivän aihe ja yksi kiinnostava kysymys (01-HUBI). Ei koskaan vastausta.
import { naytettavaNimi } from "./pelit";
import { helsinginPaiva } from "../aika";
import { kurkkijaLause, paivanKurkkija } from "./kerrostalo/peli";
import { KAHVISUDOKU } from "./kahvisudoku/asetukset";
import { SANAETSIVA } from "./sanaetsiva/asetukset";
import type { Tehtava } from "./paiva";
import type { SokkeloTaso } from "./tyypit";

export type NostoTeksti = { merkki: string; otsikko: string; kysymys: string };

const iso = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const sokkeloOtsikko = (sanat: string[], maali: number) => `${iso(sanat[0])} → ${sanat[maali]}`;
const TASO: Record<SokkeloTaso, string> = { helppo: "Helppo", keskivaikea: "Keskivaikea", vaikea: "Vaikea" };

export function nostoTeksti(t: Tehtava): NostoTeksti {
  switch (t.peli) {
    /* Merkki tyhjä: pelin nimi on jo otsikossa. */
    case "kerrostalokyttaaja":
      return { merkki: "", otsikko: "Kerrostalo\u00ADkyttääjä", kysymys: kurkkijaLause(paivanKurkkija(t.paiva ?? helsinginPaiva().iso)) };
    case "kahvisudoku":
      return { merkki: "", otsikko: KAHVISUDOKU.nimi, kysymys: KAHVISUDOKU.lause };
    case "sanaetsiva":
      return { merkki: "", otsikko: SANAETSIVA.nimi, kysymys: SANAETSIVA.lause };
    case "rakenna-rivi":
      return { merkki: naytettavaNimi(t.peli), otsikko: t.aihe.nimi, kysymys: riviNosto(t) };
    case "etsi-virhe":
      return { merkki: naytettavaNimi(t.peli), otsikko: t.aihe.nimi, kysymys: t.aihe.virhe?.nosto ?? "" };
    case "loyda-yhteys":
      return { merkki: naytettavaNimi(t.peli), otsikko: t.ruudukko.aihe, kysymys: t.ruudukko.kysymys };
    case "joukko":
      return {
        merkki: t.sarja.otsikko,
        otsikko: t.sarja.aihe,
        kysymys: t.sarja.otsikko === "Mitkä kuuluvat joukkoon?" ? "Mikä yhdistää näitä kolmea paikkaa? Mitkä kaksi muuta sopivat joukkoon?" : "Mikä yhdistää näitä kolmea? Ketkä kaksi täydentävät viisikon?",
      };
    case "leffailta":
      return { merkki: naytettavaNimi(t.peli), otsikko: "Leffailta", kysymys: "Viisi ystävää, yksi penkkirivi. Saatko jokaisen oikealle paikalle ennen elokuvan alkua?" };
    case "sanasokkelo":
      return {
        merkki: `${naytettavaNimi(t.peli)} · ${TASO[t.sokkelo.taso]}`,
        otsikko: sokkeloOtsikko(t.sokkelo.sanat, t.sokkelo.maali),
        kysymys: "Löydätkö perille pelkillä yhdyssanoilla?",
      };
  }
}

const riviNosto = (t: Extract<Tehtava, { peli: "rakenna-rivi" }>) => t.aihe.riviNosto;

export const riviKysymys = (kysymys: string, nimi: string) => kysymys.replace("{n}", nimi);
