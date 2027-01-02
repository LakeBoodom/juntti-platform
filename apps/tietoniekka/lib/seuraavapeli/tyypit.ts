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
  | { laji: "valinta"; kysymys: string; kuva?: Kuva | null; vaihtoehdot: Vaihtoehto[]; /** Pelin oma asettelu: väitteet numeroituina, kuvakortit tai pitkä rivi. */ asettelu?: "vaitteet" | "kortit" | "ruudut"; lisa?: string | null }
  /** Kirjoitettava vastaus, valinta = kohteen tunnus. Nimilista tulee sivulta (ehdotukset). */
  | { laji: "arvaus"; vihje?: string; kuva?: Kuva | null; lokerot?: string[]; kentta: string; nappi: string }
  /** Pelilaudan alkutilanne: kosketus avaa pelin samalla tehtävällä. valinta puuttuu. */
  | { laji: "lauta"; kysymys: string; lauta: Lauta; kehote: string };

/** Pelilaudan alkutilanne tiiviinä. */
export type Lauta =
  | { tyyppi: "reitti"; alku: string; loppu: string; valissa: number; palat: string[] }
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
};

export type SeuraavaData = { /** Juuri pelattu (jatko/PelinJalkeen). */ peli: string; ryhmat: Ryhma[]; /** Kirjoitettavan vastauksen ehdotukset. */ nimet?: Kohde[] };

export const AIHENAPPEJA = 7;
export const VALINTA = "valinta";
export const vastausHref = (href: string, valinta: string) => `${href}${href.includes("?") ? "&" : "?"}${VALINTA}=${encodeURIComponent(valinta)}`;
