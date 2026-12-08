// AIKAMATKA (Heikki 6.–7.12.2026, CD-paketti kierros 2): pelaaja valitsee vuoden ja pelaa sen vuoden visan.
//
// Kysymykset muodostetaan vuosikorteista (lib/aikamatkaKortit.ts, vain palvelimella). Tämä tiedosto on selaimellekin
// kelpaava: polut, vuosikymmenet ja julkaisukytkin. Pelattavien vuosien lista tulee korteista, ei kovakoodattuna.
//
// Julkaisukytkin: tuotannossa hubi ja vuosisivut ovat 404, kunnes AIKAMATKA_JULKAISTU = true (konsepti §8: julkaisu
// vasta, kun vähintään 1985–2014 on valmis). Esikatselussa ja paikallisesti sivut näkyvät aina.
// JULKAISTU 8.12.2026 (Heikki): vuodet 1917–2026, kortit tagilla aikamatka-vain (ei Kumpi?:ssä).

export const AIKAMATKA_JULKAISTU = true;
export const aikamatkaNakyvissa = () => AIKAMATKA_JULKAISTU || process.env.VERCEL_ENV !== "production";

export const AIKAMATKA_POLKU = "/aikamatka";
export const vuosiSlug = (y: number) => `takaisin-vuoteen-${y}`;
export const vuosiPolku = (y: number) => `${AIKAMATKA_POLKU}/${y}`;
export const vuosikymmenPolku = (alku: number) => `${AIKAMATKA_POLKU}/${alku}-luku`;
export const vuosikymmen = (y: number) => Math.floor(y / 10) * 10;

/** Ensimmäinen pelattava vuosi: itsenäinen Suomi (Heikki 7.12.2026). Valitsin ja listat eivät näytä aiempia vuosia. */
export const AIKAMATKA_ALKU = 1917;

/** Vuosikymmenten tunnistevärit (CD kierros 2; 1910–1950-luvut lisätty 7.12.2026): vain tunnistamiseen, ei
 *  toimintoväreiksi. Kuvaukset Heikki 7.12.2026. Nimet täydessä muodossa ("1920-luku"), koska 20-luku olisi nyt monitulkintainen. */
export type Vuosikymmen = {
  alku: number; nimi: string; vari: string; kuvaus: string;
  /** Vuosikymmenkortin valokuvan kuvaus (alt). Kuva: public/20/aikamatka/vuosikymmenet/<alku>[-640].webp, tekijätiedot
   *  lib/kuvalahteet.ts (kokoelma "aikamatka"). Kuvat valitsi Heikki 7.12.2026. */
  kuvaAlt: string;
};
export const VUOSIKYMMENET: Vuosikymmen[] = [
  { alku: 1910, nimi: "1910-luku", vari: "#A9B4C2", kuvaus: "Itsenäistyminen, sisällissota ja kieltolaki", kuvaAlt: "Itsenäisyyssenaatti marraskuussa 1917, keskellä Svinhufvud" },
  { alku: 1920, nimi: "1920-luku", vari: "#C9A27A", kuvaus: "Nurmen kullat, salakapakat ja radion ensiaskeleet", kuvaAlt: "Helsinki–Nurmijärvi-linja-auto 1920-luvulla" },
  { alku: 1930, nimi: "1930-luku", vari: "#9DBB7E", kuvaus: "Pula-aika, Lapuan liike ja talvisota", kuvaAlt: "Mäntsälän kapina 1932: vartio tiellä" },
  { alku: 1940, nimi: "1940-luku", vari: "#B5ABA0", kuvaus: "Sotavuodet, säännöstely ja jälleenrakennus", kuvaAlt: "Rauhanjuhla Rautatientorilla toukokuussa 1945" },
  { alku: 1950, nimi: "1950-luku", vari: "#7FC8C8", kuvaus: "Helsingin olympialaiset, Armi Kuusela ja Kekkonen", kuvaAlt: "Emil Zátopek 10 000 metrillä Helsingin olympialaisissa 1952" },
  { alku: 1960, nimi: "1960-luku", vari: "#5BB5A2", kuvaus: "Beatles, mustavalko-tv ja kuulento", kuvaAlt: "Rautalankayhtye The Careless 1964" },
  { alku: 1970, nimi: "1970-luku", vari: "#E58A3C", kuvaus: "Virénin kullat, diskokuume ja öljykriisi", kuvaAlt: "Helsingin metron koeajo 1970-luvulla" },
  { alku: 1980, nimi: "1980-luku", vari: "#E26AA6", kuvaus: "Dingo, videovuokraamot ja kasinotalous", kuvaAlt: "Hurriganes Kaivopuistossa 1980" },
  { alku: 1990, nimi: "1990-luku", vari: "#A08CF2", kuvaus: "Lama, kännykät ja ensimmäinen kiekkokulta", kuvaAlt: "Jääkiekon MM-kultajuhlat Esplanadilla 1995" },
  { alku: 2000, nimi: "2000-luku", vari: "#5AAAE8", kuvaus: "Euro, Nokian kultavuodet ja Lordi", kuvaAlt: "Kauppatori juhlii Lordin euroviisuvoittoa 2006" },
  { alku: 2010, nimi: "2010-luku", vari: "#EC7466", kuvaus: "Älypuhelimet, some ja Suomi 100", kuvaAlt: "Leijonien MM-kultajuhlat Kauppatorilla 2011" },
  { alku: 2020, nimi: "2020-luku", vari: "#CDBE8E", kuvaus: "Korona, Nato ja tekoälybuumi", kuvaAlt: "Tyhjä rautatieasema koronakeväänä 2020" },
];
/** Vuosikymmenen vuodet, jotka näytetään (ei ennen AIKAMATKA_ALKU-vuotta eikä tämän vuoden jälkeen). */
export const vuosikymmenenVuodet = (alku: number, tamaVuosi: number) =>
  Array.from({ length: 10 }, (_, i) => alku + i).filter((y) => y >= AIKAMATKA_ALKU && y <= tamaVuosi);
export const vuosikymmenTiedot = (alku: number) => VUOSIKYMMENET.find((v) => v.alku === alku) ?? null;
/** "1990" → "1990-luvulle" (H1 "Takaisin 1990-luvulle"). */
export const vuosikymmenelle = (alku: number) => `${alku}-luvulle`;
