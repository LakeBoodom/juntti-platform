// PELIPERHEEN PUTKI: montako päivää peräkkäin perheen päivän pelejä on pelattu tässä selaimessa. Sama malli kuin Päivän putkessa
// (StreakButton, tn_paivan_visa_putki): { count, last } selaimen muistissa, ei kirjautumista. Päivä on Suomen kalenteripäivä.
import { helsinginPaiva } from "./aika";
import type { PerheAvain } from "./peliperheet";

export const PUTKI_TAPAHTUMA = "tn-peliputki";
const avain = (perhe: PerheAvain) => `tn_putki_${perhe}`;
const edellinen = (iso: string) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };

/** Putken pituus tänään: elossa, jos viimeisin pelipäivä on tänään tai eilen. */
export function luePeliputki(perhe: PerheAvain, iso = helsinginPaiva().iso): number {
  try {
    const p = JSON.parse(localStorage.getItem(avain(perhe)) ?? "null") as { count?: unknown; last?: unknown } | null;
    return p && typeof p.count === "number" && (p.last === iso || p.last === edellinen(iso)) ? p.count : 0;
  } catch {
    return 0;
  }
}

/** Kirjaa tämän päivän. Kutsutaan, kun perheen päivän peli on pelattu loppuun; sama päivä kasvattaa putkea kerran. */
export function kasvataPeliputki(perhe: PerheAvain, iso = helsinginPaiva().iso): number {
  try {
    const p = JSON.parse(localStorage.getItem(avain(perhe)) ?? "null") as { count: number; last: string } | null;
    if (p?.last === iso) return p.count;
    const count = luePeliputki(perhe, iso) + 1;
    localStorage.setItem(avain(perhe), JSON.stringify({ count, last: iso }));
    window.dispatchEvent(new Event(PUTKI_TAPAHTUMA));
    return count;
  } catch {
    return 0;
  }
}
