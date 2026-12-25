// JÄÄKIEKKO — visalistat ja kuvat (CD "TN Jaakiekko -teemasivu" 22.8.2026). Kokoelmasivu on rungolla
// 19.10.2026 alkaen (lib/kokoelmat/jaakiekko.ts); kaukalokartta ja paitaseinä poistettiin (Heikki 19.10.:
// kartat pois kokoelmasivuilta). Listat ovat yhä kuvien, visamäärien (kokoelmaMaarat) ja etusivun lähde.
// - JkTeam-rivien kartta- ja korttikentät (x/y, hook, badge) ovat entisen sivun dataa; niitä ei enää näytetä.

export const JK_ACCENT = "#4FD1F5";

export const JK_HERO = {
  img: "/20/jaakiekko/jk-hero-arena.webp",
  titleLines: ["Kaikki", "jääkiekosta"] as [string, string],
  intro:
    "Liiga, leijonat, legendat ja tarunhohtoinen NHL. Testaa tietosi Suomen suosituimmasta lajista.",
};

export type JkTeam = {
  id: string;
  name: string;
  short: string;
  city: string;
  arena: string;
  /** Kaikkien aikojen SM-kullat — määrää pallon koon. Kausisidonnainen (joka kevät). */
  sm: number;
  color: string;
  /** Seuran värit seuravalitsimen väripalkkiin (Jääkiekon kokoelmasivu, 25.12.2026). */
  varit: [string, string];
  /** Pallon ja nimilapun paikat % kuvasta + lapun ankkuri (design/teams.json verbatim) */
  x: number; y: number; labelX: number; labelY: number; anchor: "l" | "r";
  hook: string;
  /** Osin kausisidonnainen (Tappara "Hallitseva mestari", Jokerit "Paluu 2026") */
  badge: string;
  /** Kannan visa-slug — null = visaa ei vielä ole (CTA "Visa tulossa") */
  quizSlug: string | null;
};

export const JK_TEAMS: JkTeam[] = [
  { id: "tappara", name: "Tappara", short: "Tappara", city: "Tampere", arena: "Nokia Arena", sm: 21, color: "#F07E13", varit: ["#0B3E8F", "#F47B20"], x: 41.5, y: 79.3, labelX: 26.5, labelY: 74, anchor: "l",
    hook: "Kirvesrinnat, 21 mestaruutta ja kevät 2026. Tunnistatko dynastian rakentajat vuosikymmenten yli?", badge: "Hallitseva mestari",
    quizSlug: "tappara-tampere-kirvesrinnat-tietovisa" },
  { id: "ilves", name: "Ilves", short: "Ilves", city: "Tampere", arena: "Nokia Arena", sm: 16, color: "#25A244", varit: ["#FFD400", "#0A7A3B"], x: 35.4, y: 82.9, labelX: 26.5, labelY: 76.8, anchor: "l",
    hook: "16 kultaa — ja viimeinen niistä keväällä 1985. Kuinka tarkkaan muistat vihreävalkoisen historian?", badge: "Perustettu 1931",
    quizSlug: "ilves-tampere-keltamustat-tietovisa" },
  { id: "tps", name: "TPS", short: "TPS", city: "Turku", arena: "Gatorade Center", sm: 11, color: "#D5DCE2", varit: ["#111111", "#F4EFE1"], x: 32.2, y: 88.1, labelX: 26.5, labelY: 88.1, anchor: "l",
    hook: "Jortikan valtakausi, kolmen mestaruuden putket ja Kupittaan kaukalo. Turun kiekkoylpeys pähkinänkuoressa.", badge: "11 mestaruutta",
    quizSlug: "tps-turku-jaakiekko-tietovisa" },
  { id: "karpat", name: "Kärpät", short: "Kärpät", city: "Oulu", arena: "Oulun Energia Areena", sm: 8, color: "#F0B323", varit: ["#111111", "#FFD400"], x: 52.2, y: 49, labelX: 54.5, labelY: 49, anchor: "r",
    hook: "Pohjoisen mahti, joka nousi divarista kahdeksan kullan seuraksi. Muistatko mestaruusvuodet oikeassa järjestyksessä?", badge: "Pohjoisin seura",
    quizSlug: "karpat-tietovisa-legendat" },
  { id: "hifk", name: "HIFK", short: "HIFK", city: "Helsinki", arena: "Helsingin jäähalli", sm: 7, color: "#E2231A", varit: ["#D7142A", "#12306B"], x: 48, y: 90.3, labelX: 55, labelY: 92.3, anchor: "r",
    hook: "Nordenskiöldinkatu, punainen meri ja seitsemän kultaa. Stadin ylpein kiekkoseura.", badge: "Nordis",
    quizSlug: "hifk-helsinki-punavalkoiset-tietovisa" },
  { id: "jokerit", name: "Jokerit", short: "Jokerit", city: "Helsinki", arena: "Veikkaus Arena", sm: 6, color: "#35D6A0", varit: ["#D7142A", "#FFD400"], x: 53, y: 89.2, labelX: 55, labelY: 95.3, anchor: "r",
    hook: "Narripaita on takaisin Liigassa 12 vuoden tauon jälkeen. Muistatko, mitä välissä tapahtui?", badge: "Paluu 2026",
    quizSlug: "jokerit-helsinki-liigahistoria-tietovisa" },
  { id: "assat", name: "Ässät", short: "Ässät", city: "Pori", arena: "Isomäki Areena", sm: 3, color: "#D81B23", varit: ["#D7142A", "#111111"], x: 30.2, y: 79.4, labelX: 26.5, labelY: 79.6, anchor: "l",
    hook: "Karhut, RU-38 ja kevät 2013. Porin kiekkosuku on Liigan sekavin ja hienoin sukupuu.", badge: "Mestari 2013",
    quizSlug: "assat-isomaen-ukkoset-tietovisa" },
  { id: "hpk", name: "HPK", short: "HPK", city: "Hämeenlinna", arena: "Ritari Areena", sm: 2, color: "#F26B21", varit: ["#F47B20", "#111111"], x: 45.4, y: 83.6, labelX: 48.5, labelY: 86.5, anchor: "r",
    hook: "2019: viitostilalta mestariksi vastoin kaikkia ennusteita. Miten Antti Pennanen sen teki?", badge: "Mestari 2019",
    quizSlug: "hpk-rinkelinmaen-ritarit-tietovisa" },
  { id: "lukko", name: "Lukko", short: "Lukko", city: "Rauma", arena: "Kivikylän Areena", sm: 2, color: "#F5C518", varit: ["#0B3E8F", "#FFD400"], x: 28.4, y: 82.7, labelX: 26.5, labelY: 82.7, anchor: "l",
    hook: "58 vuoden odotus päättyi keväällä 2021. Rauman gaala kesti pidempään kuin finaalisarja.", badge: "Mestari 2021",
    quizSlug: "rauman-lukko-visa" },
  { id: "jyp", name: "JYP", short: "JYP", city: "Jyväskylä", arena: "LaserTec Areena", sm: 2, color: "#C8102E", varit: ["#D7142A", "#111111"], x: 53, y: 73.1, labelX: 55.5, labelY: 73.1, anchor: "r",
    hook: "2009 ja 2012 — Jyväskylä nousi kiekkokartalle ja voitti myös Euroopan. Muistatko kokoonpanot?", badge: "CHL-voittaja",
    quizSlug: "jyp-hippoksen-hurmaa-tietovisa" },
  { id: "kalpa", name: "KalPa", short: "KalPa", city: "Kuopio", arena: "Olvi Areena", sm: 1, color: "#FFD100", varit: ["#FFD400", "#111111"], x: 63.7, y: 67.6, labelX: 66, labelY: 67.6, anchor: "r",
    hook: "Kuopio odotti vuosikymmeniä. Sitten tuli kevät 2025 ja Väinölänniemi täyttyi keltamustasta.", badge: "Mestari 2025",
    quizSlug: "kalpa-niiralan-montun-kovin-tietovisa" },
  { id: "pelicans", name: "Pelicans", short: "Pelicans", city: "Lahti", arena: "Isku Areena", sm: 1, color: "#00A3B8", varit: ["#1FB5C9", "#111111"], x: 52.5, y: 83.6, labelX: 55, labelY: 80.5, anchor: "r",
    hook: "Viipurin Reippaan perinnöstä Lahden lintuihin. Liigan pisin nimenvaihdosketju.", badge: "Perustettu 1891",
    quizSlug: "pelicans-kolme-kertaa-hopealla-tietovisa" },
  { id: "saipa", name: "SaiPa", short: "SaiPa", city: "Lappeenranta", arena: "Kisapuisto", sm: 0, color: "#FFDD00", varit: ["#FFD400", "#111111"], x: 67.3, y: 83, labelX: 70, labelY: 83, anchor: "r",
    hook: "Kisapuiston tunnelma on Liigan salainen ase. Mestaruus puuttuu — mitali ei.", badge: "Kisapuisto",
    quizSlug: "saipa-saimaan-syketta-tietovisa" },
  { id: "kookoo", name: "KooKoo", short: "KooKoo", city: "Kouvola", arena: "Lumon Areena", sm: 0, color: "#FF6A13", varit: ["#F47B20", "#111111"], x: 58.6, y: 84.6, labelX: 62, labelY: 87, anchor: "r",
    hook: "Kouvolan comeback: Mestiksestä Liigan yllättäjäksi. Kuinka hyvin tunnet oranssimustan nousun?", badge: "Nousija 2015",
    quizSlug: "kookoo-kiekko-kimpassa-tietovisa" },
  { id: "sport", name: "Sport", short: "Sport", city: "Vaasa", arena: "Vaasan Sähkö Areena", sm: 0, color: "#E2231A", varit: ["#D7142A", "#F4EFE1"], x: 31, y: 66, labelX: 26.5, labelY: 66, anchor: "l",
    hook: "Kaksikielinen Vaasa, yksi joukkue. Liigan länsirannikon puolustuslinja.", badge: "Vasa Sport",
    quizSlug: "sport-punavalkoinen-tarina-tietovisa" },
  { id: "jukurit", name: "Jukurit", short: "Jukurit", city: "Mikkeli", arena: "Mikkelin jäähalli", sm: 0, color: "#F5C518", varit: ["#0A5BC4", "#FFD400"], x: 61.8, y: 77.7, labelX: 64, labelY: 77.7, anchor: "r",
    hook: "Savon ainoa Liigajoukkue. Mikkelin jäähallissa jokainen ottelu on paikallinen tapahtuma.", badge: "Nousija 2016",
    quizSlug: "jukurit-sisasavolaista-sisua-tietovisa" },
  { id: "kiekko-espoo", name: "Kiekko-Espoo", short: "K-Espoo", city: "Espoo", arena: "Espoo Metro Areena", sm: 0, color: "#1E4FD8", varit: ["#0A5BC4", "#F4EFE1"], x: 43, y: 90.8, labelX: 26.5, labelY: 91, anchor: "l",
    hook: "Blues, Espoo United, Kiekko-Espoo. Espoon pääsarjakiekko on vaihtanut nimeä useammin kuin Kehä I kaistoja.", badge: "Uusi tulokas",
    quizSlug: "kiekko-espoo-tuhkasta-liigaan-tietovisa" },
];

export type JkCard = {
  /** Kannan visa-slug (kytkös; null = ei vielä luotu) */
  quizSlug: string | null;
  tag: string;
  title: string;
  /** Koukku kuvan alla otsikon jälkeen; derby/yleisvisa/leijonat/nhl-korteissa */
  desc?: string;
  img: string;
  accent: string;
  /** 5 px currentColor-alapalkki (vain 2. ja 3. erässä, README) */
  bar?: boolean;
  /** Kortin kuvan object-position (4:5-kortti rajaa 16:10-kuvasta keskikaistan), esim. "40% top" */
  pos?: string;
};

const IMG = (n: string) => `/20/jaakiekko/${n}.webp`;

// Derbykortit (1.10.2026): oikeat valokuvat AI-kuvien tilalle, samat kuin visojen pelinäkymässä.
// Tekijät lib/kuvalahteet.ts → /kuvien-lahteet (alatunnisteen linkki Kuvien lähteet).
export const JK_DERBIES: JkCard[] = [
  { quizSlug: "sm-liiga-stadin-derby-hifk-jokerit", tag: "Stadin derby", title: "HIFK vs. Jokerit",
    desc: "Kausi 2026-27 tuo stadin derbyt takaisin. Uutta historiaa luodaan, vanha on täynnä uskomattomia tapahtumia.",
    img: IMG("jk-derby-stadi-1971"), accent: "#E2231A" },
  { quizSlug: "sm-liiga-tampereen-derby-ilves-tappara", tag: "Tampereen paikallishegemonia", title: "Ilves vs. Tappara",
    desc: "Tampereella sinulta kysytään - Ilves vai Tappara?",
    img: IMG("jk-derby-manse-2021"), accent: "#25A244" },
  { quizSlug: "sm-liiga-satakunnan-derby-assat-lukko", tag: "Satakunta", title: "Ässät vs. Lukko",
    desc: "Kahden länsirannikon teollisuuskaupungin vanhin riita jäällä.",
    img: IMG("jk-derby-satakunta-2019c"), accent: "#F5C518" },
];

/** Liigan yleisvisat — README:n poisjättö: kysymysmääriä EI näytetä korteissa
    (referenssin "20 kysymystä" -metat jätetty pois, avoin kohta 5). */
// Liigan yleisvisat (2.10.2026): oikeat valokuvat kaikkiin 9 visaan (Heikin valinnat: Riksman, Jalonen,
// Ruutu, Moberg, Viitakoski). Esa Peltonen -kuva hylättiin: lisenssi epävarma ("own work" -lehtikuva).
export const JK_GENERAL: JkCard[] = [
  { quizSlug: "sm-liiga-maalivahtilegendat", tag: "Maalivahdit", title: "Muurit ja mestariotteet", img: IMG("jk-liiga-maalivahdit-kuva"), pos: "16% top", accent: "#FFD100" },
  { quizSlug: "sm-liiga-kaikkien-aikojen-pistekuninkaat", tag: "Pistepörssi", title: "Maalitehtaat ja syöttökoneet", img: IMG("jk-liiga-pistekuninkaat-kuva"), pos: "22% top", accent: "#4FD1F5" },
  { quizSlug: "sm-liiga-finaalidraamat", tag: "Finaalit", title: "Kolmannen jatkoerän sankarit", img: IMG("jk-liiga-finaalidraamat-kuva"), pos: "16% top", accent: "#E8A320" },
  { quizSlug: "sm-liiga-valmentajadraamat-tulisielut", tag: "Penkin takana", title: "Aidot tulisielut", img: IMG("jk-liiga-valmentajat-kuva"), pos: "16% top", accent: "#E2231A" },
  { quizSlug: "sm-liiga-ulkomaalaisvahvistukset", tag: "Tuontitavara", title: "Liigan ulkomaalaislegendat", img: IMG("jk-liiga-ulkomaalaiset-kuva"), pos: "16% top", accent: "#F26B21" },
  { quizSlug: "sm-liigan-legendaariset-pomot-visa", tag: "Seurapatruunat", title: "Sikarit, faksit ja seurapatruunat", img: IMG("jk-liiga-pomot-kuva"), pos: "16% top", accent: "#B6FF3C" },
  // 19.9.2026: kolme 22.8. julkaistua visaa puuttui sivulta (ei korttia eikä
  // kuvaa, pelattavissa vain suoralla linkillä). Kuvat Heikiltä 19.9.
  { quizSlug: "sm-liiga-ikonisimmat-maalitykit", tag: "Maalintekijät", title: "Liigan maalitykit", img: IMG("jk-liiga-maalitykit-kuva"), pos: "16% top", accent: "#35D6A0" },
  { quizSlug: "sm-liiga-jaahykuninkaat-kovanaamat", tag: "Jäähyaitio", title: "Liigan kovanaamat", img: IMG("jk-liiga-kovanaamat-kuva"), pos: "16% top", accent: "#F5F0E6" },
  { quizSlug: "sm-liiga-tuomarilegendat", tag: "Erotuomarit", title: "Pillin legendat", img: IMG("jk-liiga-tuomarit-kuva"), pos: "16% top", accent: "#8FE4FB" },
];

// Leijonat/NHL (2.10.2026): kaikilla oikeat valokuvat (-kuva.webp, tekijät lib/kuvalahteet.ts). Olympiakulta
// ja nuoret 2014/2016 Heikin valinnoilla (Lehtonen, Kivi, Puljujärvi); nuoret 2019 Kaapo Kakko NHL:ssä, koska
// turnauksen joukkuekuva on IIHF/Hockey Canadan lehtikuva ilman vapaata lisenssiä.
export const JK_LIONS: JkCard[] = [
  { quizSlug: "leijonat-mm-1995-kulta", tag: "MM 1995", title: "Ensimmäinen kulta", desc: "Tukholma, Ville Peltosen hattutemppu ja koko kansan yö.", img: IMG("jk-leijonat-mm1995-kuva"), pos: "42% top", accent: "#4FD1F5", bar: true },
  { quizSlug: "leijonat-mm-2011-kulta", tag: "MM 2011", title: "Bratislavan yö", desc: "Jalonen, Jokinen ja 6–1. Suomen selkein MM-finaali.", img: IMG("jk-leijonat-mm2011-kuva"), pos: "68% top", accent: "#E8A320", bar: true },
  { quizSlug: "leijonat-mm-2019-kulta", tag: "MM 2019", title: "Ei ketään tähteä", desc: "Kokoonpano, jota kukaan ei uskonut. Ja Marko Anttila.", img: IMG("jk-leijonat-mm2019-kuva"), pos: "center top", accent: "#B6FF3C", bar: true },
  { quizSlug: "leijonat-mm-2022-kulta", tag: "MM 2022", title: "Kulta kotikisoista", desc: "Tampere, jatkoaika ja Sakari Mannisen ratkaisuosuma.", img: IMG("jk-leijonat-mm2022-kuva"), pos: "40% top", accent: "#4FD1F5", bar: true },
  { quizSlug: "leijonat-mm-2026-kulta", tag: "MM 2026", title: "Tuorein kulta", desc: "Uusi sukupolvi, uusi mestaruus. Muistatko jo kokoonpanon?", img: IMG("jk-leijonat-mm2026-kuva"), pos: "62% top", accent: "#F5F0E6", bar: true },
  { quizSlug: "leijonat-olympiakulta-2022", tag: "Peking 2022", title: "Olympiakulta", desc: "Hannes Björninen ja lopulta se ainoa puuttuva mitali.", img: IMG("jk-leijonat-olympia2022-kuva"), pos: "16% top", accent: "#E8A320", bar: true },
  { quizSlug: "nuoret-leijonat-mm-2014-kulta", tag: "Nuorten MM 2014", title: "Malmön kulta", desc: "Rasmus Ristolainen ja jatkoajan ratkaisu Ruotsista.", img: IMG("jk-leijonat-nuoret2014-kuva"), pos: "18% top", accent: "#35D6A0", bar: true },
  { quizSlug: "nuoret-leijonat-mm-2016-kulta", tag: "Nuorten MM 2016", title: "Kulta kotikaukalossa", desc: "Laine, Puljujärvi, Aho — ja Kapasen jatkoaikamaali.", img: IMG("jk-leijonat-nuoret2016-kuva"), pos: "26% top", accent: "#4FD1F5", bar: true },
  { quizSlug: "nuoret-leijonat-mm-2019-kulta", tag: "Nuorten MM 2019", title: "Victorian voitto", desc: "Kaapo Kakko ja käänne finaalin loppuminuuteilla.", img: IMG("jk-leijonat-nuoret2019-kuva"), pos: "22% top", accent: "#E8A320", bar: true },
];

export const JK_NHL: JkCard[] = [
  { quizSlug: "suomalaiset-nhl-pioneerit", tag: "Pioneerit", title: "Suomalaiset pioneerit", desc: "Pentti Lund, Matti Hagman ja ne, jotka avasivat oven muille.", img: IMG("jk-nhl-pioneerit-kuva"), pos: "center top", accent: "#4FD1F5", bar: true },
  { quizSlug: "suomalaiset-nhl-ennatykset", tag: "Ennätykset", title: "Ennätykset ja saavutukset", desc: "Selänteen tulokaskausi, Stanley Cupit ja pisterajat.", img: IMG("jk-nhl-ennatykset-kuva"), pos: "34% top", accent: "#E8A320", bar: true },
  { quizSlug: "suomalaiset-nhl-kuriositeetit", tag: "Tilastotarinat", title: "Kuriositeetit ja tilastotarinat", desc: "Oudot luvut ja unohdetut suomalaissaavutukset NHL-historiassa.", img: IMG("jk-nhl-kuriositeetit-kuva"), pos: "30% top", accent: "#D5DCE2", bar: true },
];

/** Mestis-seurat (3.11.2026): osio tulee section_tags-tagista "mestis". Kuvat ovat tekoälykuvia, tiedoston nimi on visan slug. */
export const JK_MESTIS = ["imatran-kettera", "kiekko-vantaa", "rovaniemen-kiekko-roki", "turun-tuto-hockey"];

/** Seuravalitsimen lyhyt nimi ja värit seuravisan slugista. Uusi seura ilman riviä näkyy visan nimellä ja ilman väripalkkia. */
export type SeuranTiedot = { nimi: string; varit: [string, string] };
const SEURAT = new Map<string, SeuranTiedot>([
  ...JK_TEAMS.flatMap((t) => (t.quizSlug ? [[t.quizSlug, { nimi: t.name, varit: t.varit }] as const] : [])),
  /* Neutraali, kunnes seuran värit on vahvistettu (Heikki 25.12.2026). */
  ["imatran-kettera", { nimi: "Ketterä", varit: ["#8A8577", "#8A8577"] }],
  ["kiekko-vantaa", { nimi: "Kiekko-Vantaa", varit: ["#0B3E8F", "#D7142A"] }],
  ["rovaniemen-kiekko-roki", { nimi: "RoKi", varit: ["#0B3E8F", "#FFD400"] }],
  ["turun-tuto-hockey", { nimi: "TUTO", varit: ["#111111", "#F4EFE1"] }],
]);
export const jaakiekkoSeura = (slug: string) => SEURAT.get(slug) ?? null;

/** Kokoelmasivun sisäänheittovisa. Kuva on rajaus kokoelman pääkuvasta. */
export const JK_SEKAVISA = "jaakiekon-sekavisa";

/** Seurat, joilla on oikea valokuva (1.10.2026, Wikimedia Commons, tekijät lib/kuvalahteet.ts).
    Muilla on vielä AI-kuva jk-<id>.webp. Sama kuva on seuran visan pelinäkymän herona. */
const JK_TEAM_KUVAT = new Set([
  "tappara", "ilves", "tps", "karpat", "hifk", "jokerit", "assat", "hpk", "lukko",
  "jyp", "kalpa", "pelicans", "saipa", "kookoo", "sport", "jukurit", "kiekko-espoo",
]);

export function jkTeamImg(id: string): string {
  return JK_TEAM_KUVAT.has(id) ? `/20/jaakiekko/jk-${id}-kuva.webp` : `/20/jaakiekko/jk-${id}.webp`;
}

/** Päivän visa -kortin kuvahaku (etusivu, 25.8.2026): jääkiekkovisan
    quiz-slug → sivun kuvakortti. Kattaa seuravisat (paitakuvat) ja kaikki
    korttiruudukot. Sama periaate kuin jalkapalloQuizImg — avaimena
    quiz-slug, koska kuvatiedostot on nimetty design-id:n mukaan. */
const QUIZ_POS = new Map<string, string>(
  [...JK_DERBIES, ...JK_GENERAL, ...JK_LIONS, ...JK_NHL].filter((c) => c.quizSlug && c.pos).map((c) => [c.quizSlug!, c.pos!] as const),
);

const QUIZ_IMG = new Map<string, string>([
  ...JK_TEAMS.filter((t) => t.quizSlug).map((t) => [t.quizSlug!, jkTeamImg(t.id)] as const),
  ...[...JK_DERBIES, ...JK_GENERAL, ...JK_LIONS, ...JK_NHL]
    .filter((c) => c.quizSlug)
    .map((c) => [c.quizSlug!, c.img] as const),
  ...[...JK_MESTIS, JK_SEKAVISA].map((s) => [s, IMG(s)] as const),
]);

export function jaakiekkoQuizImg(slug: string | null | undefined): string | null {
  return slug ? QUIZ_IMG.get(slug) ?? null : null;
}

/** Kokoelmasivun (runko) korttikuva: 800 px kopio (public/20/jaakiekko/k/, 19.10.2026) — alkuperäiset
    1600 px valokuvat jäävät pelinäkymälle ja etusivulle. */
export function jaakiekkoQuizImgKortti(slug: string | null | undefined): string | null {
  return jaakiekkoQuizImg(slug)?.replace("/20/jaakiekko/", "/20/jaakiekko/k/") ?? null;
}
export const jaakiekkoQuizPos = (slug: string) => QUIZ_POS.get(slug);

/** Korttikopiot, jotka on rajattu uudelleen alkuperäisestä valokuvasta 16:10-kortiksi (21.10.2026). Heron 1600 px
    -kuvat ovat näissä "pystykuva + sumennettu jatke" -yhdistelmiä, jotka näyttivät kortissa oudolta zoomaukselta.
    Rajaus on jo kohteessa ja kortin mitassa (16:10), joten kortti ei käytä heron QUIZ_POS-arvoa. */
const KORTTI_RAJATUT = new Set([
  "ilves", "jyp", "kalpa", "karpat", "kiekko-espoo", "leijonat-mm2022", "leijonat-nuoret2014", "leijonat-nuoret2016",
  "leijonat-nuoret2019", "leijonat-olympia2022", "liiga-finaalidraamat", "liiga-kovanaamat", "liiga-maalitykit",
  "liiga-maalivahdit", "liiga-pistekuninkaat", "liiga-pomot", "liiga-tuomarit", "liiga-ulkomaalaiset",
  "liiga-valmentajat", "lukko", "nhl-ennatykset", "pelicans",
]);
export function jaakiekkoKorttiPos(slug: string): string | undefined {
  const id = jaakiekkoQuizImg(slug)?.match(/jk-(.+)-kuva\.webp$/)?.[1];
  return id && KORTTI_RAJATUT.has(id) ? undefined : QUIZ_POS.get(slug);
}
