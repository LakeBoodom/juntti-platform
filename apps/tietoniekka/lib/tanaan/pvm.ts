// PÄIVÄN VISA 2.0 — päivämäärän tekstit (kansi, tuloskortti, jakokuva, etusivu).
import { pvmOsat } from "@/lib/aika";

const VP = ["Sunnuntai", "Maanantai", "Tiistai", "Keskiviikko", "Torstai", "Perjantai", "Lauantai"];

/** "Keskiviikko" */
export function viikonpaiva(pvm: string): string {
  const { vuosi, kk, pv } = pvmOsat(pvm);
  return VP[new Date(Date.UTC(vuosi, kk - 1, pv)).getUTCDay()];
}

/** "9.12." */
export function pvmLyhyt(pvm: string): string {
  const { kk, pv } = pvmOsat(pvm);
  return `${pv}.${kk}.`;
}

/** "ke 9.12." */
export function pvmPieni(pvm: string): string {
  return `${viikonpaiva(pvm).slice(0, 2).toLowerCase()} ${pvmLyhyt(pvm)}`;
}
