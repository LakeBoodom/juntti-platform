// NOSTALGIAN JULKAISUKYTKIN (Heikki 9.12.2026, CC-brief "Nostalgia-kokoelmasivu"). Yksi kytkin kaikelle Nostalgia-
// sisällölle: kokoelmasivu /kokoelma/nostalgia, valikkolinkki, V7-tiilet (Tv, Musiikki, Historia), Kumpi? Nostalgia ja
// Järjestä-pakat. Tuotannossa kaikki pysyy piilossa (sivu 404), kunnes Heikki antaa luvan ja tämä vaihdetaan true:ksi.
// Esikatselu (VERCEL_ENV ≠ production) näyttää kaiken aina. Oma pieni moduuli, jotta selaimeen menevät moduulit voivat
// tuoda sen ilman kokoelma-asetuksia.
export const NOSTALGIA_JULKAISTU = false;

/** Palvelimella: sivu auki (julkaistu tai esikatselu). */
export const nostalgiaNakyvissa = () => NOSTALGIA_JULKAISTU || process.env.VERCEL_ENV !== "production";

/** Selaimessakin toimiva versio (valikko): Vercel välittää NEXT_PUBLIC_VERCEL_ENV:n buildiin. Paikallisesti auki. */
export const nostalgiaValikossa = NOSTALGIA_JULKAISTU || (process.env.NEXT_PUBLIC_VERCEL_ENV ?? "development") !== "production";

/** Kokoelman jäsenyys: quizzes.section_tags sisältää tämän (visa pysyy myös omassa kokoelmassaan). */
export const NOSTALGIA_TAGI = "nostalgia";
