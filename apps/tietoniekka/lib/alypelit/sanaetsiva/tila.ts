// SANAETSIVÄ — päivän pelin tila tässä selaimessa: kesken jäänyt jatkuu ja pelattu näyttää tuloksen koko päivän. Vain yksi päivä
// tallessa. Kortit lukevat tästä tilansa (Kesken, Tehty tänään).
import type { AlyYritys } from "../mittaus";
import { KIRJAIMIA, YRITYKSIA } from "./asetukset";

export type SanaetsivaTila = { v: 1; paiva: string; arvaukset: string[]; vihjeet: number; /** Sekunteina, sivun ollessa näkyvissä. */ kesto: number; valmis: boolean; yritys: AlyYritys | null };
export type PelinTila = "kesken" | "tehty";
const AVAIN = "tn-sanaetsiva";
export const SANAETSIVA_TAPAHTUMA = "tn-sanaetsiva";

export function lueTila(paiva: string): SanaetsivaTila | null {
  try {
    const t = JSON.parse(localStorage.getItem(AVAIN) ?? "null") as SanaetsivaTila | null;
    const ehja = t?.v === 1 && t.paiva === paiva && Array.isArray(t.arvaukset) && t.arvaukset.length <= YRITYKSIA && t.arvaukset.every((g) => typeof g === "string" && g.length === KIRJAIMIA);
    return ehja ? t : null;
  } catch {
    return null;
  }
}
export function tallennaTila(t: SanaetsivaTila) {
  try {
    localStorage.setItem(AVAIN, JSON.stringify(t));
    window.dispatchEvent(new Event(SANAETSIVA_TAPAHTUMA));
  } catch {
    /* tallennus estetty: peli jatkuu tämän sivulatauksen */
  }
}
export function pelinTila(paiva: string): PelinTila | null {
  const t = lueTila(paiva);
  return !t ? null : t.valmis ? "tehty" : t.arvaukset.length ? "kesken" : null;
}
