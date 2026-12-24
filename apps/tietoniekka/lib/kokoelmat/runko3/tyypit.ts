// KOKOELMARUNKO 3 — asetusmalli (CC_BRIEF_KOKOELMARUNKO_MUSIIKKI_PILOTTI, Heikki 24.12.2026). Yksi runko kaikille
// kokoelmille: uusi kokoelma on uusi asetustiedosto, ei uutta sivukoodia. Visat ja osioiden jäsenyydet tulevat
// nykyisestä kokoelma-asetuksesta (Kokoelma, lib/kokoelmat/<slug>.ts); tässä on vain uuden rungon oma sisältö.
import type { Kausi } from "@/lib/kausi";
import type { RyhmaKey } from "@/lib/henkiloRyhmat";
import type { Kokoelma } from "../tyypit";
import type { PromoAvain } from "./promot";

export type Lahtolaskenta = {
  /** Tapahtuman päivä "2027-02-20". Rivi poistuu, kun päivä on mennyt. */
  pvm: string;
  /** "UMK-finaaliin: lämmittele Euroviisuilla" (luku ja "päivää" tulevat eteen). */
  teksti: string;
  /** Teksti tapahtumapäivänä, kun edessä lukee "Tänään". */
  tanaan: string;
  href: string;
};
export type Kausirivi = { kausi: Kausi; /** "Joulu" */ merkki: string; teksti: string; href: string };

/** Laura ja Mikko suosittelevat: visa toisesta kokoelmasta (nimi ja kuva datasta) tai peli. */
export type Suositus = { visa: string } | { merkki: string; vari: string; nimi: string; href: string; kuva: string; kuvaPos?: string };

export type Runko3Asetus = {
  kokoelma: Kokoelma;
  /** Yläotsikon ja aksentin väri tummalla pohjalla (≥ 4,5:1). */
  aksentti: string;
  /** h1:n koukku; aihesana (kokoelma.nimi) on samassa h1:ssä yläotsikkona. */
  koukku: string;
  /** Upotetun visan slug. */
  sisaanheitto: string;
  pelit: {
    otsikko: string;
    /** Kumpi?-teema. */
    kumpi?: string;
    /** Järjestä-pakka ja kortin tehtävä. */
    jarjesta?: { pakka: string; kysymys: string };
    /** Tupla tai kuitti -teema. */
    tupla?: string;
  };
  ajankohtaista: {
    /** Synttärit: henkilöryhmät, joiden julkaistut visat sopivat kokoelmaan. */
    synttarit?: RyhmaKey[];
    laskennat?: Lahtolaskenta[];
    kaudet?: Kausirivi[];
  };
  /** Promot kiertävät päivittäin tässä joukossa; sivulla ei koskaan samaa kahdesti. */
  promot: PromoAvain[];
  /** Tupla-promon aihe, kun kokoelman Pelaa-osiossa ei ole Tuplaa. Vain kokoelmaan kuuluva aihe. */
  tuplaPromo?: string;
  /** Osioiden järjestys ja otsikot; slug = kokoelman osio. Listaamattomat tulevat perään omilla nimillään. */
  osiot: { slug: string; otsikko?: string }[];
  /** Kolme korttia muista aiheista Päivän visan lisäksi. Puuttuva → muiden kokoelmien suosituimmat visat. */
  suositukset?: Suositus[];
  muualla: { otsikko: string; linkit: { nimi: string; href: string }[] };
};
