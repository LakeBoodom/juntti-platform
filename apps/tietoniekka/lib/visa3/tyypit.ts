// VISASIVU 3 (Heikki 25.12.2026) — jaetun lohkon tyypit (palvelin + selain).
import type { Promo } from "@/lib/kokoelmat/runko3/promot";

export type Visakortti3 = { id: string; nimi: string; href: string; kuva: string | null; kuvaPos?: string };

/** Pelimuoto: sama peli ei näy sivulla kahdessa osiossa. */
export type Peli3 =
  | "kumpi" | "jarjesta" | "kaksi-totta" | "mega" | "kuvavisa"
  | "mika-maa" | "mika-maa-euroviisut" | "rajanaapurit" | "kuntaliitos" | "kelikamera" | "junankuljettaja" | "saaniekka" | "vaalipiiriketju";
/** `id` = pelin tunniste moottorissa (lib/suositukset/pelit.ts). */
export type Samastapeli3 = { id: string; laji: Peli3; nimi: string; teksti: string; href: string };

export type Samasta3 = {
  /** Moottorin järjestys, enintään 12. Selain näyttää kuusi ensimmäistä pelaamatonta. */
  visat: Visakortti3[];
  /** Yksi tai kaksi. */
  pelit: Samastapeli3[];
  /** Kokoelma, henkilösivu tai kaupunkisivu. */
  linkki: { href: string; teksti: string };
};

export type Vaihtoehto3 = { nimi: string; kuva: string | null; varit: [string, string] | null };
export type Paivarivi3 = { nimi: string; teksti: string; href: string };

/** Sama kaikille kävijöille koko päivän (Sääniekka vaihtuu klo 5.30 ja 18.30). */
export type Paiva3 = {
  iso: string;
  /** "PE 25.12." */
  pvm: string;
  visa: (Paivarivi3 & { quizId: string }) | null;
  saa: (Paivarivi3 & { tunnus: string }) | null;
  sankari: (Paivarivi3 & { quizId: string }) | null;
  kelikamera: Paivarivi3 | null;
  /** Kokoelmasivujen Ajankohtaista nyt -rivit: juhlat, kaudet ja kahden viikon sisällä olevat lähtölaskennat. */
  tapahtumat: Paivarivi3[];
  /** Kaikki kolme tietopelikorttia (promokirjasto). */
  tietopelit: Tietopeli3[];
  /** Toimituksen lista järjestyksessä (lib/suositukset/suosittelee.ts), vain voimassa olevat ja pelattavat. */
  suosittelee: Suosittelu3[];
};

export type Suosittelu3 =
  | { kohde: "aikamatka" | "tupla"; promo: Promo }
  | { kohde: "mika-maa" | "kumpi"; peli: Tietopeli3 }
  | { kohde: "kerrostalokyttaaja" };

export type Tietopeli3 =
  | { laji: "mika-maa"; nimi: string; otsikko: string; href: string; siluetti: string; laatikko: [number, number, number, number]; vihje: string }
  | { laji: "kumpi"; nimi: string; otsikko: string; href: string; kysymys: string; vaihtoehdot: [Vaihtoehto3, Vaihtoehto3] }
  | { laji: "jarjesta"; nimi: string; otsikko: string; href: string; kortit: string[] };

/** Visasivun näkymät ennen peliä ja tuloksen jälkeen (GameQuiz.visa3). */
export type Visa3 = {
  /** Aiheen väri. Jalkapallon pelin korosteväri on lime, joka on varattu avauskysymykselle, joten täällä kokoelmasivun vihreä. */
  vari: string;
  /** Otsikon yläpuolinen aihe ("Jääkiekko"). */
  aihe: string;
  /** Vaakakuva kaistana, henkilö pienenä 3:4-kuvana; null = aiheen värinen otsikkopaneeli. */
  kuva: { muoto: "kaista" | "henkilo"; src: string; srcSet: string | null; pos: string } | null;
  samasta: Samasta3 | null;
  /** Visan oma kokoelma jää pois Selaa aiheittain -tiilistä. */
  kokoelmaHref: string;
};
