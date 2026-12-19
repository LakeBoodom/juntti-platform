// PÄIVÄN VISA 2.0 — asetukset ja julkaisukytkin.
import { brand } from "@/config/brand";

/** Julkaisijarivi kannen nimiön alla. */
export const JULKAISIJA: string = brand.name;

/** Pelin reitti (2.0, vaihe 3). Vanha esikatselureitti /paivan-visa/tanaan ohjaa tänne. */
export const TANAAN_POLKU = "/paivan-visa";

/** Päivän visa 2.0 tuotannossa: Heikin päätös. false = vain esikatselussa (preview ja paikallinen kehitys); tuotannossa
 *  /paivan-visa on 404 ja etusivulla nykyinen Päivän visa. Käyttöönotto: true + ennen sitä julkaisukalenterissa
 *  hyväksyttyä sisältöä tuleville viikoille (Heikki 9.12.2026). */
export const PV2_TUOTANNOSSA = false;

/** 2.0 näkyvissä tässä ympäristössä (reitti, etusivun kortti, jatkovisan kysymyksen piilotus). */
export const pv2Kaytossa = () => PV2_TUOTANNOSSA || process.env.VERCEL_ENV !== "production";
