// ÄLYPELIT 1.0 — yhteiset tietotyypit (Heikki 18.12.2026, paketti Alypelit-1.0, proto 1.4).
// Pelimuodot (luettelo ja määrä: pelit.ts): Kerrostalokyttääjä, Sanaetsivä, Sanasokkelo, Kahvisudoku, Rakenna rivi, Etsi virhe, Löydä yhteys, Kuka kuuluu joukkoon?, Kuka istuu missä? (Leffailta).
// Sisältömoduulit (lib/alypelit/sisalto/*) tuottavat näitä tyyppejä; päivän valinta (paiva.ts) ja pelit lukevat samaa
// tehtävää, joten hubin nosto ja peli näyttävät aina saman version. Tavallinen moduuli: kelpaa selaimeen.

export type AlyPeli = "kerrostalokyttaaja" | "sanaetsiva" | "sanasokkelo" | "rakenna-rivi" | "etsi-virhe" | "loyda-yhteys" | "joukko" | "leffailta" | "kahvisudoku";

/* ───────── Sanasokkelo ───────── */
export type SokkeloTaso = "helppo" | "keskivaikea" | "vaikea";
/** Yksi ruudukko. Ruudut rivi kerrallaan vasemmalta oikealle, neljä saraketta. Lähtö on aina ruutu 0. */
export type Sokkelo = {
  /** Pysyvä tunniste, ei muutu sisällön päivittyessä ("s-001"). */
  id: string;
  taso: SokkeloTaso;
  /** Rivien määrä: helppo 4, keskivaikea 5, vaikea 6. Sarakkeita aina 4. */
  rivit: number;
  /** rivit × 4 sanaa pienillä kirjaimilla. */
  sanat: string[];
  /** Maaliruudun indeksi. */
  maali: number;
  /** Yksi tarkistettu ratkaisureitti (ruutuindeksit, alkaa 0:sta ja päättyy maaliin). Vihje ja ratkaisunäkymä. */
  ratkaisu: number[];
};

/* ───────── Leffailta (Kuka istuu missä?) ───────── */
/** Vihjetyypit (proton numerointi):
 *  0 a istuu keskellä · 1 a istuu jommassakummassa päässä · 2 a istuu heti b:n vasemmalla puolella ·
 *  3 a istuu jossain b:n vasemmalla puolella · 4 a:n ja b:n välissä istuu yksi ystävä · 5 a ja b istuvat vierekkäin ·
 *  6 a ja b eivät istu vierekkäin. a ja b ovat nimi-indeksejä (0–4). */
export type LeffaVihje = [tyyppi: 0 | 1 | 2 | 3 | 4 | 5 | 6, a: number, b: number];
export type LeffaPulma = {
  id: string;
  /** Viisi etunimeä; nimi-indeksit viittaavat tähän. */
  nimet: [string, string, string, string, string];
  /** Oikea järjestys istuimille 1–5 vasemmalta oikealle (nimi-indeksit). Täsmälleen yksi 120:stä täyttää vihjeet. */
  ratkaisu: [number, number, number, number, number];
  vihjeet: LeffaVihje[];
  /** 1 alkulämmittely, 2 pähkinä, 3 haaste. */
  vaikeus: 1 | 2 | 3;
};

/* ───────── Löydä yhteys ───────── */
export type YhteysRyhma = { nimi: string; kohteet: [string, string, string, string] };
export type YhteysRuudukko = {
  id: string;
  /** Aihe hubissa ja jaossa ("Suomen kaupungit"). */
  aihe: string;
  /** Noston kysymys ("Mitkä kaupungit ovat samasta maakunnasta?"). */
  kysymys: string;
  /** Pelin ohjerivi ("Etsi neljä samaan maakuntaan kuuluvaa kaupunkia."). */
  ohje: string;
  ryhmat: [YhteysRyhma, YhteysRyhma, YhteysRyhma];
  /** Teemakuvan avain (lib/alypelit/kuvat.ts) tai null → graafinen varakuva. */
  kuva: string | null;
  /** Lähde- ja tarkistusmerkintä (toimitus): mistä ryhmäjäsenyys tarkistettu. */
  lahde: string;
  /** "musiikki" = esittäjäsuhteet tarkistettu erikseen (alkuperäisesitys). */
  laji?: "musiikki" | "paikat" | "ihmiset" | "luonto" | "elaimet" | "muu";
};

/* ───────── Kuka kuuluu joukkoon? ───────── */
export type JoukkoTehtava = {
  /** Kolme lähtönimeä. */
  lahto: [string, string, string];
  /** Kaksi oikeaa täydentäjää. */
  oikeat: [string, string];
  /** Neljä harhautinta: kukaan ei täytä ehtoa (tarkistettu datasta). */
  vaarat: [string, string, string, string];
  vihje: string;
  /** Perustelu ratkaisussa: "Kaikki viisi ovat valtioiden pääkaupunkeja." */
  perustelu: string;
};
export type JoukkoSarja = {
  id: string;
  /** "Tunnetut suomalaiset", "Maailman paikat". */
  aihe: string;
  /** Paikoista "Mitkä kuuluvat joukkoon?", ihmisistä "Kuka kuuluu joukkoon?". */
  otsikko: "Kuka kuuluu joukkoon?" | "Mitkä kuuluvat joukkoon?";
  tehtavat: [JoukkoTehtava, JoukkoTehtava, JoukkoTehtava];
  kuva: string | null;
  lahde: string;
};

/* ───────── Rakenna rivi ja Etsi virhe (järjestyspakoista) ───────── */
export type RiviKohde = {
  /** Pysyvä tunniste (fact_entities.id:n alku tai sisällön oma avain). */
  id: string;
  nimi: string;
  /** Lajitteluarvo (vuosi tai luku). */
  arvo: number;
  /** Näytettävä arvo ("1987", "2 858 km²"). */
  teksti: string;
  /** Oma kopio muotokuvasta tai null. */
  kuva: string | null;
  /** Tarkenne, esim. euroviisuissa kappale. */
  tarkenne?: string | null;
};
