// VISASIVU 3 (Heikki 25.12.2026) — jaetun lohkon tyypit (palvelin + selain).
import type { SaaKorttiData } from "@/components/tn20/etusivu5/SaaniekkaKortti";
import type { KkNosto } from "@/lib/kelikamera/data";
import type { Kokoelmabanneri } from "@/lib/promo/kokoelmabannerit";
import type { Pelipromo } from "@/lib/promo/tyypit";
import type { Kohde3 } from "@/lib/suositukset/suosittelee";

export type Visakortti3 = { id: string; nimi: string; href: string; kuva: string | null; kuvaPos?: string };

/** Pelimuoto: sama peli ei näy sivulla kahdessa osiossa. */
export type Peli3 =
  | "kumpi" | "jarjesta" | "kaksi-totta" | "mega" | "kuvavisa"
  | "mika-maa" | "mika-maa-euroviisut" | "rajanaapurit" | "kuntaliitos" | "kelikamera" | "junankuljettaja" | "saaniekka" | "kartanlukija" | "vaalipiiriketju";
/** `id` = pelin tunniste moottorissa (lib/suositukset/pelit.ts). */
export type Samastapeli3 = { id: string; laji: Peli3; promo: Pelipromo };

export type Samasta3 = {
  /** Moottorin järjestys, enintään 12. Selain näyttää kuusi ensimmäistä pelaamatonta. */
  visat: Visakortti3[];
  /** Yksi tai kaksi. */
  pelit: Samastapeli3[];
  /** Kokoelma, henkilösivu tai kaupunkisivu. */
  linkki: { href: string; teksti: string };
};

/** Sisaraiheen visat ("Muuta urheilua"): saman kokoelman muut aiheet. */
export type Sisar3 = { otsikko: string; visat: Visakortti3[] };

/** Kuva näkyy vain tietokoneella (≥ 768 px). */
export type Paivarivi3 = { nimi: string; teksti: string; href: string; kuva?: string | null; kuvaPos?: string };

/** Sama kaikille kävijöille koko päivän (Sääniekka vaihtuu klo 5.30 ja 18.30). */
export type Paiva3 = {
  iso: string;
  /** "PE 25.12." */
  pvm: string;
  visa: (Paivarivi3 & { quizId: string }) | null;
  saa: (Paivarivi3 & { tunnus: string; kortti: SaaKorttiData }) | null;
  sankari: (Paivarivi3 & { quizId: string }) | null;
  kelikamera: (Paivarivi3 & { kortti: KkNosto }) | null;
  /** Kokoelmasivujen Ajankohtaista nyt -rivit: juhlat, kaudet ja kahden viikon sisällä olevat lähtölaskennat. */
  tapahtumat: Paivarivi3[];
  /** Toimituksen lista järjestyksessä (lib/suositukset/suosittelee.ts), vain voimassa olevat ja pelattavat. */
  suosittelee: Suosittelu3[];
  /** Tuloksen Kokeile heti -rivin täyte: Aikamatka ja etusivun kierto. */
  kokeile: Pelipromo[];
};

/** Tietovisan tuloksen omat osiot (Heikki 1.1.2027). */
export type Tulos3 = {
  /** Visan kokoelma ja enintään 24 ehdokasta, joista selain valitsee kahdeksan. */
  banneri: Kokoelmabanneri | null;
  /** Saman aiheen pelit moottorin järjestyksessä, enintään neljä. */
  pelit: Samastapeli3[];
  /** Kumpi? ja Yhdistä visan kokoelman aiheesta: täytteessä päivän aiheen sijaan. */
  omat: Pelipromo[];
  /** Kokoelma, henkilösivu tai kaupunkisivu. */
  linkki: Samasta3["linkki"];
};

export type Suosittelu3 = { kohde: Kohde3; promo: Pelipromo };

/** Visasivun näkymät ennen peliä ja tuloksen jälkeen (GameQuiz.visa3). */
export type Visa3 = {
  /** Aiheen väri. Jalkapallon pelin korosteväri on lime, joka on varattu avauskysymykselle, joten täällä kokoelmasivun vihreä. */
  vari: string;
  /** Otsikon yläpuolinen aihe ("Jääkiekko"). */
  aihe: string;
  /** Haaste visan nimen rinnalla ("Testaa IFK-tietosi", quizzes.haaste). Eri asia kuin kaverin tulos (GameQuiz.haaste). */
  haaste: string | null;
  /** Vaakakuva kaistana, henkilö pienenä 3:4-kuvana; null = aiheen värinen otsikkopaneeli. */
  kuva: { muoto: "kaista" | "henkilo"; src: string; srcSet: string | null; pos: string } | null;
  samasta: Samasta3 | null;
  sisar: Sisar3 | null;
  tulos: Tulos3 | null;
  /** Ajankohtaista nyt -osion rivit sivun luontihetkellä: korkeus varataan ennen selaimen hakua. */
  tanaanRiveja: number;
  /** Visan oma kokoelma jää pois Lisää pelattavaa -tiilistä. */
  kokoelmaHref: string;
};
