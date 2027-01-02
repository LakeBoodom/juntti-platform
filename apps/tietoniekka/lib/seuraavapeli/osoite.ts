// SEURAAVA PELI — osoitteen vastaus (?valinta=) pelisivun palvelinosassa. Huono tai puuttuva arvo = tavallinen aloitus. Kaverin
// haastelinkissä (?tulos=, ?oikein=) vastausta ei ole.
import { VALINTA } from "./tyypit";

type Haku = Record<string, string | string[] | undefined>;

/** Numero 1…n, tai null. */
export function numeroValinta(sp: Haku, n: number): number | null {
  const v = sp[VALINTA];
  if (typeof v !== "string" || sp.tulos !== undefined || sp.oikein !== undefined || !/^[1-9]\d?$/.test(v)) return null;
  return Number(v) <= n ? Number(v) : null;
}
/** Reittipelin pala 1–6: paikka lähtöjärjestyksessä (0 = lähtö). */
export const reittiValinta = (sp: Haku) => numeroValinta(sp, 6);
/** Vaihtoehdon paikka 0…n−1 (GameClientin alkuValinta). */
export const valintaIndeksi = (sp: Haku, n: number) => { const v = numeroValinta(sp, n); return v && v - 1; };
/** Kuvavisan vastaus tekstinä: paikka ensimmäisen kysymyksen vaihtoehdoissa. */
export function tekstiValinta(sp: Haku, vaihtoehdot: string[]): number | null {
  const v = sp[VALINTA];
  const i = typeof v === "string" && sp.tulos === undefined && sp.oikein === undefined ? vaihtoehdot.indexOf(v) : -1;
  return i < 0 ? null : i;
}
