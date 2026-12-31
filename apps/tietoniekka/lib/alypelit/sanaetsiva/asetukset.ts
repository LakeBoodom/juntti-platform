// SANAETSIVÄ — nimi, osoite, tunnusväri, tekstit ja julkaisupäivä yhdessä paikassa (brief 30.12.2026). Jos nimi vaihtuu: muuta tätä
// tiedostoa ja lisää vanhasta osoitteesta 301 (next.config). Tunniste `sanaetsiva` (mittaus, Älypassi) pysyy samana.
// Briefin kieltämä kaksisanainen työnimi ei saa näkyä missään tekstissä (scripts/sanaetsiva-tarkistus.ts).
export type SanaAihe = "talvi" | "juhlat" | "luonto" | "ruoka" | "urheilu" | "musiikki" | "koti" | "kaupunki" | "elaimet" | "ihmiset";

export const YRITYKSIA = 6;
export const KIRJAIMIA = 5;

export const SANAETSIVA = {
  /** Tuotannossa näkyvissä tästä päivästä alkaen (Suomen aika), jotta Älypassin koko ei muutu kesken päivän. */
  alku: "2027-01-01",
  nimi: "Sanaetsivä",
  osoite: "sanaetsiva",
  /** Kortin ja jakokuvan pohja. */
  vari: "#8f2d9c",
  /** Sama sävy tekstinä tummalla pohjalla (Älypelien `--c`). */
  tekstivari: "#e6a8ef",
  tagi: "Sana-arvoitus",
  lause: "Viisi kirjainta, kuusi yritystä. Uusi sana joka päivä.",
  pitka: "Yksi sana päivässä, sama kaikille. Jokainen arvaus kertoo, mitkä kirjaimet osuivat.",
  kehote: { uusi: "Arvaa sana", kesken: "Jatka", tehty: "Katso tulos" },
  saanto: "Arvaa viisikirjaiminen sana kuudella yrityksellä.",
  seoOtsikko: "Sanaetsivä – suomenkielinen sananarvauspeli",
  kuvaus: "Sanaetsivä on suomenkielinen sananarvauspeli. Ratkaise viisikirjaiminen sana-arvoitus kuudella yrityksellä. Uusi sana joka päivä, sama kaikille.",
  jako: {
    perus: "Sanaetsivä: viisi kirjainta, kuusi yritystä. Kokeile itse:",
    oikein: (yrityksella: string) => `Ratkaisin Sanaetsivän ${yrityksella} yrityksellä. Kokeile itse:`,
    /** Häviön jakoteksti (Heikki hyväksyi 31.12.2026). */
    vaarin: "Sanaetsivä vei tällä kertaa voiton. Kokeile itse:",
  },
} as const;

export const YRITYKSELLA = ["yhdellä", "kahdella", "kolmella", "neljällä", "viidellä", "kuudella"];
export const AIHEEN_NIMI: Record<SanaAihe, string> = {
  talvi: "talvi", juhlat: "juhlat", luonto: "luonto", elaimet: "eläimet", ruoka: "ruoka", urheilu: "urheilu ja liikunta", musiikki: "musiikki", koti: "koti", kaupunki: "kaupunki", ihmiset: "ihmiset",
};
/** Aiheen kokoelma (lib/kokoelmat/rekisteri.ts): ensimmäinen avoin. Sää tulee talvelle, kun kokoelma on rekisterissä. */
export const AIHEEN_KOKOELMAT: Partial<Record<SanaAihe, string[]>> = {
  talvi: ["saa", "luonto"], juhlat: ["juhlat"], luonto: ["luonto"], elaimet: ["luonto"], urheilu: ["urheilu"], musiikki: ["musiikki"], kaupunki: ["kaupungit"],
};
