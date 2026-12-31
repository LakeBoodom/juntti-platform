// SANAETSIVÄ — päivän tehtävä kalenterista (vain palvelimella: kalenterissa ovat tulevat vastaukset). Kalenterin ulkopuolella sanat
// kiertävät samassa järjestyksessä, joten sama sana tulee uudelleen vasta kierroksen (144 päivää) jälkeen eikä sivu ole koskaan tyhjä.
import type { SanaAihe } from "./asetukset";
import kalenteri from "./sanakalenteri.json";

export type SanaetsivaTehtava = {
  peli: "sanaetsiva"; sana: string; aihe: SanaAihe;
  /** Aina päivän tehtävä: vapaata peliä ei ole. */
  paiva: string; tunniste: string; versio: number; uusinta: boolean;
};

const PAIVAT = new Map(kalenteri.map((x) => [x.pvm, x]));
const PV = 86400000;

export function sanaPaivalle(iso: string): { sana: string; aihe: SanaAihe } {
  const n = kalenteri.length, ero = Math.round((Date.parse(iso) - Date.parse(kalenteri[0].pvm)) / PV);
  const { sana, aihe } = PAIVAT.get(iso) ?? kalenteri[((ero % n) + n) % n];
  return { sana, aihe: aihe as SanaAihe };
}

export const sanaetsivaTehtava = (iso: string): SanaetsivaTehtava =>
  ({ peli: "sanaetsiva", ...sanaPaivalle(iso), paiva: iso, tunniste: iso, versio: 1, uusinta: false });
