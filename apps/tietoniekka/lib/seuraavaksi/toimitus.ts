// TOIMITUKSELLINEN OHJAUS (Suositukset 1.2, Heikki 15.12.2026; sääntökirja 1.0 §2.3 ja §5).
// Kaksi tyypitettyä asetusta, ei kantaa:
//   JATKOT          – lähtövisan oma, järjestetty jatko pääsuositukseen ja Lisää aiheesta -paikkaan. Pääpaikassa
//                     kunnioitetaan näitä ennen sääntöjä. Voimassaoloaika ja valinnan syy (mittaus: saanto).
//   VIIKON_VALINTA  – Toimituksen valinta: 3–5 kohteen käsin järjestetty jono yli aiherajojen, oma teksti jokaiselle.
//                     Voimassa Suomen ajassa (alku ja loppu mukaan lukien, seitsemän päivän jakso maanantaista).
// Kelpoisuus on sama kuin muilla paikoilla (julkaistu, ajankohtainen, yleisölle sopiva), ja selain poistaa pelatut.
// Tarkistus: scripts/suositukset-tarkistus.ts (duplikaatit, itseensä viittaukset, puuttuvat kohteet kannasta).
// Teksti: yksi tunnistettava yksityiskohta pelistä, vastaus jää auki, ei yleiskehuja. 1–2 virkettä.
// Luonnos = näkyy vain esikatselussa ja paikallisesti, kunnes Heikki hyväksyy tekstin (VERCEL_ENV ≠ production).

export type Jatko = {
  /** Lähtövisan slug. */
  lahto: string;
  /** Pääsuosituksen jatkot järjestyksessä (visojen slugit). */
  paa: string[];
  /** Lisää aiheesta -paikan jatkot järjestyksessä: visan slug tai pelin polku ("/kuvavisa/linnut"). */
  lisaa?: string[];
  /** Voimassa Suomen ajassa (YYYY-MM-DD, mukaan lukien); puuttuva = aina. */
  alku?: string;
  loppu?: string;
  /** Valinnan syy: mittauksen saanto ja Heikin katsaus. */
  syy: string;
};

export const JATKOT: Jatko[] = [
  /* Juhlat ja pyhät: sama juhla ensin, sitten alateema (toimeksianto 1.2). */
  {
    lahto: "joulun-historia-ja-perinteet-visa",
    paa: ["suomalaisen-joulun-hiljaiset-tavat", "adventista-jouluaattoon-visa"],
    lisaa: ["joulupoydan-antimet-visa"],
    syy: "joulu-historiasta-tapoihin",
  },
  {
    lahto: "suomalaisen-joulun-hiljaiset-tavat",
    paa: ["joulun-historia-ja-perinteet-visa", "adventista-jouluaattoon-visa"],
    lisaa: ["joulupoydan-antimet-visa"],
    syy: "joulu-tavoista-historiaan",
  },
  /* Luonto: lajiryhmä ensin (Suomen linnut → pöllöt → kuikka tai metso), lintujen kuvavisa Lisää aiheesta -paikkaan. */
  {
    lahto: "suomen-linnut-visa",
    paa: ["suomen-pollot-yon-aanettomat-mestarit", "kuikka-visa", "tiedatko-metsosta-kaiken"],
    lisaa: ["/kuvavisa/linnut"],
    syy: "linnut-pollot-kuikka-metso",
  },
  {
    lahto: "suomen-pollot-yon-aanettomat-mestarit",
    paa: ["kuikka-visa", "tiedatko-metsosta-kaiken", "merikotka-visa"],
    lisaa: ["/kuvavisa/linnut"],
    syy: "pollot-kuikka-metso",
  },
  /* Suomen kaupungit: Turusta ensin lisää Turkua. */
  {
    lahto: "aurajoen-arvoitukset-turku-visa",
    paa: ["turun-eriskummallisuudet"],
    syy: "turku-eriskummallisuudet",
  },
];

export type ViikonValinta = {
  /** Visan slug (tunniste ja linkki /visa/<slug>). */
  slug: string;
  /** Kortin otsikko (ihmisen kirjoittama, voi poiketa visan nimestä). */
  nimi: string;
  /** 1–2 käsin kirjoitettua virkettä. */
  teksti: string;
  /** Voimassa Suomen ajassa, mukaan lukien. */
  alku: string;
  loppu: string;
  /** Heikki 16.12.2026: ajaton valinta voi jatkaa voimassaolon päätyttyä (kunnes uusi jono kirjataan),
   *  kausi poistuu loppupäivän jälkeen. Pakollinen, jotta jokaisen uuden valinnan kohdalla päätetään. */
  laji: "ajaton" | "kausi";
  /** Valinnan syy (mittaus ja maanantaikatsaus). */
  syy: string;
  /** Teksti odottaa Heikin hyväksyntää: vain esikatselussa. */
  luonnos?: boolean;
};

/** Jono järjestyksessä. Ensimmäinen kelvollinen ja pelaamaton näytetään; loppunut jono jää piiloon. */
export const VIIKON_VALINTA: ViikonValinta[] = [
  {
    slug: "suomalaiset-mainosklassikot",
    nimi: "TV-mainosten klassikot",
    teksti: "Muistatko K-kaupan Väiskin? Entä mitä kävit eilen ostamassa?",
    alku: "2026-12-14",
    loppu: "2026-12-20",
    laji: "ajaton",
    syy: "toimeksianto-1.2-ensimmainen",
  },
  /* B ja C: Heikki hyväksyi tekstit 16.12.2026. Väitteet tarkistettu visoista. */
  {
    slug: "joulun-oudoimmat-tarinat-visa",
    nimi: "Joulun yllättävimmät tarinat",
    teksti: "Mitä pienet lapset lähettävät joulupukille kirjeidensä mukana?",
    alku: "2026-12-14",
    loppu: "2026-12-20",
    laji: "kausi",
    syy: "joulusesonki",
  },
  {
    slug: "revontulet-tiedatko-mista-ne-tulevat",
    nimi: "Revontulet",
    teksti: "Revontulten aikaan voi kuulla rätinää. Tiedätkö, kuinka korkealla se syntyy?",
    alku: "2026-12-14",
    loppu: "2026-12-20",
    /* Pimeän ajan valinta: kausi (Claude 16.12.2026, Heikki voi vaihtaa ajattomaksi). */
    laji: "kausi",
    syy: "pimea-aika",
  },
];

/** Onko kohde voimassa annettuna Suomen päivänä (YYYY-MM-DD). */
export const voimassa = (k: { alku?: string; loppu?: string }, iso: string) =>
  (!k.alku || iso >= k.alku) && (!k.loppu || iso <= k.loppu);

/** Esikatselu ja paikallinen kehitys näyttävät luonnokset; tuotanto ei. */
export const luonnoksetNakyvissa = () => process.env.VERCEL_ENV !== "production";

/** Voimassa oleva jono. Jatkuvuus (Heikki 16.12.2026): kun voimassaoloaika päättyy eikä uutta jonoa ole vielä kirjattu,
 *  viimeksi alkaneen jonon AJATTOMAT valinnat pysyvät näkyvissä, ettei Toimituksen valinta katoa. Kausivalinnat
 *  poistuvat loppupäivän jälkeen. Jonoa tarkastellaan viikoittain. */
export function viikonValinnat(iso: string, luonnokset = luonnoksetNakyvissa()): ViikonValinta[] {
  const sallitut = VIIKON_VALINTA.filter((v) => luonnokset || !v.luonnos);
  const nyt = sallitut.filter((v) => voimassa(v, iso));
  if (nyt.length) return nyt;
  const alkaneet = sallitut.filter((v) => v.laji === "ajaton" && v.alku <= iso);
  const viimeisin = alkaneet.reduce((m, v) => (v.alku > m ? v.alku : m), "");
  return alkaneet.filter((v) => v.alku === viimeisin);
}

export const jatkoLahteelle = (slug: string | null | undefined, iso: string) =>
  (slug ? JATKOT.find((j) => j.lahto === slug && voimassa(j, iso)) : undefined) ?? null;
