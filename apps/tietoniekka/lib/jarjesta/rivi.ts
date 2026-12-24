// JÄRJESTÄ — yhteinen rivi (CD "Järjestä yhtenäinen UX", Heikki 2.11.2026): sama kortti hubissa, pelissä ja tuloksessa.
// Tavallinen moduuli, käytetään sekä palvelimella että clientillä.

/** Kokoelmassa ja hubissa kortit ovat vinossa (±0,5–1,3°); pelissä ne suoristuvat ja tuloksessa väärät jäävät vinoon. */
const KALLISTUS = ["-1.2deg", ".9deg", "-.5deg", "1.3deg", "-.9deg", ".6deg", "-1.1deg", ".8deg"];
export const kallistus = (i: number) => KALLISTUS[i % KALLISTUS.length];

/** KORTTISÄÄNTÖ: yli 13 merkin sanat tavutettuina (U+00AD), muuten kapea kortti pienentäisi nimen alle 12 px:n. */
const TAVUT: Record<string, string> = {
  Kristillisdemokraatit: "Kristillis­demokraatit",
  Perussuomalaiset: "Perus­suomalaiset",
  Vasemmistoliitto: "Vasemmisto­liitto",
  Sosialidemokraatit: "Sosiali­demokraatit",
  Kristiinankaupunki: "Kristiinan­kaupunki",
  kansallispuisto: "kansallis­puisto",
  Kangchendzönga: "Kangchen­dzönga",
  Aakenustunturi: "Aakenus­tunturi",
  /* TV, Elokuvat, Tiede ja Urheilu (24.12.2026). */
  Rintamäkeläiset: "Rintamä­keläiset",
  Kuningaskuluttaja: "Kuningas­kuluttaja",
  Kauriinmetsästäjä: "Kauriin­metsästäjä",
  Ilmestyskirja: "Ilmestys­kirja",
  tulevaisuuteen: "tulevaisuu­teen",
  Leijonakuningas: "Leijona­kuningas",
  Englantilainen: "Englanti­lainen",
  yksityisetsivä: "yksityis­etsivä",
  Mielensäpahoittaja: "Mielensä­pahoittaja",
  Ukkosenjohdatin: "Ukkosen­johdatin",
  Mikroaaltouuni: "Mikroaalto­uuni",
  Kuulakärkikynä: "Kuulakärki­kynä",
  Isorokkorokote: "Isorokko­rokote",
  Kuumailmapallo: "Kuumailma­pallo",
  Ensisilmäyksellä: "Ensisilmäyk­sellä",
  matkapuhelimen: "matka­puhelimen",
  Yhdysvalloissa: "Yhdys­valloissa",
  avaruuslentonsa: "avaruus­lentonsa",
  tähtienvälisen: "tähtien­välisen",
  kasvojensiirto: "kasvojen­siirto",
  avaruusasemalle: "avaruus­asemalle",
  avaruusteleskooppi: "avaruus­teleskooppi",
  Avaruussukkula: "Avaruus­sukkula",
  amerikkalainen: "amerikka­lainen",
  mikroprosessorinsa: "mikro­prosessorinsa",
  kännykkäpuhelu: "kännykkä­puhelu",
  Ydinsukellusvene: "Ydin­sukellusvene",
  käynnistettiin: "käynnis­tettiin",
  terveysjärjestö: "terveys­järjestö",
  suihkumatkustajakone: "suihku­matkustaja­kone",
  ehkäisypilleri: "ehkäisy­pilleri",
  avaruusaluksena: "avaruus­aluksena",
  olympiakultansa: "olympia­kultansa",
  talviolympialaiset: "talvi­olympialaiset",
  kesäolympialaiset: "kesä­olympialaiset",
  Schumacherista: "Schu­macherista",
  maailmanmestari: "maailman­mestari",
  maailmanmestaruuden: "maailman­mestaruuden",
  maailmanmestaruutensa: "maailman­mestaruutensa",
  maailmanennätyksen: "maailman­ennätyksen",
  maailmanennätyksellä: "maailman­ennätyksellä",
  Albertvillessä: "Albert­villessä",
  olympialaisissa: "olympia­laisissa",
  olympialaisten: "olympia­laisten",
  suomalaishiihtäjien: "suomalais­hiihtäjien",
  dopingskandaali: "doping­skandaali",
  arvokisaottelunsa: "arvokisa­ottelunsa",
  Neuvostoliiton: "Neuvosto­liiton",
  olympiajääkiekossa: "olympia­jääkiekossa",
  Keihäänheittäjä: "Keihään­heittäjä",
  keihäänheitossa: "keihään­heitossa",
  kotikisoissaan: "koti­kisoissaan",
  Olympiastadion: "Olympia­stadion",
  Vampyyripäiväkirjat: "Vampyyri­päiväkirjat",
  vampyyrintappaja: "vampyyrin­tappaja",
  Avaruusseikkailu: "Avaruus­seikkailu",
};
export const tavuta = (nimi: string) => nimi.replace(/[^\s\-–]+/g, (w) => TAVUT[w] ?? w);

/** KORTTISÄÄNTÖ: pisin rivitettävä osa (välilyönti, yhdysmerkki tai tavuviiva U+00AD jakaa) → nimen koko CSS:ssä. */
export const pisinTavu = (nimi: string) => Math.max(...nimi.split(/[\s\-–­]+/).map((w) => w.length));

/** Tuloksessa vuosi riittää (CD 3e), mutta saman vuoden osuessa samalle riville järjestys ei näkyisi: silloin koko
 *  päivämäärä (Jäätteenmäki ja Vanhanen 2003, Rinne ja Marin 2019). Muut arvot ("1 317 m") sellaisenaan. */
export function vuosiTaiPaiva(arvot: string[]): string[] {
  const vuosi = (a: string) => a.match(/^\d{1,2}\.\d{1,2}\.(\d{4})$/)?.[1] ?? null;
  const vuodet = arvot.map(vuosi);
  return arvot.map((a, i) => {
    const v = vuodet[i];
    return v && vuodet.filter((x) => x === v).length === 1 ? v : a;
  });
}

/** Ohjeen loppu kaikissa pakoissa: napautus vaihtaa kaksi korttia, raahaus siirtää. */
export const VAIHTO_OHJE = "Napauta kahta vaihtaaksesi, tai raahaa.";
