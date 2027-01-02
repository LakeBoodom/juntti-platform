// SEURAAVA PELI AUKI TULOKSESSA (Heikki 2.1.2027, CC-brief 1). Palvelin antaa ehdokkaat ja niiden oikean ensimmäisen tehtävän
// (data.ts), selain valitsee pelaamattoman (valinta.ts) ja näyttää sen (jatko/SeuraavaKortti.tsx). Oikeaa vastausta ei ole missään
// tehtävässä: vastaus kulkee osoitteessa (?valinta=) ja peli alkaa sen paljastuksesta.
import type { AihekuvioAvain } from "@/lib/aihekuviot";
import type { Kohde } from "@/lib/vihjepeli/tyypit";
import type { Laatta } from "@/lib/kumpi15/tyypit";

/** Pelin väri tuloskortissa ja seuraavan pelin kortissa (jatko/seuraava.css, data-savy). */
export type Savy =
  | "kumpi" | "yhdista" | "jarjesta" | "kaksi-totta" | "tupla" | "maa" | "euroviisut" | "reitti" | "juna" | "vaalit" | "kartanlukija" | "kelikamera" | "saa"
  | "sudoku" | "kerrostalo" | "aly" | "sanaetsiva" | "kuvavisa" | "mega" | "aikamatka" | "tahdet";

export type Kuva = { src: string; pos?: string; /** Lippu, vaakuna tai maalaus kokonaisena. */ koko?: true };
export type Pala = { nimi: string; kuva?: Kuva | null; /** Toinen rivi: puolue tai vaalipiiri. */ alla?: string };
export type RiviKortti = { nimi: string; tarkenne?: string | null; kuva: string | null };
export type Vaihtoehto = { teksti: string; kuva?: Kuva | null; /** Osoitteen arvo, jos se ei ole järjestysnumero. */ arvo?: string };

/** Tehtävän näkymä. Vastauksen arvo osoitteessa on näkymän kertoma. */
export type Tehtava =
  /** valinta = 1 | 2 */
  | { laji: "kumpi"; kysymys: string; kohteet: [string, string]; laatat: [Laatta, Laatta] | null; ikoni: string | null }
  /** valinta = k0–k4 | f0–f6 (paikka näkymässä, ei tunniste: kohteella ja faktalla on sama tunniste) */
  | { laji: "yhdista"; kysymys: string; kuvana: boolean; kohteet: { nimi: string; kuva: Kuva | null }[]; faktat: { teksti: string; kuva: Kuva | null }[] }
  /** valinta = 0 | 1 | 2 (paikka rivissä) */
  | { laji: "rivi"; kysymys: string; uusi: RiviKortti; rivi: (RiviKortti & { arvo: string })[]; paikat: string[] }
  /** valinta = vaihtoehdon numero (1…) tai sen arvo */
  | { laji: "valinta"; kysymys: string; kuva?: Kuva | null; vaihtoehdot: Vaihtoehto[]; /** Pelin oma asettelu: väitteet numeroituina, kuvakortit tai pitkä rivi. */ asettelu?: "vaitteet" | "kortit" | "ruudut" | "laatat" | "rivit"; lisa?: string | null; /** Annetut nimet tai tyhjät paikat ennen vaihtoehtoja. */ lokerot?: string[]; vihjeet?: string[] }
  /** Sanasokkelo, neljä saraketta. valinta = ruudun numero (1…), lähdön viereiset. */
  | { laji: "sokkelo"; kysymys: string; sanat: string[]; maali: number }
  /** Selaimessa arvottava lauta (jatko/Pulma.tsx). valinta = ruudun numero (1…). */
  | { laji: "pulma"; kysymys: string; peli: "kahvisudoku"; koko: 6 | 9; taso: "helppo" | "keskitaso" | "vaikea" }
  | { laji: "pulma"; kysymys: string; peli: "kerrostalokyttaaja"; taso: "helppo" | "keskivaikea" | "vaikea" }
  /** Kirjoitettava vastaus, valinta = kohteen tunnus. Nimilista tulee sivulta (ehdotukset). */
  | { laji: "arvaus"; /** Ehdotusten nimilista, null = vapaa teksti. */ lista: Nimilista | null; vihje?: string; kuva?: Kuva | null; lokerot?: string[]; kentta: string; nappi: string }
  /** Reitti lähdöstä maaliin, palat pelin lähtöjärjestyksessä. valinta = palan numero (1–6): peli alkaa se valittuna. */
  | { laji: "reitti"; kysymys: string; alku: Pala; loppu: Pala; palat: Pala[] }
  /** Pelilaudan alkutilanne: kosketus avaa pelin samalla tehtävällä. valinta puuttuu. */
  | { laji: "lauta"; kysymys: string; lauta: Lauta; kehote: string };

export type Nimilista = "maat" | "paikat";

/** Pelilaudan alkutilanne tiiviinä. */
export type Lauta =
  | { tyyppi: "ruudukko"; /** Rivit ruutuina: teksti, tyhjä tai estetty. */ ruudut: (string | null)[][]; alueet?: number[][]; muoto: "sudoku" | "kerrostalo" | "sana" }
  | { tyyppi: "kuva"; kuva: Kuva }
  | { tyyppi: "sanat"; sanat: string[] };

export type Ehdokas = {
  /** Pelattujen tunnus (lib/pelatutPelit): "kumpi:tv". */
  avain: string;
  /** Aihenapin teksti. */
  nimi: string;
  /** Sama aihe samalla sarjalla: linkki ja vastauksen osoitteen alku. */
  href: string;
  /** Yläkulman merkki: aihe isolla ("JALKAPALLO", "VIHJE 1/5"). */
  merkki: string;
  /** Laskuri oikealla ("1/15", "Yritys 1/6"). */
  laskuri?: string;
  kuvio?: AihekuvioAvain;
  /** Koko, taso tai aihe (lib/seuraavapeli/ensin.ts): juuri pelatun asetuksen ehdokas avataan ensin. */
  asetus?: string;
  /** Saman peliperheen toinen peli samassa ryhmässä: oma väri ja muoto. */
  savy?: Savy;
  muoto?: string;
  tehtava: Tehtava;
};

/** Saman pelin aiheet tai kierrokset. Ryhmät käydään järjestyksessä: seuraava vasta, kun edellisessä ei ole pelaamatonta. */
export type Ryhma = {
  /** Pelimuoto: väri, mittaus ja Kokeile heti -rivin karsinta (promon avain). */
  muoto: string;
  savy: Savy;
  /** "Seuraava Kumpi?" */
  otsikko: string;
  kaikki: { href: string; teksti: string } | null;
  ehdokkaat: Ehdokas[];
  /** true = ehdokas on aina uusi kierros, joten pelattu ei sulje sitä pois. */
  ainaUusi?: true;
  /** Pelattua ei voi pelata uudelleen (päivän kierros): se jää pois myös aihenapeista. */
  vainPelaamattomat?: true;
};

export type SeuraavaData = { /** Juuri pelattu (jatko/PelinJalkeen). */ peli: string; ryhmat: Ryhma[]; /** Kirjoitettavan vastauksen ehdotukset. */ nimet?: Partial<Record<Nimilista, Kohde[]>> };

export const AIHENAPPEJA = 7;
export const VALINTA = "valinta";
export const vastausHref = (href: string, valinta: string) => `${href}${href.includes("?") ? "&" : "?"}${VALINTA}=${encodeURIComponent(valinta)}`;
