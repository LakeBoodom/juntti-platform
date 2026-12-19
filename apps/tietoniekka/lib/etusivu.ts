// TIETONIEKKA 2.0 — ETUSIVUN KURATOITU SISÄLTÖ (design_handoff_etusivu_2026_prod,
// toteutettu 28.8.2026 — korvasi 18.8. version: hero-duo, viisi nostoa, aikajana
// ja putkinauha poistuivat). Kaikki etusivun kuratoidut listat yhdestä paikasta:
// ylätunnisteen nostot, kategoriarivi, lippuhero, Suositut kokoelmat, Laura &
// Mikko -kortit ja footer. Kausivaihdot ja copy-passi tehdään tästä tiedostosta.
//
// Kuvat: public/20/etusivu/*.webp (CD-paketin img/, muunnettu 28.8.2026; kortit
// 960 px, hero 1600 px, juontajat 300 px neliö). `pos` = designin
// background-position per kuva (README: "kuvien rajaukset — älä arvaa").

import { NAV_COLLECTIONS, navModes } from "./nav";
import { brand } from "@/config/brand";

/** Ylätunnisteen tagline (design: "500+ visaa" = enemmän kuin 500, Heikki 28.8.:
    riittävä tarkkuus — ei lasketa kannasta). */
/* UI-laatu 14.10.2026: etusivun kortit käyttävät *-kortti.webp-versioita (720 px, q76): kortti on enintään
   ~400 px leveä, alkuperäiset (960–1600 px) jäävät kokoelmasivujen heroiksi. */
/* Pääviestirivi (Heikki 8.12.2026, korvasi "Suomalainen tietovisasivusto · 800+ visaa"): ensin mitä sivustolla on,
   sitten haaste. Kapeassa näkymässä näkyy vain alku (topbar.css .tn-tagline-loppu) — ei ellipsiä eikä pienempää fonttia. */
export const SITE_TAGLINE = {
  alku: "Tietovisoja ja -pelejä",
  loppu: `Oletko sinä ${brand.name.toLowerCase()}?`,
} as const;

/** Etusivun somejaon tekstit (og/twitter, Heikki 8.12.2026). Hakutuloksen otsikko ja meta description ennallaan
    (app/(tn20)/layout.tsx). */
export const ETUSIVU_JAKO = {
  title: `Oletko sinä ${brand.name.toLowerCase()}? | ${brand.name}`,
  description: "Tietovisoja ja -pelejä Leijonista Lordiin.",
} as const;

export type HeaderPromo = { key: "yhdessa" | "suosittu" | "joulu"; kicker: string; label: string; href: string };

/* Ylätunnisteen nostot: "Pelaa yhdessä" (Visapaketit, Heikki 31.10.2026 — korvasi "Uusin kokoelma: Vaalit ja
   politiikka") ja "Suosittu nyt" ≥ 700 px. Näkyvyysrajat mitattu, ks. topbar.css. */
export const HEADER_PROMOS: HeaderPromo[] = [
  { key: "yhdessa", kicker: "Pelaa yhdessä", label: "Visapaketit", href: "/visapaketit" },
  { key: "suosittu", kicker: "Suosittu nyt", label: "Suomen kaupungit", href: "/kokoelma/kaupungit" },
];

/* Joulukausi (Heikki 19.12.2026, etusivun jouluehdotus B ilman laskuria): 1.12.–6.1. Suosittu nyt -nosto vaihtuu
   Jouluvisoihin (Juhlat-kokoelma) ja logon T:llä on tonttulakki. Kausi päättyy itsestään loppiaisen jälkeen, joten
   mitään ei tarvitse muistaa purkaa käsin. Päivä luetaan Suomen ajassa. */
export function onkoJoulukausi(nyt: Date = new Date()): boolean {
  const osat = new Intl.DateTimeFormat("fi-FI", { timeZone: "Europe/Helsinki", day: "numeric", month: "numeric" })
    .formatToParts(nyt);
  const kk = Number(osat.find((o) => o.type === "month")?.value);
  const pv = Number(osat.find((o) => o.type === "day")?.value);
  return kk === 12 || (kk === 1 && pv <= 6);
}

const JOULU_NOSTO: HeaderPromo = { key: "joulu", kicker: "Joulun aika", label: "Jouluvisat", href: "/kokoelma/juhlat" };

/** Ylätunnisteen nostot tälle päivälle: joulukaudella Suosittu nyt -paikalla Jouluvisat. */
export function ylapalkinNostot(nyt: Date = new Date()): HeaderPromo[] {
  return onkoJoulukausi(nyt) ? HEADER_PROMOS.map((p) => (p.key === "suosittu" ? JOULU_NOSTO : p)) : HEADER_PROMOS;
}

/* Kategoriarivi (designin lopullisen HTML:n mukaan — README:n 9:n lista hävisi
   HTML:lle, CD:n sääntö). Tiede lisätty 20.9.2026 uuden kokoelman myötä;
   rivi vierii vaakasuunnassa, joten pituus ei ole rajoite. */
export const CATEGORY_CHIPS = [
  { label: "Urheilu", href: "/kokoelma/urheilu" },
  { label: "Historia", href: "/kokoelma/historia" },
  { label: "Luonto", href: "/kokoelma/luonto" },
  { label: "Maantieto", href: "/kokoelma/matkakohteet" },
  { label: "Tiede", href: "/kokoelma/tiede" },
  { label: "Elokuvat", href: "/kokoelma/elokuvat" },
  { label: "Kuvavisat", href: "/kokoelma/kuvavisat" },
  { label: "Kaikki", href: "/kokoelmat" },
];

/* Lippuvisa-hero (ETUSIVU_HERO) poistettu 18.9.2026: etusivun yläosan korvasi
   Kuvavisat-banneri (components/tn20/EtusivunBannerit.tsx, Design kierros 12A). */

/** alt: kuvan sisältö (SEO 16.10.2026: Google käyttää alt-tekstiä kuvan tunnistamiseen). */
export type CollectionCard = { key: string; title: string; href: string; img: string; pos: string; desc?: string; alt?: string };

/* Suositut kokoelmat — 6 korttia (4:3), ei visamääriä (HTML voittaa README:n).
   desc = lyhyt intro otsikon alla (Heikki 6.10.2026): "X, Y ja Z" -rakenne, ei lauseita eikä huutomerkkejä. */
export const POPULAR_COLLECTIONS: CollectionCard[] = [
  /* 6.10.2026 (Heikki): AI-kuvien tilalle oikeat valokuvat kokoelmien omista visoista; Vaalit ja politiikka
     Elokuvien tilalle. Jääkiekko = Leijonien MM-kulta 2026 -visan kuva, 
     Suomen kaupungit = Helsinki (Senaatintori, sama kuva kuin kaupungit-kokoelmassa, isompana),
     Maantieto = Bengtskärin majakka (Suomen majakat -visan kuva, oikea valokuva AI-kuvan tilalle),
     Historia = Turun linna (Commons, CC BY-SA 4.0), Luonto = revontulet Saanan yllä (Commons, CC BY-SA 4.0). */
  { key: "jaakiekko", alt: "Leijonat rivissä jäähallissa ennen MM-ottelua", title: "Jääkiekko", href: "/kokoelma/jaakiekko", img: "/20/jaakiekko/jk-leijonat-mm2026-kuva-kortti.webp", pos: "center 40%", desc: "SM-liiga, Leijonat ja NHL" },
  { key: "historia", alt: "Turun linna kesällä", title: "Historia", href: "/kokoelma/historia", img: "/20/etusivu/sp-turun-linna-kortti.webp", pos: "center 45%", desc: "Linnat, sodat ja presidentit" },
  { key: "luonto", alt: "Revontulet tunturin yllä", title: "Luonto", href: "/kokoelma/luonto", img: "/20/etusivu/sp-revontulet.webp", pos: "center 40%", desc: "Linnut, eläimet ja ilmiöt" },
  { key: "maantieto", alt: "Bengtskärin majakka Saaristomerellä", title: "Maantieto", href: "/kokoelma/matkakohteet", img: "/20/maantieto/suomen-majakat-kortti.webp", pos: "56% 50%", desc: "Majakat, saaret ja maailman ääret" },
  { key: "kaupungit", alt: "Helsingin keskusta ylhäältä kuvattuna", title: "Suomen kaupungit", href: "/kokoelma/kaupungit", img: "/20/etusivu/sp-helsinki-kortti.webp", pos: "center 55%", desc: "Helsingistä Rovaniemelle" },
  { key: "vaalit", alt: "Eduskuntatalon pylväät ja portaat", title: "Vaalit ja politiikka", href: "/kokoelma/vaalit", img: "/20/vaalit/hero-kortti.webp", pos: "center 45%", desc: "Vaalit, puolueet ja pääministerit" },
];

export type Host = {
  key: "laura" | "mikko";
  name: string;
  heading: string;
  role: string;
  img: string;
  accent: "gold" | "lime";
  cards: CollectionCard[];
};

/* Laura ja Mikko — juontajaprofiilit + 2 kokoelmakorttia kummallekin. */
export const HOSTS: Host[] = [
  {
    key: "laura",
    name: "Laura",
    heading: "Laura suosittelee",
    role: "Tietoniekan visaemäntä",
    img: "/20/etusivu/host-laura.webp",
    accent: "gold",
    cards: [
      { key: "tv", alt: "Naamioitunut laulaja tv-studion lavalla", title: "TV ja suoratoisto", desc: "Sarjat, tähdet ja suoratoistohitit", href: "/kokoelma/tv", img: "/20/etusivu/l-tv-masked-singer-kortti.webp", pos: "center 35%" },
      { key: "jalkapallo", alt: "Jalkapalloilija täydellä stadionilla", title: "Jalkapallo", desc: "Seurat, pelaajat ja arvokisat", href: "/kokoelma/jalkapallo", img: "/20/etusivu/l-jalkapallo-kortti.webp", pos: "center 38%" },
    ],
  },
  {
    key: "mikko",
    name: "Mikko",
    heading: "Mikko suosittelee",
    role: "Tietoniekan visaisäntä",
    img: "/20/etusivu/host-mikko.webp",
    accent: "lime",
    cards: [
      { key: "megavisat", alt: "Valaistu tietovisastudio", title: "Megavisat", desc: "20–50 kysymystä putkeen", href: "/megavisat", img: "/20/etusivu/coll-megavisat-kortti.webp", pos: "center 50%" },
      { key: "urheilu", alt: "Formula 1 -auto kilparadalla", title: "Urheilu", desc: "Lajit, legendat ja ennätykset", href: "/kokoelma/urheilu", img: "/20/urheilulajit/f1-kaikki-kortti.webp", pos: "center 50%" },
    ],
  },
];

export const HOSTS_INTRO = {
  title: "Laura ja Mikko – Tietoniekan visajuontajat",
  lede: "Laura ja Mikko johdattavat Tietoniekan visoihin ja nostavat esiin omat suosikkiaiheensa.",
};

/* Footerin kokoelma- ja pelimuotolinkit johdetaan navigaation rekisteristä (lib/nav.ts), jotta
   uudet kokoelmat ja pelimuodot tulevat alatunnisteeseen automaattisesti (Heikki 6.10.2026:
   Vaalit, Tiede, Juhlat ja reittipelit puuttuivat käsin ylläpidetystä listasta). */
export const FOOTER_COLLECTIONS = [
  ...NAV_COLLECTIONS.map((c) => ({ label: c.label, href: c.href ?? `/kokoelma/${c.slug}` })),
  /* Kaupunkisivut (7.11.2026): lista kaikista kaupunkisivuista. */
  { label: "Kaupungit A–Ö", href: "/kaupunki" },
];

/* Pelimuodot = navigaation pelimuodot (Visapaketit mukana 31.10.), aakkosjärjestyksessä kuten valikoissa. Päivän visa
   poistettu (Heikki 31.10.2026): ei oma pelimuoto, ja ankkuri /#paivan-visa ei toiminut. Henkilövisat poistettu
   (Heikki 1.11.2026): sama kuin Tunnetut henkilöt Kokoelmat-sarakkeessa. */
export const footerModes = () => navModes().map((m) => ({ label: m.label, href: m.href }));

/* Tietoniekka-sarake: samat linkit kuin nykyisellä tietoniekka.fi:llä (Heikki
   28.8.2026 — Tietoa/Yhteystiedot/Käyttöehdot/Saavutettavuus/Evästeet lisätään
   vasta kun sivut ovat olemassa). */
export const FOOTER_SITE = [
  { label: "Tietosuoja", href: "/tietosuoja" },
  { label: "Kuvien lähteet", href: "/kuvien-lahteet" },
  { label: "Ota yhteyttä", href: "/yhteystiedot" },
];

export const FOOTER_INSTAGRAM = "https://www.instagram.com/tietoniekka/";

/* ── ETUSIVU v5 (28.10.2026) ──────────────────────────────────────────────────────────────────────────── */

/** Laura ja Mikko suosittelevat: nostot ja varakokoelmat lib/juontajaSuositukset.ts:ssä (6.12.2026). */
export const JUONTAJIEN_SUOSITUKSET = [
  { key: "laura", nimi: "Laura", kuva: "/20/etusivu/host-laura.webp", aksentti: "#E8A320" },
  { key: "mikko", nimi: "Mikko", kuva: "/20/etusivu/host-mikko.webp", aksentti: "#8FEAB0" },
] as const;

/** Promo 2: sisarsivu Ootko.fi. nakyvissa = false, kunnes ootko.fi on julkaistu (28.10.2026 domain ei vielä vastaa). */
export const PROMO2_OOTKO = {
  nakyvissa: false,
  kicker: "Ootko.fi",
  otsikko: "Mikä suomalainen eläin olet?",
  cta: "Testaa Ootko.fi:ssä",
  href: "https://ootko.fi",
  kuva: null as string | null,
};

/* Visapaketit (osio 9): v10 (30.10.2026) lähtien kannasta, ks. lib/etusivu5.ts ja lib/visapaketit.ts. */
