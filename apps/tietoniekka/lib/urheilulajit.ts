// URHEILU — lajivisojen kuvat ja rajaukset (CD "TN Urheilu -teemasivu" 26.8.2026). Sivu on rungolla
// 19.10.2026 alkaen (lib/kokoelmat/urheilu.ts); osiot tulevat section_tags-tagista (f1, ralli, golf,
// tennis, koripallo, lentopallo, salibandy, kasipallo, jaapallo, urheiluhistoria). UL_LOHKOT säilyy kuvien ja rajausten lähteenä (kokoelmasivu, etusivun
// Päivän visa, pelinäkymä); lohkojen tekstikentät eivät enää näy sivulla.

export const ulImg = (id: string) => `/20/urheilulajit/${id}.webp`;

export type UlRatio = "21/9" | "16/9" | "16/10" | "4/5";

export type UlVisa = {
  quizSlug: string;
  tag: string;
  /** Lyhennetty kortin otsikko — visan virallinen nimi on kannassa */
  title: string;
  /** Kortin alaotsikko, 1 lause */
  sub: string;
  img: string;
  pos: string;
  color: string;
};

export type UlLohko = {
  /** Ankkuri (#f1) — ei koskaan kirjain, se johdetaan järjestyksestä */
  slug: string;
  title: string;
  /** Lohkovalinta-nauhan lyhyempi nimi (README: esim. "Historia") */
  navTitle: string;
  intro: string;
  /** "lead" = ensimmäinen visa nousee leveäksi 21/9-pääkortiksi */
  layout: "lead" | "grid";
  ratio: UlRatio;
  gridMin: number;
  visat: UlVisa[];
};

export const UL_HERO = {
  img: ulImg("ralli-gronholm"), // 14.11.2026 Heikki: Marcus Grönholm (oikea valokuva AI-kuvan tilalle)
  titleLines: ["Kaasua, mailoja", "ja mitaleita"] as const,
  introLines: [
    "Formula 1, ralli, golf, tennis ja urheiluhistoria — viisi lohkoa, joissa",
    "testataan sekä kuningasluokan tieto että suomalaisten suuret hetket.",
  ] as const,
  // README: heron lime-pilleri ("N visaa · viisi lohkoa") poistettiin
  // tarkoituksella — EI palauteta, visamäärä ei kuulu heroon.
};

export const UL_LOHKOT: UlLohko[] = [
  {
    slug: "f1", title: "Formula 1", navTitle: "Formula 1",
    intro: "Autourheilun kuningasluokka: maailmanmestarit, tallit ja se pieni maa, joka tuotti kolme mestaria.",
    layout: "lead", ratio: "16/10", gridMin: 300,
    visat: [
      { quizSlug: "formula-1-tiedatko-f1n-perusteet", tag: "Säännöt", title: "Säännöt ja historia", sub: "Liput, pisteet, aika-ajot ja sarjan alkuvuodet.", img: ulImg("f1-kaikki"), pos: "center 50%", color: "#EF0107" },
      { quizSlug: "formula1-suuri-tietovisa", tag: "Legendat", title: "Radat ja legendat", sub: "Monza, Spa, Fangio ja Graham Hill.", img: ulImg("f1-kaasu"), pos: "center 50%", color: "#E8A320" },
      { quizSlug: "formula1-suomalaiset", tag: "Suomi", title: "Lentävät suomalaiset", sub: "Suomi Formula 1:ssä — kolme mestaria ja pieni maa isolla varjolla.", img: ulImg("f1-suomi"), pos: "center 50%", color: "#4FD1F5" },
    ],
  },
  {
    slug: "ralli", title: "Ralli", navTitle: "Ralli",
    intro: "Sorateiden MM-sarja, Jyväskylän hyppyrit ja sukupolvi toisensa jälkeen suomalaisia maailmanmestareita.",
    layout: "grid", ratio: "4/5", gridMin: 250,
    visat: [
      { quizSlug: "rallin-mm-sarja-historia-huippuhetket-visa", tag: "MM-sarja", title: "Rallin MM-sarja", sub: "Sarjan kovin tietovisa: kaudet, autot ja ratkaisuhetket.", img: ulImg("ralli-mm"), pos: "center 50%", color: "#B6FF3C" },
      { quizSlug: "suomalaiset-rallin-mm-sarjassa-visa", tag: "Suomi", title: "Lentävät suomalaiset", sub: "Rallin MM-legendat testissä — Suomen pitkä voittoputki.", img: ulImg("ralli-suomi"), pos: "center 40%", color: "#4FD1F5" },
      { quizSlug: "suomen-mm-ralli-jyvaskyla", tag: "Suomen MM-ralli", title: "Jyväskylän MM-ralli", sub: "Kuinka hyvin tunnet sorateiden nopeimman osakilpailun?", img: ulImg("ralli-jyvaskyla"), pos: "40% 50%", color: "#F5C518" },
    ],
  },
  {
    slug: "golf", title: "Golf", navTitle: "Golf",
    intro: "Kaksi suurta kiertuetta, lajin vanhin major ja suomalaiset, jotka pärjäsivät maailman kovimmilla kentillä.",
    layout: "grid", ratio: "16/10", gridMin: 270,
    visat: [
      { quizSlug: "pga-tour-tietovisa", tag: "PGA Tour", title: "PGA Tour", sub: "Amerikan kiertue: kaudet, kentät ja rahalistan kärki.", img: ulImg("golf-pga"), pos: "center 40%", color: "#35D6A0" },
      { quizSlug: "dp-world-tour-euroopan-golfkiertue-visa", tag: "DP World Tour", title: "DP World Tour", sub: "Euroopan golfkiertue Ryder Cupin varjossa ja valossa.", img: ulImg("golf-dpworld"), pos: "center 45%", color: "#B6FF3C" },
      { quizSlug: "the-open-golfin-vanhin-major", tag: "Major", title: "The Open", sub: "Golfin vanhin majorturnaus — linkkikentät, tuuli ja Claret Jug.", img: ulImg("golf-open"), pos: "center 55%", color: "#E8A320" },
      { quizSlug: "suomalaiset-golfin-ammattilaiskiertueilla-visa", tag: "Suomi", title: "Sinivalkoiset viheriöillä", sub: "Suomalaisgolfin kovin tietovisa — majorit ja läpimurrot.", img: ulImg("golf-suomi"), pos: "center 35%", color: "#4FD1F5" },
    ],
  },
  {
    slug: "tennis", title: "Tennis", navTitle: "Tennis",
    intro: "Legenda, major, kiertue ja Suomi. Neljä näkökulmaa lajiin, jossa ratkaisu tulee aina yhdellä pallolla.",
    layout: "grid", ratio: "4/5", gridMin: 240,
    visat: [
      { quizSlug: "atp-tour-historia-huippuhetket-visa", tag: "ATP", title: "Syöttöä ja breikkejä", sub: "ATP-kiertueen kovin tietovisa: rankingit ja ennätykset.", img: ulImg("tennis-atp"), pos: "center 30%", color: "#F5C518" },
      { quizSlug: "us-open-tennis-visa", tag: "Major", title: "US Open", sub: "Miten hyvin tunnet New Yorkin kovaäänisimmän majorin?", img: ulImg("tennis-usopen"), pos: "center 55%", color: "#3C6FF5" },
      { quizSlug: "suomalaiset-atp-wta-kiertueilla-visa", tag: "Suomi", title: "Kentän valloittajat", sub: "Suomen tennistähdet testissä — Davis Cupista maailmalle.", img: ulImg("tennis-suomi"), pos: "center 40%", color: "#4FD1F5" },
      // 14.11.2026: Roger Federer siirrettiin Tunnetut henkilöt -kokoelmaan (henkilösivu), visan kuva säilyy heroissa.
    ],
  },
  {
    slug: "historia", title: "Urheiluhistoria", navTitle: "Historia",
    intro: "Paikat, joissa suomalainen urheilu tapahtui — betonia, katsomoita ja katuja, jotka muistetaan vuosikymmeniä.",
    layout: "grid", ratio: "16/9", gridMin: 340,
    visat: [
      { quizSlug: "helsingin-olympiastadion", tag: "Stadion", title: "Helsingin olympiastadion", sub: "Onko stadikan historia hallussasi? Kesä 1952 ja kaikki sen jälkeen.", img: ulImg("historia-olympiastadion"), pos: "center 40%", color: "#E8A320" },
      { quizSlug: "elaintarhan-ajot", tag: "Katuratojen aika", title: "Eläintarhan ajot", sub: "Kaasua, mutkia ja historiaa Helsingin puistokaduilla.", img: ulImg("historia-elaintarha"), pos: "center 55%", color: "#EF0107" },
    ],
  },
];

/** Palloilulajien osiot (2.11.2026, lajeittain 3.11.2026): tiedoston nimi on visan slug, krediitit lib/kuvalahteet.ts. Ei UL_LOHKOT-tekstikenttiä. */
const PALLOILU_VISAT = [
  "suomi-salibandyn-mm-kisoissa",
  "salibandyn-tahdet-ja-legendat",
  "f-liiga-salibandyn-paasarja",
  "suomen-salibandynaiset",
  "susijengin-arvokisatarina",
  "korisliigan-historia-ja-mestarit",
  "koripallon-suomalaislegendat",
  "veljekset-lentopallomiehet",
  "lentopallon-mestaruusliiga",
  "lentopallon-legendat-suomessa",
  "aktialiiga-kasipallon-paasarja",
  "kasipallon-tahdet-ja-legendat",
  "jaapallo-pakkasen-pallopeli",
  "porvoon-akilles",
  "joensuun-kataja",
  "salon-vilpas",
  "kotkan-ktp-basket",
  "kouvolan-kouvot",
  "tapiolan-honka",
  "seinajoen-peliveljet-spv",
  "tampereen-classic",
  "kokkolan-tiikerit",
];

/** Talviurheilu- ja Darts-osiot (Heikki 21.11.2026): sama malli kuin palloilussa, tiedoston nimi = visan slug. */
const TALVI_DARTS_VISAT = [
  "yhdistetyn-hiihdon-suomalaissankarit-visa",
  "suomalaiset-talviolympiahetket-visa",
  "ampumahiihdon-legendat-visa",
  "suomalaiset-alppihiihtajat-visa",
  "alppihiihdon-legendat-visa",
  "neljan-maen-turnaus-visa",
  "makihypyn-suomalaislegendat-visa",
  "maastohiihdon-tahdet-visa",
  "suomalaiset-hiihtajat-olympialaisissa-visa",
  "dartsin-ennatykset-visa",
  "dartsin-tahdet-visa",
  "dartsin-mm-kisat-visa",
];

/** Päivän visa -kortin kuvahaku (etusivu): lajivisan quiz-slug → kuva. */
const QUIZ_IMG = new Map<string, string>([
  ["urheilun-sekavisa", ulImg("urheilun-sekavisa")],
  ...UL_LOHKOT.flatMap((l) => l.visat.map((v) => [v.quizSlug, v.img] as const)),
  ...[...PALLOILU_VISAT, ...TALVI_DARTS_VISAT].map((s) => [s, ulImg(s)] as const),
]);
const QUIZ_POS = new Map<string, string>(
  UL_LOHKOT.flatMap((l) => l.visat.map((v) => [v.quizSlug, v.pos] as const)),
);

/** Kokoelmasivun (runko) korttikuvan rajauskohta. */
export const urheilulajitQuizPos = (slug: string) => QUIZ_POS.get(slug);
/** Kokoelmasivun (runko) korttikuva: 720 px kopio (public/20/urheilulajit/k/, 19.10.2026). */
const KESAKORTIT = new Set(["hangon-regatta-tietovisa", "kuninkuusravit-tietovisa"]); // pääkuva public/20/kesa/, kortissa pieni kopio
export const urheilulajitKorttikuva = (slug: string) => KESAKORTIT.has(slug) ? `/20/urheilulajit/k/${slug}.webp` : QUIZ_IMG.get(slug)?.replace("/20/urheilulajit/", "/20/urheilulajit/k/") ?? null;

export function urheilulajitQuizImg(slug: string | null | undefined): string | null {
  return slug ? QUIZ_IMG.get(slug) ?? null : null;
}
