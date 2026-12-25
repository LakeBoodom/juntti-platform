// VISASIVU 3 (Heikki 25.12.2026) — jaetun lohkon tyypit (palvelin + selain).

export type Visakortti3 = { id: string; nimi: string; href: string; kuva: string | null; kuvaPos?: string };

/** Pelimuoto Kokeile-korteissa ja Samasta aiheesta -rivillä: sama peli ei näy sivulla kahdesti. */
export type Peli3 = "kumpi" | "jarjesta" | "mika-maa" | "kaksi-totta" | "kartta";

export type Samasta3 = {
  /** Vahvin yhteys ensin. Selain näyttää kaksi ensimmäistä pelaamatonta. */
  visat: Visakortti3[];
  peli: { laji: Peli3; nimi: string; teksti: string; href: string } | null;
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
  /** Tietopelit päivän järjestyksessä: kortiksi tulee ensimmäinen, jota sivulla ei vielä ole. */
  tietopelit: Tietopeli3[];
  /** Kerrostalokyttääjä on julkaistu. */
  kerrostalo: boolean;
};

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
