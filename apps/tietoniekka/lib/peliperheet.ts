// PELIPERHEET (arkkitehtuuri lukittu 29.12.2026): viisi perhettä ja niiden pelit yhdessä paikassa. Uusi peli = yksi rivi PERHEEN_PELIT-
// listaan. Hubit, valikko, alatunniste, /kokoelmat-sivu, etusivun Valitse peli, haku ja sivukartta lukevat jaon tästä.
export type PerheAvain = "tietopelit" | "alypelit" | "karttapelit" | "kuva-ja-aanivisat" | "porukalle";
export type Peliperhe = { avain: PerheAvain; nimi: string; /** Mitä perheen peleissä tehdään (perhekortti, valikko). */ rivi: string; href: string; /** Valikon piste. */ vari: string; /** Linkki hubiin etusivun Valitse peli -osiossa. */ kaikki: string };

export const PELIPERHEET: Peliperhe[] = [
  { avain: "tietopelit", nimi: "Tietopelit", rivi: "Pelit, joissa tieto ratkaisee", href: "/peli/tietopelit", vari: "#E8A320", kaikki: "Kaikki tietopelit" },
  { avain: "alypelit", nimi: "Älypelit", rivi: "Päivän pulmat päättelemällä", href: "/peli/alypelit", vari: "#C6A9FF", kaikki: "Kaikki älypelit" },
  { avain: "karttapelit", nimi: "Karttapelit", rivi: "Maat, reitit ja paikat kartalla", href: "/peli/karttapelit", vari: "#4ADE80", kaikki: "Kaikki karttapelit" },
  { avain: "kuva-ja-aanivisat", nimi: "Kuva- ja äänivisat", rivi: "Tunnista kuvasta tai äänestä", href: "/peli/kuva-ja-aanivisat", vari: "#4C9AFF", kaikki: "Kaikki kuva- ja äänivisat" },
  { avain: "porukalle", nimi: "Porukalle", rivi: "Valmiit visat yhdessä pelattaviksi", href: "/peli/porukalle", vari: "#FF7A59", kaikki: "Kaikki porukkavisat" },
];

/** Pelin tunnus = pelipromon avain (lib/promo). Järjestys = järjestys hubissa. */
export const PERHEEN_PELIT: { peli: string; perhe: PerheAvain; /** Ryhmä Päivän tietopulmat. */ paivan?: true }[] = [
  { peli: "kumpi", perhe: "tietopelit" },
  { peli: "yhdista", perhe: "tietopelit" },
  { peli: "jarjesta", perhe: "tietopelit" },
  { peli: "tupla", perhe: "tietopelit" },
  { peli: "kaksi-totta", perhe: "tietopelit" },
  { peli: "loyda-yhteys", perhe: "tietopelit", paivan: true },
  { peli: "etsi-virhe", perhe: "tietopelit", paivan: true },
  { peli: "joukko", perhe: "tietopelit", paivan: true },
  /* Kahvisudoku ja Kerrostalokyttääjä (kaksi ruudukkoa) eivät saa olla hubin listassa vierekkäin, kun päivän peli puuttuu välistä. */
  { peli: "kahvisudoku", perhe: "alypelit" },
  { peli: "sanasokkelo", perhe: "alypelit" },
  { peli: "leffailta", perhe: "alypelit" },
  { peli: "sanaetsiva", perhe: "alypelit" },
  { peli: "kerrostalokyttaaja", perhe: "alypelit" },
  { peli: "mika-maa", perhe: "karttapelit" },
  { peli: "rajanaapurit", perhe: "karttapelit" },
  { peli: "kuntaliitos", perhe: "karttapelit" },
  { peli: "junankuljettaja", perhe: "karttapelit" },
  { peli: "vaalipiiriketju", perhe: "karttapelit" },
  { peli: "kelikamera", perhe: "karttapelit" },
  { peli: "saaniekka", perhe: "karttapelit" },
  { peli: "kartanlukija", perhe: "karttapelit" },
  { peli: "kuvavisat", perhe: "kuva-ja-aanivisat" },
  { peli: "aanivisa-linnut", perhe: "kuva-ja-aanivisat" },
  { peli: "megavisa", perhe: "porukalle" },
  { peli: "visapaketti", perhe: "porukalle" },
];

export const pelinPerhe = (peli: string): Peliperhe | undefined => {
  const rivi = PERHEEN_PELIT.find((p) => p.peli === peli);
  return rivi && PELIPERHEET.find((p) => p.avain === rivi.perhe);
};
/** NUOLISÄÄNTÖ (Heikki 31.12.2026): pelin nuoli vie aina oman perheen hubiin, ei pelimuodon luettelosivulle eikä kokoelmaan. */
export const pelinKoti = (peli: string): { href: string; nimi: string } => {
  const p = pelinPerhe(peli) ?? PELIPERHEET[0];
  return { href: p.href, nimi: p.nimi };
};
/** Perheen pelit hubin järjestyksessä. */
export const perheenPelit = (perhe: PerheAvain): string[] => PERHEEN_PELIT.filter((p) => p.perhe === perhe).map((p) => p.peli);
