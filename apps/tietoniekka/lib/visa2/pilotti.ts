// VISASIVU 2.0 (Heikki 22.12.2026: "tulet iltasanomiin, et yksittäiseen huoneeseen"). Visasivulla on ensin haettu visa
// (1. kysymys heti vastattavana) ja sen alla pelattava läpileikkaus Tietoniekasta. Tässä tyyppi ja käsin tehdyt asetukset
// (pilotin kolme visaa); muiden visojen sisällön valitsee koostaja.ts. Käsin tehty asetus voittaa automaation.
import type { KuvaLaji } from "@/lib/luonto2/tyypit";

export type Nosto = { slug: string; savy: string; nro?: number; kuva?: string; kuvaPos?: string };

export type Visa2 = {
  /** Saman aiheen visat paremmuusjärjestyksessä: ensimmäinen, jota pelaaja ei ole pelannut eikä tulosnäkymä jo ehdota. */
  lahi: string[];
  /** Saman aiheen Kumpi?-teema (lib/kumpi/teemat.ts). */
  kumpi: string;
  /** Kumpi?-kortin kysymys vain näistä aiheista (attribuutit), esim. tv-visoissa sarjat ja elokuvat. */
  kumpiAiheet?: string[];
  /** Joulukausi: Kumpi? ja Kaksi totta joulupelien päivän haasteista (lib/jouluhaasteet.ts). */
  joulu?: boolean;
  /** Aiheen linkkikortti Kumpi?-kortin alla: Tupla tai kuitti, tai lähivisa, jos aiheella ei ole omaa Tuplaa. */
  linkki: { tunnus: string; nimi: string; href: string; kuva: string; cta: string; ikoni?: boolean; /** Kuva kortin levyisenä tekstin yllä myös puhelimessa (kartta). */ leva?: boolean };
  /** Pääkuva rajattuna, jos visan oma kuva on tehty vanhalle leveälle aloitukselle (sumennettu jatke). */
  kuva?: string;
  /** Aloituskuvan pystykohta 0–1, jos kuvan oma kohdepiste leikkaa kasvot matalassa kuvakaistassa. */
  kuvaY?: number;
  /** Toinen pelimuoto: Järjestä-pakka tai Kaksi totta, yksi tarua. */
  toinen: { jarjesta: string; kysymys: string } | "kaksi-totta" | "kaksi-totta-euroviisut";
  kuvapeli: { laji: KuvaLaji; muoto: "tunnista" | "lahelta" | "sprintti" };
  /** Toisen kokoelman nosto: etusivun Tiesitkö?-kysymys kuvineen (`nro` = kysymyksen järjestysnumero visassa) tai visan 1. kysymys. */
  yllatys: Nosto[];
};

export const VISASIVU2: Record<string, Visa2> = {
  "kummeli-visa": {
    lahi: ["suomalaiset-sketsiklassikot", "pasila-aseman-sekopaat", "putous-visa-tunnetko-sketsisuosikin", "luottomies-visa"],
    kumpi: "nostalgia",
    linkki: { tunnus: "Tupla tai kuitti", nimi: "TV ja suoratoisto", href: "/peli/tupla-tai-kuitti/tv-ja-suoratoisto", kuva: "/20/tupla/ikoni-popcorn.webp", cta: "Pelaa", ikoni: true },
    toinen: { jarjesta: "nostalgia-tv-sarjat", kysymys: "Laita sarjat vanhimmasta uusimpaan" },
    kuvapeli: { laji: "elaimet", muoto: "lahelta" },
    yllatys: [{ slug: "maailman-suurimmat-jarvet", savy: "vesi" }, { slug: "karhu-suomen-metsien-kuningas", savy: "metsa" }],
  },
  "eppu-normaali-tietovisa": {
    lahi: ["suomirock-80-luvulla", "popeda-visa-manserock", "nightwish-visa-sinfoninen-metalli", "lordi-hirviot-haltuun"],
    kumpi: "musiikki",
    linkki: { tunnus: "Tupla tai kuitti", nimi: "Musiikki", href: "/peli/tupla-tai-kuitti/musiikki", kuva: "/20/tupla/ikoni-vinyyli.webp", cta: "Pelaa", ikoni: true },
    kuva: "/20/musiikki/hero/eppu-normaali-rajattu.webp",
    toinen: { jarjesta: "nostalgia-80-ja-90-luvun-suomi", kysymys: "Mikä tapahtui ensin?" },
    kuvapeli: { laji: "linnut", muoto: "tunnista" },
    yllatys: [{ slug: "simpsonit-visa-tunnetko-springfieldin-perheen", savy: "siivet" }, { slug: "maailman-suurimmat-jarvet", savy: "vesi" }],
  },
  "rallin-mm-sarja-historia-huippuhetket-visa": {
    lahi: ["suomen-mm-ralli-jyvaskyla", "suomalaiset-rallin-mm-sarjassa-visa", "formula1-suomalaiset"],
    kumpi: "urheilu",
    linkki: { tunnus: "Formula 1", nimi: "Radat ja legendat", href: "/visa/formula1-suuri-tietovisa?aloita=1", kuva: "/20/urheilulajit/f1-kaasu.webp", cta: "Pelaa" },
    toinen: "kaksi-totta",
    kuvapeli: { laji: "liput", muoto: "tunnista" },
    yllatys: [{ slug: "simpsonit-visa-tunnetko-springfieldin-perheen", savy: "siivet" }, { slug: "maailman-suurimmat-jarvet", savy: "vesi" }],
  },
};
