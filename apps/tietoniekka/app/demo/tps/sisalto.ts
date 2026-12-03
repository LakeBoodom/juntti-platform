// SEURADEMO · HC TPS (3.12.2026) — demon sisältö.
// Kaikki faktat ovat Tietoniekan kannasta (julkaistut visat, entity_facts, entity_fact_lies,
// fact_attributes scope 'TPS'). Kolme kysymystä on muotoiltu uudelleen saman selityksen pohjalta
// (merkitty "muotoiltu"), jotta vastaus ei ole TPS-visassa itsestään selvä "TPS".
// Tuotantoversiossa sisältö luetaan kannasta seurakohtaisesti (ks. claude/CC_BRIEF_TPS_DEMO.md).

export type Kysymys = { k: string; v: [string, string, string, string]; oikea: number; selitys: string };

export const VIIKKOVISAT: { A: Kysymys[]; B: Kysymys[] } = {
  A: [
    { k: "Minkä Turun kaupunginosan jäähallissa TPS pelasi ennen Turkuhallia?", v: ["Kupittaan", "Varissuon", "Runosmäen", "Artukaisten"], oikea: 0,
      selitys: "Kupittaan jäähallissa pelattiin kaudesta 1973–74, ja TPS muutti marraskuussa 1990 Artukaisen uuteen halliin. Vanhan hallin paikalle avattiin uusi areena vuonna 2006." },
    { k: "Minä vuonna TPS voitti kevääseen 2026 mennessä viimeisimmän Suomen mestaruutensa?", v: ["2006", "2008", "2010", "2012"], oikea: 2,
      selitys: "TPS voitti 11. Suomen mestaruutensa keväällä 2010. Sen jälkeen kultaa ovat juhlineet muun muassa HIFK, JYP, Ässät, Kärpät, Tappara, Lukko ja KalPa." },
    { k: "Millä lempinimellä tunnettiin TPS:n Esa Keskisen, Jukka Vilanderin ja Ari Vuoren ketju?", v: ["Musta surma", "Kultaketju", "Valkoinen salama", "Tupu, Hupu ja Lupu"], oikea: 0,
      selitys: "Keskisen, Vilanderin ja Vuoren ketju pelasi yhdessä 1980-luvun puolivälissä. Jukka Vilanderin pelinumero jäädytettiin TPS:n 100-vuotisjuhlakaudella 2023." },
    { k: "TPS ennakoi mestaruutta liian aikaisin kevään 1985 finaalissa. Mitä sen valmentajalle oli teetetty?", v: ["Mestaruuskello", "Kaiverrettu sormus", "Kultainen solmio", "Kultainen juhlatakki"], oikea: 3,
      selitys: "TPS:n valmentajalle Matti Keinoselle oli teetetty kultatakki, ja pelaajat toivat juhlapuvut mukanaan. Ilves voitti silti ratkaisevan viidennen finaalin Turussa 3–2." },
    /* muotoiltu: alkuperäinen "Minkä seuran päävalmentajana Juhani Tamminen aloitti valmentajauransa vuonna 1985?" */
    { k: "Kuka aloitti valmentajauransa TPS:n päävalmentajana vuonna 1985?", v: ["Hannu Jortikka", "Juhani Tamminen", "Vladimir Jursinov", "Kari Jalonen"], oikea: 1,
      selitys: "Juhani Tamminen valmensi TPS:ää 1985–1988. Myöhemmin hän luotsasi muun muassa Ranskan maajoukkuetta, Ässiä, Kärppiä ja Sportia." },
    { k: "Minkä seuran TPS kaatoi SM-liigan finaalissa keväällä 1993?", v: ["Ilves", "Jokerit", "Kärpät", "HPK"], oikea: 3,
      selitys: "TPS voitti finaalisarjan HPK:ta vastaan otteluvoitoin 3–1 ja juhli kuudetta Suomen mestaruuttaan. Päävalmentajana oli Vladimir Jursinov." },
    { k: "Kolme näistä NHL-maalivahdeista pelasi Liigassa TPS:ssä. Kuka on poikkeus?", v: ["Fredrik Norrena", "Jani Hurme", "Miikka Kiprusoff", "Kari Takko"], oikea: 3,
      selitys: "Kari Takko on Ässien kasvatti, ja hän torjui NHL:ssä Minnesotassa ja Edmontonissa. Jani Hurme, Miikka Kiprusoff ja Fredrik Norrena pelasivat Liigassa TPS:ssä." },
    { k: "Minkä seuran TPS kaatoi 5–2 Euroopan jääkiekkoliigan (EHL) finaalissa vuonna 1997?", v: ["Kölner Haie", "Dynamo Moskova", "Sparta Praha", "Färjestad"], oikea: 1,
      selitys: "TPS voitti EHL:n kaudella 1996–97 kaatamalla loppuottelussa Dynamo Moskovan 5–2. Samana vuonna se voitti myös IIHF:n Superkupin." },
    { k: "Kuka TPS-hyökkääjä voitti kaudella 1999–2000 sekä Liigan piste- että maalipörssin?", v: ["Ville Vahalahti", "Kai Nurminen", "Kimmo Rintanen", "Tony Virta"], oikea: 1,
      selitys: "Kai Nurminen teki kaudella 1999–2000 78 tehopistettä ja voitti myös Kultaisen kypärän ja Lasse Oksasen palkinnon. Keväällä TPS juhli Suomen mestaruutta." },
    { k: "Kuka TPS-legenda oli kevääseen 2026 mennessä SM-liigan kaikkien aikojen pistepörssin viides 730 pisteellä?", v: ["Jukka Vilander", "Kai Nurminen", "Reijo Leppänen", "Esa Keskinen"], oikea: 2,
      selitys: "Reijo Leppänen keräsi 730 pistettä ja voitti pistepörssin TPS:ssä kaksi kertaa, 1980–81 ja 1981–82." },
  ],
  B: [
    { k: "Minkä pelinumeron TPS on jäädyttänyt puolustajalegenda Hannu Virran kunniaksi?", v: ["3", "12", "15", "23"], oikea: 3,
      selitys: "Hannu Virran numero 23 roikkuu TPS:n katossa. Muita TPS:n jäädyttämiä numeroita ovat muun muassa Timo Nummelinin 3 ja Reijo Leppäsen 15." },
    { k: "Hannu Jortikka kiukustui Arto Tukion rikkoutuneista luistimista. Mikä hokema siitä syntyi?", v: ["Varaluistimien varaluistimet", "Tylsillä terillä ei pelata", "Terät ja vehkeet kuntoon", "Luistimet Prismasta"], oikea: 0,
      selitys: "TPS:n päävalmentaja Hannu Jortikka kiukustui lehdistötilaisuudessa Arto Tukion rikkoutuneista luistimista. Varaluistimien varaluistimista tuli suomalaisen kiekon klassikkohokema." },
    /* muotoiltu: alkuperäinen "Mikä seura hävisi Liigan finaalin sekä keväällä 2021 että keväällä 2022?" */
    { k: "Mille seuralle TPS hävisi Liigan finaalin keväällä 2021?", v: ["Tappara", "Kärpät", "Lukko", "HIFK"], oikea: 2,
      selitys: "TPS hävisi kevään 2021 finaalin Lukolle ja kevään 2022 finaalin Tapparalle." },
    /* muotoiltu: alkuperäinen "Missä Liiga-seurassa Mikko Rantanen pelasi ennen NHL-uraansa?" */
    { k: "Minkä ikäisenä Mikko Rantanen debytoi Liigassa TPS:n paidassa?", v: ["15-vuotiaana", "16-vuotiaana", "17-vuotiaana", "18-vuotiaana"], oikea: 1,
      selitys: "Rantanen siirtyi TPS:n junioreihin 14-vuotiaana ja debytoi Liigassa 16-vuotiaana kaudella 2012–13." },
    { k: "Ilves ratkaisi kevään 1985 mestaruuden Turussa TPS:ää vastaan. Kuka iski voittomaalin?", v: ["Mikko Mäkelä", "Raimo Helminen", "Ville Siren", "Risto Jalo"], oikea: 3,
      selitys: "Ilves nousi viidennessä finaalissa 0–2-tappioasemasta 3–2-voittoon, ja Risto Jalo teki sekä tasoitus- että voittomaalin loukkaantuneesta polvestaan huolimatta." },
    { k: "Kuka TPS:n pienikokoinen pelinrakentaja palkittiin Kultaisella kypärällä kaudella 1993–94?", v: ["Kimmo Rintanen", "Mikko Mäkelä", "Esa Keskinen", "Saku Koivu"], oikea: 2,
      selitys: "Esa Keskinen valittiin kaudella 1993–94 pelaajien äänestyksessä Liigan parhaaksi. TPS-pelaajista Kultaisen kypärän voittivat 1990-luvulla myös Mikko Mäkelä, Saku Koivu ja Kimmo Rintanen." },
    { k: "Minkä maan seuran TPS kaatoi 6–4 Euroopan cupin lopputurnauksessa joulukuussa 1993?", v: ["Valko-Venäjä", "Venäjä", "Italia", "Saksa"], oikea: 2,
      selitys: "TPS kaatoi Düsseldorfin lopputurnauksessa italialaisen HC Devils Milanon 6–4 ja voitti koko Euroopan cupin. Joukkuetta valmensi Vladimir Jursinov." },
    { k: "Montako kertaa peräkkäin TPS:n Vladimir Jursinov valittiin Liigan parhaaksi valmentajaksi?", v: ["Kaksi", "Kolme", "Neljä", "Viisi"], oikea: 1,
      selitys: "Jursinov valittiin Liigan parhaaksi valmentajaksi kausilla 1992–93, 1993–94 ja 1994–95. TPS voitti niistä kaksi mestaruutta, 1993 ja 1995." },
    { k: "Kuka ratkaisi Kärppien kevään 2004 mestaruuden jatkoajalla TPS:ää vastaan?", v: ["Petr Tenkrát", "Mika Pyörälä", "Ari Vallin", "Jari Viuhkola"], oikea: 2,
      selitys: "Puolustaja Ari Vallin iski neljännen finaalin jatkoajalla ajassa 63.55 ottelun ainoan maalin. Kärpät voitti ottelun 1–0 ja finaalisarjan 3–1." },
    { k: "Kuka oli TPS:n puheenjohtaja, kun seura voitti 1990-luvulta alkaen seitsemän mestaruutta?", v: ["Hannu Ansas", "Seppo Sutela", "Jyrki Santala", "Jouko Narvanmaa"], oikea: 0,
      selitys: "Hannu Ansas kuului TPS:n johtoon vuodesta 1975 ja oli puheenjohtaja vuodesta 1990. Hän johti myös Turkuhallin rakennustoimikuntaa ja vuoden 1991 MM-kisojen järjestelytoimikuntaa." },
  ],
};

/** Kuka pelaaja? — vihjeet vaikeimmasta helpoimpaan (entity_facts, clue_level 1–5). */
export const VIHJEPELAAJAT: { nimi: string; vihjeet: string[] }[] = [
  { nimi: "Saku Koivu", vihjeet: [
    "Hänet valittiin IIHF:n Hall of Fameen vuonna 2017.",
    "Hän pelasi NHL-uransa lopun Anaheim Ducksissa.",
    "Hän syntyi Turussa vuonna 1974.",
    "Hänen veljensä on Mikko Koivu.",
    "Montreal Canadiensin kapteeni kymmenen vuoden ajan.",
  ] },
  { nimi: "Hannu Virta", vihjeet: [
    "Buffalo Sabres varasi hänet NHL:ään vuonna 1981 sijalla 38.",
    "Hänet valittiin Liigan parhaaksi puolustajaksi neljä kertaa.",
    "Hän pelasi NHL:ssä 245 ottelua Buffalo Sabresissa.",
    "Hänen pelinumeronsa 23 on jäädytetty TPS:ssä.",
    "TPS-legenda puolustaja, joka voitti MM-kultaa 1995 ja valmensi myöhemmin TPS:ää.",
  ] },
  { nimi: "Esa Keskinen", vihjeet: [
    "Calgary Flames varasi hänet vuonna 1985, mutta hän ei koskaan pelannut NHL:ssä.",
    "Hänet valittiin Ruotsin Elitserienin arvokkaimmaksi pelaajaksi 1995.",
    "Hän voitti Liigan pistepörssin kolme kertaa.",
    "Hän pelasi Liigassa TPS:ssä ja Lukossa ja Ruotsissa HV71:ssä.",
    "Pelinrakentaja, joka voitti MM-kultaa 1995 ja Ruotsin mestaruuden HV71:ssä samana keväänä.",
  ] },
  { nimi: "Raimo Summanen", vihjeet: [
    "Edmonton Oilers varasi hänet NHL:ään vuonna 1982 sijalla 125.",
    "Hän pelasi NHL:ssä Edmontonissa ja Vancouverissa.",
    "Hän voitti Liigan pistepörssin Ilveksessä kahdesti peräkkäin, 1989 ja 1990.",
    "Hän valmensi Leijonat World Cupin finaaliin vuonna 2004.",
    "Hänellä on Edmontonin vuoden 1984 Stanley Cup -sormus, vaikka hän pelasi kaudella vain kaksi runkosarjaottelua.",
  ] },
];

/** Arvauslista: kannan TPS-pelaajat (played_for), joilla on eniten otteluita tai jäädytetty numero. */
export const ARVAUSLISTA = [
  "Antti Aalto", "Ari Vuori", "Esa Keskinen", "Fredrik Norrena", "Hannu Virta", "Jari Hirsimäki", "Jouko Narvanmaa",
  "Jouni Rokama", "Juhani Wahlsten", "Jukka Vilander", "Kai Nurminen", "Kalevi Aho", "Kimmo Rintanen", "Marko Kiprusoff",
  "Mika Alatalo", "Mikko Eloranta", "Raimo Summanen", "Rauli Tammelin", "Reijo Leppänen", "Saku Koivu", "Timo Nummelin",
  "Tomi Kallio", "Tony Virta", "Ville Vahalahti",
];

/** Kumpi? — Liiga-tilastot TPS:n paidassa (fact_attributes scope 'TPS', lähde liiga.fi, tilanne 2.10.2026).
    Vain uransa TPS:ssä päättäneet pelaajat, jotta luvut eivät vanhene kesken kauden. */
export const KUMPI_PELAAJAT: { nimi: string; pisteet: number; ottelut: number; maalit: number }[] = [
  { nimi: "Reijo Leppänen", pisteet: 555, ottelut: 429, maalit: 257 },
  { nimi: "Ville Vahalahti", pisteet: 470, ottelut: 706, maalit: 196 },
  { nimi: "Esa Keskinen", pisteet: 469, ottelut: 349, maalit: 149 },
  { nimi: "Jukka Vilander", pisteet: 455, ottelut: 506, maalit: 249 },
  { nimi: "Kai Nurminen", pisteet: 358, ottelut: 443, maalit: 184 },
  { nimi: "Tomi Kallio", pisteet: 282, ottelut: 383, maalit: 115 },
  { nimi: "Kimmo Rintanen", pisteet: 280, ottelut: 289, maalit: 115 },
  { nimi: "Ari Vuori", pisteet: 279, ottelut: 415, maalit: 132 },
  { nimi: "Hannu Virta", pisteet: 265, ottelut: 426, maalit: 63 },
  { nimi: "Mika Alatalo", pisteet: 260, ottelut: 431, maalit: 120 },
  { nimi: "Marko Kiprusoff", pisteet: 257, ottelut: 526, maalit: 63 },
  { nimi: "Timo Nummelin", pisteet: 201, ottelut: 441, maalit: 95 },
  { nimi: "Tony Virta", pisteet: 186, ottelut: 211, maalit: 74 },
  { nimi: "Rauli Tammelin", pisteet: 174, ottelut: 374, maalit: 67 },
  { nimi: "Jari Hirsimäki", pisteet: 171, ottelut: 207, maalit: 70 },
  { nimi: "Antti Aalto", pisteet: 169, ottelut: 253, maalit: 72 },
  { nimi: "Jouko Narvanmaa", pisteet: 163, ottelut: 400, maalit: 56 },
  { nimi: "Kalevi Aho", pisteet: 161, ottelut: 277, maalit: 67 },
  { nimi: "Mikko Eloranta", pisteet: 159, ottelut: 231, maalit: 79 },
];

export const KUMPI_MITTARIT = [
  { avain: "pisteet", kysymys: "Kumpi teki enemmän pisteitä TPS:n paidassa?", yksikko: "pistettä" },
  { avain: "maalit", kysymys: "Kumpi teki enemmän maaleja TPS:n paidassa?", yksikko: "maalia" },
  { avain: "ottelut", kysymys: "Kumpi pelasi enemmän Liiga-otteluita TPS:n paidassa?", yksikko: "ottelua" },
] as const;

/** Kaksi totta, yksi tarua — todet entity_facts-taulusta, tarut entity_fact_lies-taulusta. */
export const KAKSI_TOTTA: { nimi: string; todet: [string, string]; taru: string; totuus: string }[] = [
  { nimi: "Esa Keskinen",
    todet: ["Keskinen voitti HV71:n kanssa Ruotsin mestaruuden 1995.", "Keskinen voitti olympiahopeaa 1988 ja pronssia 1994."],
    taru: "Keskinen pelasi NHL:ssä kolme kautta Calgary Flamesissa.", totuus: "Keskinen ei pelannut NHL:ssä koskaan." },
  { nimi: "Hannu Virta",
    todet: ["Virta valittiin Liigan parhaaksi tulokkaaksi kaudella 1981–82.", "Virta valmensi TPS:n jälkeen Sveitsissä HC Luganoa."],
    taru: "Virta pelasi NHL:ssä yli 600 ottelua Buffalo Sabresissa.", totuus: "Virta pelasi NHL:ssä 245 ottelua." },
  { nimi: "Raimo Summanen",
    todet: ["Summanen valittiin Liigan parhaaksi valmentajaksi vuonna 2002.", "Summanen valmensi KHL:ssä Avangard Omskia."],
    taru: "Summanen valmensi Leijonat World Cupin voittoon 2004.", totuus: "Suomi hävisi World Cupin finaalin 2004 Kanadalle." },
  { nimi: "Esa Keskinen",
    todet: ["Keskinen keräsi Liigassa 658 pistettä 478 ottelussa.", "Keskinen valittiin Ruotsin Elitserienin arvokkaimmaksi pelaajaksi 1995."],
    taru: "Keskinen voitti Liigan pistepörssin kuusi kertaa.", totuus: "Keskinen voitti pistepörssin kolme kertaa." },
  { nimi: "Hannu Virta",
    todet: ["Buffalo Sabres varasi Virran NHL:ään vuonna 1981 sijalla 38.", "Virta voitti MM-hopeaa 1994 ja olympiapronssia Lillehammerissa 1994."],
    taru: "Virran pelinumero 4 on jäädytetty TPS:ssä.", totuus: "Jäädytetty numero on 23." },
  { nimi: "Raimo Summanen",
    todet: ["Edmonton Oilers varasi Summasen NHL:ään vuonna 1982 sijalla 125.", "Summanen teki Ilveksessä kaudella 1982–83 seuran ennätykselliset 45 maalia."],
    taru: "Summanen pelasi NHL:ssä Detroitissa ja Bostonissa.", totuus: "Summanen pelasi NHL:ssä Edmontonissa ja Vancouverissa." },
];
