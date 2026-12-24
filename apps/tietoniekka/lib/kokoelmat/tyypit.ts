// KOKOELMARUNKO — asetusmalli (TOTEUTUSBRIEF "Kokoelmasivun runko ja pelikehys" §1, 19.10.2026).
// Periaate: yhteinen runko, oma iho, yksi tunnusosa. Kokoelma on dataa: uusi kokoelma, osio tai visa
// syntyy ilman sivukohtaista koodia. Visat osioihin tulevat quizzes.section_tags-sarakkeesta (S3).

export type KokoelmaOsio = {
  /** Osiotunniste = quizzes.section_tags-arvo. */
  slug: string;
  eyebrow?: string;
  title: string;
  /** V3-chipin teksti (oletus title). */
  chip?: string;
  /** Visan slug, joka nostetaan osion B-kortiksi (S1). */
  featured?: string;
  /** Aikajanan (V4) vuosirivi, esim. "1809–1917". */
  vuodet?: string;
  /** Käsin asetettu visajärjestys (slugit, Heikki 14.11.2026: arvokkaimmasta vähiten arvokkaaseen). Listaamattomat
      visat tulevat perään tavallisessa järjestyksessä. featured voittaa tämänkin. */
  jarjestys?: string[];
  /** Osion visat näillä tageilla (oletus [slug]): kaksi tagia yhteen osioon ilman kantamuutosta (Euroviisut 8.12.2026). */
  tagit?: string[];
  /** Yksittäiset visat (slug) osioon tagista riippumatta ja pois osiosta (Carola artisteihin, Euroviisut 8.12.2026). */
  visat?: string[];
  pois?: string[];
  /** Vain visat, joiden oma quizzes.collection on jokin näistä (Nostalgia 9.12.2026: osiot tagin saaneista visoista
   *  niiden oman kokoelman mukaan, esim. tv → "Tv ja viihde"). */
  kokoelmat?: string[];
};

export type Tunnusosa = "aikajana" | "laskuri" | "sijoitusnauha" | "synttarit";
export type Pääteema = "viihde" | "urheilu" | "tieto";

export type Kokoelma = {
  slug: string;
  /** Näkyvä nimi (murupolku, V7-kortti). */
  nimi: string;
  eyebrow: string;
  /** h1; highlight korostetaan teemavärillä h1:n lopussa. */
  title: string;
  highlight?: string;
  /** Vaihtoehtoinen h1 (title + highlight), näytetään vain esikatselussa parametrilla ?h1=b (Euroviisut 28.11.2026). */
  h1B?: { title: string; highlight?: string };
  /** ≤ 2 riviä 390 px:ssä. */
  ingress: string;
  /** Teemaväri = mestaruusmerkin väri. */
  accent: string;
  /** image "" = kuvaa ei vielä ole → raidallinen paikka (CD 6a). */
  hero: { image: string; focalX?: number; focalY?: number; alt: string };
  /** Heron Pelaa-napin kohde: ensikävijälle suosituin, palaavalle seuraava pelaamaton. */
  cta: "suosituin" | "seuraava" | "arvo";
  /** Heron napin kiinteä ensikävijän visa (slug) päivän noston sijaan (Nostalgia: Markka-ajan Suomi, Heikki 10.12.2026). */
  ctaVisa?: string;
  /** V3-otsikko ja osion lopun "↑ <nimi>" -linkki. */
  osiotNimi: string;
  sections: KokoelmaOsio[];
  signature?: Tunnusosa;
  /** V4:n eyebrow ja otsikko (aikajana: "Aikajana" / "Seitsemän aikakautta"). */
  tunnusosaTeksti?: { eyebrow: string; otsikko: string };
  /** true = V4 korvaa V3:n (aikajana). */
  signatureReplacesNav?: boolean;
  /** V7-naapurit; tyhjä → sama pääteema ja suosituimmat (S6). */
  related?: string[];
  /** Lasten visat (target_age 4-7 / 8-12) mukaan ikämerkinnällä, kun /lapset on näkyvissä (Juhlat). */
  lapset?: boolean;
  /** Visa näytetään vain ensimmäisessä osiossa, johon se kuuluu (Juhlat: lähin juhla). */
  uniikitOsiot?: boolean;
  /** Heron napin selite ensikävijälle (oletus ei selitettä), esim. "Lähin juhla: Halloween 31.10.". */
  ctaSelite?: string;
  /** Visojen järjestys osion sisällä: suosio (oletus) tai aika (julkaisujärjestys, Historian aikakaudet). */
  jarjestys?: "suosio" | "aika";
  /** Tulossa-rivit näkyviin (nyt vain historia). */
  showSoon?: boolean;
  /** Mestaruus (metapeli, piilossa METAPELI_ENABLED-lipun takana). */
  mastery: { name: string; icon: string };
  /** Mistä kokoelman visat haetaan (quiz_cards). */
  /** sectionTags: true = kokoelman visat ovat ne, joilla on jokin tämän kokoelman osiotageista
   *  (uusi kokoelma ilman omaa collection-arvoa, esim. Euroviisut; visa voi kuulua useaan kokoelmaan). */
  haku: { collection?: string; category?: string; sectionTags?: boolean };
  /** Esikatselussa (VERCEL_ENV ≠ production) myös luonnosvisat näkyvät ja ovat pelattavissa (lib/kokoelmat/luonnokset.ts). */
  luonnoksetEsikatselussa?: boolean;
  /** Kuvattoman visan kortille henkilön kuva (celebrities.trivia_quiz_id → image_url), jos visa on henkilövisa. */
  henkilokuvaVaraksi?: boolean;
  /** Korttikuva visan slugista; oletuksena quizzes.hero_image. */
  korttikuva?: (slug: string) => string | null;
  /** Korttikuvan kevyempi versio (Juhlat: quizzes.hero_image → valmis -800.webp). */
  kuvaKevyt?: (src: string) => string;
  /** Korttikuvan object-position visan slugista (esim. "center 40%"); oletuksena keskitetty. */
  korttikuvaPos?: (slug: string) => string | undefined;
  /** Kuvaton kohde silti kuvakorttina (nimikirjaimet), ei C-listarivinä (Tunnetut henkilöt, Heikki 25.10.2026). */
  korttiIlmanKuvaa?: boolean;
  /** Kortin metarivi (vuosi, maa, aihe). Kysymysmäärä lisätään automaattisesti vain, jos ≠ 10. */
  metarivi?: (v: { genre: string | null; subcollection: string | null; category: string | null }) => string;
  /** Heron Pelaa-nappi pois (Juhlat). */
  heroCtaPois?: boolean;
  /** Pelit (V6) nostetaan osioiden väliin tämän monennen osion jälkeen (1 = ensimmäisen jälkeen), kaikki pelit näkyvissä
   *  isommalla otsikolla. Oletus: sivun lopussa ennen V7:ää. */
  pelitOsionJalkeen?: number;
  /** Nostetun pelirivin otsikko (oletus "Pelaa myös näitä"). */
  pelitOtsikko?: string;
  /** Osiot, joissa on alle `min` visaa, yhdistetään viimeiseksi osioksi (Nostalgia 9.12.2026: "Lisää muistoja"). */
  pienetOsiotYhteen?: { min: number; slug: string; title: string };
  /** Heron alla päivän visan 1. kysymys vastattavana ja enintään kolme pelikorttia heti ensimmäisen osion jälkeen
   *  (Heikki 24.12.2026). Loput pelit sivun lopussa. */
  pelaaHeti?: boolean;
  /** Tunnusosa (V4) osioiden ja pelien jälkeen eikä ennen osioita. */
  tunnusosaLopussa?: boolean;
};

/** Kokoelmasivun visa rungolle normalisoituna. */
export type RunkoVisa = {
  id: string;
  slug: string;
  nimi: string;
  href: string;
  kuva: string | null;
  kuvaPos?: string;
  /** "contain" = grafiikka (liput, vaakunat) näytetään kokonaisena levyn päällä, ei rajattuna. */
  kuvaSovitus?: "contain";
  meta: string;
  pelattu?: boolean;
  soon?: boolean;
  /** Eri selaimet 90 päivältä (quiz_cards.suosio_90pv); järjestys käyttää sitä vasta rajan ylittyessä (lib/suosio.ts). */
  playCount: number;
  julkaistu?: string | null;
};
