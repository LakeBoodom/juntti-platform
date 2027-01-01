// PELIPERHEET (arkkitehtuuri lukittu 29.12.2026): viisi perhettä ja niiden pelit yhdessä paikassa. Uusi peli = yksi rivi PERHEEN_PELIT-
// listaan. Hubit (vaiheet 3–6), valikko, etusivun Valitse peli ja sivukartta (vaihe 6c) lukevat jaon tästä.
export type PerheAvain = "tietopelit" | "alypelit" | "karttapelit" | "kuva-ja-aanivisat" | "porukalle";
export type Peliperhe = { avain: PerheAvain; nimi: string; /** Mitä perheen peleissä tehdään (perhekortti, valikko). */ rivi: string; href: string;
  /** Hubin väri, teksti sen päällä ja kuvakkeen korostus (Heikki 1.1.2027): perhekortti, hubibanneri ja Porukalle-nosto. */
  vari: string; teksti: string; korostus: string };

export const PELIPERHEET: Peliperhe[] = [
  { avain: "tietopelit", nimi: "Tietopelit", rivi: "Pelit, joissa tieto ratkaisee", href: "/peli/tietopelit", vari: "#e8a320", teksti: "#131109", korostus: "#131109" },
  { avain: "alypelit", nimi: "Älypelit", rivi: "Päivän pulmat päättelemällä", href: "/peli/alypelit", vari: "#5b2a86", teksti: "#f4efe1", korostus: "#e8a320" },
  { avain: "karttapelit", nimi: "Karttapelit", rivi: "Maat, reitit ja paikat kartalla", href: "/peli/karttapelit", vari: "#12508a", teksti: "#f4efe1", korostus: "#e8a320" },
  { avain: "kuva-ja-aanivisat", nimi: "Kuva- ja äänivisat", rivi: "Tunnista kuvasta tai äänestä", href: "/peli/kuva-ja-aanivisat", vari: "#1d6a52", teksti: "#f4efe1", korostus: "#e8a320" },
  { avain: "porukalle", nimi: "Porukalle", rivi: "Valmiit visat yhdessä pelattaviksi", href: "/peli/porukalle", vari: "#a3283f", teksti: "#f4efe1", korostus: "#e8a320" },
];

/** Etusivun Valitse peli ja hubibannerin kierto: oma järjestys, hubien Muut pelit pysyy PELIPERHEET-järjestyksessä. */
export const ETUSIVUN_PERHEET: PerheAvain[] = ["karttapelit", "tietopelit", "alypelit", "kuva-ja-aanivisat", "porukalle"];
export const peliperhe = (avain: PerheAvain): Peliperhe => PELIPERHEET.find((p) => p.avain === avain)!;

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
