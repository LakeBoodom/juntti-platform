// JOULUPELIEN JULKAISUKYTKIN JA KAUSI (Heikki 13.12.2026). Yksi kytkin: Kaksi totta, yksi tarua: Joulu (lib/kaksitotta/teemat.ts),
// Kumpi? Joulu (lib/kumpi/teemat.ts), neljä Järjestä-pakkaa (lib/jarjesta/pakat.ts) ja rivi visapaketissa, jouluvisojen
// tuloksessa ja Juhlat-kokoelmassa (lib/joulupelit.ts). Esikatselu näyttää kaiken aina.
// Julkaisu: tämä true:ksi + kannassa joulun kohteet (fact_entities, _fact_joulu_20261213) julkaistuiksi.
import type { Kausi } from "./kausi";

export const JOULUPELIT_JULKAISTU = false;

export const JOULUKAUSI: Kausi = { alku: "2026-12-01", loppu: "2027-01-10" };
/** Tapaninpäivän jälkeen rivin Järjestä-peli vaihtuu joululauluista uuteen vuoteen. */
export const UUSIVUOSI_ALKAEN = "2026-12-27";
