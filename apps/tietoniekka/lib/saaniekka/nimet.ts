// SÄÄNIEKKA — nimet ja osoitteet yhdessä paikassa. Nimet ovat työnimiä (Heikki 14.12.2026): vaihda ne vain täällä.
import { pelinKoti } from "../peliperheet";
// Ei tuo asema-aineistoa, joten navigaatio ja selainkomponentit voivat lukea tämän.
export const SN_NIMI = "Sääniekka";
export const SN_KOUKKU = "Päivän sää pelaten.";
/** Päivän pelit vuoroittain: "Pelaa Aamun Sääniekka". */
export const VUORON_NIMI = { aamu: "Aamun Sääniekka", ilta: "Illan Sääniekka" } as const;
/** Päättyneen päivän ääripäät; sama nimi arkistosivuilla. */
export const PAIVAN_NIMI = "Eilen Suomessa";

/** Hubi: kaikki sääpelit. */
export const SN_HUBI = "/saaniekka";
/** Päivän peli (jaetut linkit). */
export const SN_SIVU = "/peli/saaniekka";
export const SN_EILEN = `${SN_HUBI}/eilen`;
export const paivaPolku = (pvm: string) => `${SN_HUBI}/${pvm}`;
/** Pelin nuoli (nuolisääntö). */
export const SN_KOTI = pelinKoti("saaniekka");
