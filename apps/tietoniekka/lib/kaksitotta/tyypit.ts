// KAKSI TOTTA, YKSI TARUA — datan ja kortin tyypit (Heikki 5.12.2026). Puhdas moduuli (ei DB-riippuvuutta).
// Aiheen faktat ovat yksittäisiä väitteitä (TIETOMALLI: yksi väite per fakta). Taru = sama väite yhdellä muutetulla
// yksityiskohdalla, joten paljastus voi näyttää oikean version. Sama muoto käy myöhemmin muille aiheille ja
// entity_facts-taululle (tosi = text, taru = väärä muunnelma).

export type KtFakta = {
  id: string;
  /** Samaa yksityiskohtaa koskevat faktat (sama vuosi, sijoitus, kappale…) eivät koskaan ole samassa kortissa. */
  ryhma: string;
  /** 1 = moni seuraaja tietää, 2 = seuraaja voi muistaa, 3 = harva tietää. */
  taso: 1 | 2 | 3;
  tosi: string;
  /** Varmasti väärä mutta uskottava muunnelma; null = faktaa käytetään vain totena väitteenä. */
  taru: string | null;
  lahde: string;
};

export type KtAihe = {
  id: string;
  nimi: string;
  /** Lyhyt tarkenne nimen alle ("Suomi 2006"). */
  tarkenne: string;
  /** Aiheet, joiden faktat voivat paljastaa tämän aiheen tarun (Irlanti ↔ Johnny Logan): ei samaan kierrokseen. */
  liittyy?: string[];
  faktat: KtFakta[];
};

export type KtData = { aiheet: KtAihe[] };

export type KtVaite = {
  teksti: string;
  tosi: boolean;
  /** Tarulle: oikea versio paljastukseen. */
  oikaisu?: string;
};

/** Yksi pelikortti: aihe ja kolme väitettä, joista yksi on tarua. */
export type KtKortti = {
  aihe: string;
  nimi: string;
  tarkenne: string;
  vaitteet: [KtVaite, KtVaite, KtVaite];
  /** Tarun paikka 0–2. */
  taru: 0 | 1 | 2;
  /** Tarun faktan id (kirjaukseen ja testeihin). */
  faktaId: string;
};
