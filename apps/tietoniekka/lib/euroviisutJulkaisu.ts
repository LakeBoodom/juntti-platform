// EUROVIISUJEN JULKAISUKYTKIN (Heikki 28.11.2026). Yksi kytkin kaikelle Euroviisut-sisällölle: kokoelmasivu
// (lib/kokoelmat/euroviisut.ts), Kumpi? Euroviisut (lib/kumpi/teemat.ts) ja pelirekisterin kortti (lib/pelimuodot.ts).
// Oma pieni moduuli, jotta selaimeen menevät moduulit voivat tuoda sen ilman kokoelma-asetuksia.
// Tuotanto avautuu vasta, kun Heikki päättää julkaista ja tämä vaihdetaan true:ksi. Esikatselu näyttää kaiken aina.
/* Julkaistu 8.12.2026 (Heikki: "Vie tuotantoon"). */
export const EUROVIISUT_JULKAISTU = true;

/** Ei etusivun automaattinostoja ennen UMK:ta / kevättä (Heikki 8.12.2026): kokoelman omat visat pois etusivun vaihtuvasta
 *  nostosta ja Laura ja Mikko -varasta. Päivän visan täyttö kannassa (migraatio paivan_visa_ei_euroviisuja_ennen_kevatta).
 *  Ei koske artistivisoja (euroviisut-artistit) eikä Pelaa aiheittain -korttia. Keväällä: false → true + kannan migraatio. */
export const EUROVIISUT_ETUSIVUN_NOSTOISSA = false;
const NOSTOTAUKO_TAGIT = ["euroviisut-historia", "euroviisut-suomi-umk"];
export const euroviisuNostotauolla = (c: { section_tags?: string[] | null }) =>
  !EUROVIISUT_ETUSIVUN_NOSTOISSA && (c.section_tags ?? []).some((t) => NOSTOTAUKO_TAGIT.includes(t));
