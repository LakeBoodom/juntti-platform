// PELIPROMOT (brief 27.12.2026) — yhden promon data. Palvelin täyttää tekstit ja kuva-alueen (lib/promo/data.ts), komponentti
// (components/tn20/promo/Pelipromo.tsx) vain näyttää ne. Data on pelkkää JSONia: sama promo kulkee myös selaimeen (visasivu).
import type { BanneriPaikka } from "@/lib/saaniekka/saa";

export type KuvaTiedot = { src: string; srcSet?: string; /** object-position */ pos?: string; /** Lähikuvan suurennos. */ zoom?: number };

/** Kumpi?-vaihtoehto. Parin molemmat ovat kuvia (kuva tai paita) tai molemmat tekstilaattoja (lib/promo/kumpikuvat.ts). */
export type KumpiKohde = {
  nimi: string;
  /** "Esittäjä: Kappale" -nimen esittäjä omana rivinään. */
  lisa?: string;
  kuva?: KuvaTiedot & { /** Tunnus (lippu, vaakuna) kokonaisena, ei rajausta. */ tunnus?: true };
  /** Pelipaidan runko ja raita. */
  paita?: [string, string];
};

/** Kuva-alueen sisältö: pelin ydinhetki pelin omasta datasta. */
export type PromoKuva =
  | { laji: "kumpi"; kysymys: string; kohteet: [KumpiKohde, KumpiKohde]; /** "1/10", puuttuu seuravalinnasta. */ nro?: string }
  | { laji: "jarjesta"; otsikko: string; kortit: string[]; paikkoja: number }
  | { laji: "kaksi-totta"; vaitteet: string[] }
  | { laji: "tupla"; potti: number; turva: number }
  | { laji: "mika-maa"; siluetti: string; laatikko: [number, number, number, number]; vihje: string }
  | { laji: "megavisa"; kuva: KuvaTiedot | null; maara: number }
  | { laji: "visapaketti"; nimi: string }
  | { laji: "kuka-olen"; vihje: string }
  | { laji: "kuvavisa"; kuvat: string[] }
  | { laji: "kasvot"; kuvat: KuvaTiedot[] }
  | { laji: "sprintti"; kuva: KuvaTiedot }
  | { laji: "rivi"; kohde: string; vuodet: [string, string] }
  | { laji: "ketju"; ketju: [string, string, string]; irto: string[] }
  | { laji: "kuva"; kuva: KuvaTiedot }
  | { laji: "saa"; paikat: BanneriPaikka[]; lukema: string | null }
  | { laji: "kelikamera"; kuva: KuvaTiedot; paikat: [string, string] | null }
  | { laji: "kerrostalo" };

export type Pelipromo = {
  /** Pelin tunnus: mittaus, kirjasto ja tarkistukset (data-promo). */
  avain: string;
  nimi: string;
  tagi?: string;
  lause: string;
  tieto?: string;
  kehote: string;
  href: string;
  /** Muualta tulevan linkin kohde sivulla (Tähdet: henkilösivun paluulinkki teemavisaan). */
  ankkuri?: string;
  kuva: PromoKuva;
};
