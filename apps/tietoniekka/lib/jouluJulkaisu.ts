// JOULUPELIEN JULKAISUKYTKIN JA KAUSI (Heikki 13.12.2026). Yksi kytkin: Kaksi totta, yksi tarua: Joulu (lib/kaksitotta/teemat.ts),
// Kumpi? Joulu (lib/kumpi/teemat.ts), neljä Järjestä-pakkaa (lib/jarjesta/pakat.ts) ja rivi visapaketissa, jouluvisojen
// tuloksessa ja Juhlat-kokoelmassa (lib/joulupelit.ts). Esikatselu näyttää kaiken aina.
// Julkaisu: tämä true:ksi + kannassa joulun kohteet (fact_entities, _fact_joulu_20261213) julkaistuiksi.
import type { Kausi } from "./kausi";

export const JOULUPELIT_JULKAISTU = true;

export const JOULUKAUSI: Kausi = { alku: "2026-12-01", loppu: "2027-01-10" };
/** Tapaninpäivän jälkeen rivin Järjestä-peli vaihtuu joululauluista uuteen vuoteen. */
export const UUSIVUOSI_ALKAEN = "2026-12-27";

/** Juhlat-sivun joulukausi 1.12.–6.1. joka vuosi (Heikki 14.12.2026): hero, haaste ja joulun osiot. Pelit tulevat erikseen
 *  JOULUKAUSI-asetuksesta, joten niiden vuosi päivitetään siihen. */
export const joulukaudella = (pv: { kk: number; pv: number }) => pv.kk === 12 || (pv.kk === 1 && pv.pv <= 6);
