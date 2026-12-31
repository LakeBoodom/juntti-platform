// PELIPROMOT (brief 27.12.2026) — yhden promon data. Palvelin täyttää tekstit ja kuva-alueen (lib/promo/data.ts), komponentti
// (components/tn20/promo/Pelipromo.tsx) vain näyttää ne. Data on pelkkää JSONia: sama promo kulkee myös selaimeen (visasivu).
import type { AihekuvioAvain } from "@/lib/aihekuviot";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import type { Laatta } from "@/lib/kumpi15/tyypit";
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

export type KumpiPromoKohde = Pick<KumpiKohde, "nimi" | "lisa">;

/** Kuva-alueen sisältö: pelin ydinhetki pelin omasta datasta. */
export type PromoKuva =
  | { laji: "kumpi"; kysymys: string; kohteet: [KumpiKohde, KumpiKohde]; /** "1/10", puuttuu seuravalinnasta. */ nro?: string }
  /** Uusi Kumpi? (Claude Design "Pelipromot, Yhdistä ja Kumpi?", 29.12.2026). */
  | {
      laji: "kumpi15"; kysymys: string; kohteet: [KumpiPromoKohde, KumpiPromoKohde];
      /** Kuva-alueet kuten pelin korteissa; null = ei kuvaa kummallakaan. `ikoni` = sarjan kuvake varalle. */
      laatat: [Laatta, Laatta] | null; ikoni: string | null;
      kuvio: AihekuvioAvain; era: string; nro: string;
      /** Vaihtoehdon napautus aloittaa pelin vastaus annettuna. */
      vastaukset: [string, string];
    }
  /** Ensimmäinen pari näytetään yhdistettynä, kaksi muuta ristissä ja niistä ylempi kohde valittuna. */
  | { laji: "yhdista"; era: string; kysymys: string; kuvio: AihekuvioAvain; parit: [string, string][] }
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
  | { laji: "rivi"; kohde: string; vuodet: [string, string]; /** Järjestä: sama kuva-alue pelin violetilla. */ vari?: "jarjesta" }
  /* Hubien uudet kortit (Claude Design 30.12.2026, lib/promo/alypelit.ts). Kuva ei paljasta päivän tehtävän ratkaisua. */
  | { laji: "yhteys"; ryhma: string; laatat: string[]; virheita: number }
  | { laji: "virhe"; peruste: string; /** Rivissä on ihmisiä; muuten tyhjät kortit ilman hahmoa. */ henkiloita: boolean }
  | { laji: "joukko"; kysymys: string; kortit: string[] }
  | { laji: "sokkelo"; lahto: string; askel: string; muut: string[]; maali: string }
  | { laji: "paikat"; vihje: string }
  | { laji: "viitta"; matkat: [paikka: string, km: number][] }
  | { laji: "ketju"; ketju: [string, string, string]; irto: string[] }
  | { laji: "kuva"; kuva: KuvaTiedot }
  | { laji: "saa"; paikat: BanneriPaikka[]; lukema: string | null }
  | { laji: "kelikamera"; kuva: KuvaTiedot; paikat: [string, string] | null }
  | { laji: "kerrostalo" }
  | { laji: "sudoku" }
  | { laji: "sana" };

/** Päivän pelin tila tässä selaimessa. Puuttuu = pelaamatta. */
export type PromoTila = "kesken" | "tehty";

export type Pelipromo = {
  /** Pelin tunnus: mittaus, kirjasto ja tarkistukset (data-promo). */
  avain: string;
  nimi: string;
  tagi?: string;
  lause: string;
  tieto?: string;
  kehote: string;
  /** Kehote, kun päivän peli on kesken tai pelattu. */
  tilaKehote?: Record<PromoTila, string>;
  href: string;
  /** Muualta tulevan linkin kohde sivulla (Tähdet: henkilösivun paluulinkki teemavisaan). */
  ankkuri?: string;
  kuva: PromoKuva;
  /** Päivän älypeli: kortti lukee tilansa selaimen muistista (PaivanPromo). */
  paivan?: { peli: AlyPeli; /** Tehdyn päivän kehote ja osoite, joka arpoo uuden tehtävän. Puuttuu pelistä, jossa on vain päivän tehtävä. */ uusi?: { kehote: string; href: string } };
};
