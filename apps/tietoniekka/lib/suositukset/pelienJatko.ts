// EHDOTUSMALLI, kierros 2 (Heikki 30.12.2026) — pelin aihe. Jokaisella pelillä on aihe (kokoelma) ja joillakin lisäksi alateema (F1,
// tunturit, maalaukset) tai kohde (yksi seura, Harry Potter). Visarivi lasketaan näistä (aiheenVisat.ts) ja pelikaistat tiedostossa
// pelikaistat.ts. Yleispeleillä ei ole aihetta. Tarkistusnäkymä: /kirjasto/pelien-ehdotukset.
import { KT_TEEMAT, ktTeema } from "@/lib/kaksitotta/teemat";
import { PAKAT as JARJESTAPAKAT } from "@/lib/jarjesta/pakat";
import { AIHEET, aiheTeemalle } from "@/lib/kumpi15/aiheet";
import { MEGA_GRID } from "@/lib/megavisat";
import { TUPLA_KOKOELMA } from "@/lib/pelimuodot";
import { TEEMAT } from "@/lib/tuplaTaiKuitti";

/** Pelin tunniste muodossa <laji>:<slug>, esim. kumpi:jaakiekko, jarjesta:presidentit, kuvavisa:linnut. */
export type JatkoPeli = `${"kumpi" | "yhdista" | "tupla" | "kaksi-totta" | "jarjesta" | "kuvavisa" | "aanivisa" | "mega" | "kartta" | "muu"}:${string}`;

export type JatkoAihe = {
  /** Aiheosion otsikko. */
  otsikko: string;
  /** Kokoelma, josta visat tulevat. Lista = usean kokoelman visat vuorotellen. null = peli ilman aihetta: yleiset visat, yksi kokoelmaa kohti. */
  kokoelma: string | string[] | null;
  /** Kohdepeli: kohteen oma visa ja 1–2 lähikohdetta ensin. */
  karki?: string[];
  /** Oman seuran nimi: kärjeksi kohdevisat, joiden otsikossa se on. */
  kohteenSanat?: RegExp;
  /** Alateema: nimetyt visat, osiotagit tai alakokoelmat ja otsikon sanat. */
  ensin?: string[];
  tagit?: string[];
  sanat?: RegExp;
  /** Vain `ensin`-visat (Sääniekka): kokoelmaa ei käytetä täytteenä. */
  vainEnsin?: boolean;
  /** Jäävät pois (kilpailevat seurat). */
  pois?: RegExp;
};

const NIMET: Record<string, string> = {
  tiede: "Tiede ja teknologia", vaalit: "Vaalit ja politiikka", kaupungit: "Suomen kaupungit", matkakohteet: "Matkakohteet", tv: "TV ja suoratoisto",
  "tunnetut-henkilot": "Tähdet ja legendat",
};
const YLEISET: JatkoAihe = { otsikko: "Suosituimmat visat", kokoelma: null };
const LINNUT = ["suomen-linnut-visa", "suomen-pollot-yon-aanettomat-mestarit"], LUONTOKOHTEET = ["suomen-kansallispuistot-visa"], JOULU: Partial<JatkoAihe> = { tagit: ["joulu"] };

/** Pelit, joiden aihe on kokoelmaa tarkempi. Muut saavat aiheensa kokoelmasta. */
const TARKAT: Record<string, Partial<JatkoAihe>> = {
  "kartta:saaniekka": {
    otsikko: "Säävisat", vainEnsin: true,
    ensin: ["hurjimmat-myrskyt-suomessa", "maailman-kylmimmat-kolkat", "saa-ja-ilmakeha-taivaan-pikkuprintti", "maailman-kuumimmat-kolkat", "maailman-sateisimmat-kolkat"],
  },
  "kartta:kelikamera": { otsikko: "Suomen kaupungit ja sää", ensin: ["suomen-kaupunkien-sekavisa", "hurjimmat-myrskyt-suomessa", "saa-ja-ilmakeha-taivaan-pikkuprintti"] },
  "kartta:osavaltiot": { karki: ["new-york-big-apple", "abraham-lincoln-hirsimokista-historiankirjoihin"] },
  "aanivisa:suomen-linnut": { ensin: LINNUT },
  "kuvavisa:linnut": { ensin: LINNUT },
  "kuvavisa:elaimet": { tagit: ["elaimet"] },
  "kuvavisa:kasvit": { tagit: ["kasvit-sienet"] },
  "kuvavisa:maalaukset": { tagit: ["taide-design"] },
  "kuvavisa:rakennukset": { ensin: ["maailman-korkeimmat-rakennukset-visa", "suomen-tunnetuimmat-rakennukset"] },
  "jarjesta:tunturit-korkeus": { ensin: ["tunturin-salainen-elama-lappi-visa", ...LUONTOKOHTEET] },
  "jarjesta:jarvet-pinta-ala": { ensin: ["jarvien-katketyt-ihmeet-visa", "jokien-salainen-elama-visa", "itameri-visa"] },
  "jarjesta:kansallispuistot-pinta-ala": { ensin: [...LUONTOKOHTEET, "suomen-metsat-visa", "suomen-suot-visa"] },
  "jarjesta:vuoret-korkeus": { ensin: ["maailman-korkeimmat-vuoret-visa"], tagit: ["maapallon-ennatykset"] },
  "jarjesta:leijonat-maaottelut": { tagit: ["leijonat"] },
  "jarjesta:f1-voitot": { tagit: ["f1"] },
  "jarjesta:koripallomestaruudet": { ensin: ["korisliigan-historia-ja-mestarit", "susijengin-arvokisatarina", "koripallon-suomalaislegendat", "tapiolan-honka", "kouvolan-kouvot"] },
  "jarjesta:pesapallomestaruudet": { ensin: ["lauri-tahko-pihkala-pesapallon-isa"] },
  "jarjesta:olympiamitalit": { ensin: ["suomalaiset-hiihtajat-olympialaisissa-visa", "suomalaiset-talviolympiahetket-visa", "susijengin-arvokisatarina"] },
  "jarjesta:urheiluhetket": { ensin: ["suomalaiset-talviolympiahetket-visa", "suomalaiset-hiihtajat-olympialaisissa-visa", "susijengin-arvokisatarina"] },
  "jarjesta:keksinnot": { tagit: ["keksinnot-ja-tiedehistoria"] },
  "jarjesta:tieteen-kaannekohdat": { tagit: ["keksinnot-ja-tiedehistoria"] },
  "jarjesta:nostalgia-tv-sarjat": { ensin: ["suomalaiset-sketsiklassikot", "ulkomaiset-tv-sarjat-joita-suomi-katsoi", "tv-visailujen-kulta-aika"] },
  "jarjesta:joululaulut": JOULU, "jarjesta:jouluelokuvat": JOULU, "jarjesta:joulun-perinteet": JOULU, "kaksi-totta:joulu": JOULU, "tupla:joulu": JOULU,
  "mega:valioliiga-megavisa": { ensin: ["suomalaiset-valioliigassa-sisu-visa"], tagit: ["valioliiga"] },
  "mega:viihdemaailman-megavisa": { otsikko: "Musiikki, TV ja elokuvat" },
  "mega:kaikki-suomesta-mega": { otsikko: "Suomi-visat" },
  "tupla:sm-liiga": { ensin: ["sm-liiga-finaalidraamat"] },
  /* Kohdepelit: oma visa ja lähikohteet ensin. */
  "kumpi:harry-potter": { otsikko: "Elokuvat", karki: ["harry-potter-elokuvavisa", "jk-rowling-tietovisa", "taru-sormusten-herrasta-keski-maa"] },
};

/** Kuvavisojen, karttapelien ja muiden pelien kokoelma. Puuttuva = ei aihetta. */
const KOKOELMA: Record<string, string | string[]> = {
  "kuvavisa:linnut": "luonto", "kuvavisa:elaimet": "luonto", "kuvavisa:kasvit": "luonto", "kuvavisa:maalaukset": "kulttuuri", "kuvavisa:rakennukset": "matkakohteet",
  "kuvavisa:liput": "matkakohteet", "kuvavisa:vaakunat": "kaupungit", "kuvavisa:vaakuna": "kaupungit", "kuvavisa:kaupungit": "kaupungit", "kuvavisa:henkilot": "tunnetut-henkilot",
  "aanivisa:suomen-linnut": "luonto",
  "kartta:mika-maa": "matkakohteet", "kartta:mika-maa-euroviisut": "euroviisut", "kartta:kuntaliitos": "kaupungit", "kartta:rajanaapurit": "matkakohteet",
  "kartta:osavaltiot": "matkakohteet", "kartta:junankuljettaja": "kaupungit", "kartta:vaalipiiriketju": "vaalit", "kartta:kelikamera": "kaupungit", "kartta:saaniekka": "matkakohteet",
  "muu:tahdet": "tunnetut-henkilot", "muu:jarjesta-oma": "tunnetut-henkilot",
  "mega:sm-liiga-megavisa": "jaakiekko", "mega:valioliiga-megavisa": "jalkapallo", "mega:tv-ja-suoratoisto-mega": "tv", "mega:suomen-kaupungit-mega": "kaupungit",
  "mega:maailman-kolkat-mega": "matkakohteet", "mega:viihdemaailman-megavisa": ["musiikki", "tv", "elokuvat"], "mega:kaikki-suomesta-mega": ["historia", "luonto", "kaupungit", "kulttuuri"],
  "jarjesta:nostalgia-suomen-euroviisut": "euroviisut", "kumpi:harry-potter": "elokuvat",
};

export const jaa = (peli: string) => { const i = peli.indexOf(":"); return [peli.slice(0, i), peli.slice(i + 1)] as const; };

function pelinKokoelma(peli: string): string | string[] | null {
  const [laji, slug] = jaa(peli);
  if (KOKOELMA[peli]) return KOKOELMA[peli];
  if (laji === "kumpi" || laji === "yhdista") return aiheTeemalle(slug)?.kokoelma ?? null;
  if (laji === "tupla") return TUPLA_KOKOELMA[slug] ?? (TEEMAT.find((t) => t.slug === slug)?.painos ? "juhlat" : null);
  if (laji === "kaksi-totta") return ktTeema(slug)?.koti.kokoelma ?? null;
  /* Ikäjärjestyksen pakat eivät ole pakkalistassa: tunnetut suomalaiset. */
  if (laji === "jarjesta") return JARJESTAPAKAT.find((p) => p.slug === slug)?.collection.slug ?? "tunnetut-henkilot";
  return null;
}

export function pelinAihe(peli: string): JatkoAihe {
  const kokoelma = pelinKokoelma(peli), [laji, slug] = jaa(peli);
  if (!kokoelma) return YLEISET;
  const perus: JatkoAihe = { kokoelma, otsikko: typeof kokoelma === "string" ? NIMET[kokoelma] ?? aiheTeemalle(kokoelma)?.nimi ?? "Visat" : "Visat" };
  /* Oma seura: ensin seuran oma visa ja paikallisottelu, eikä muiden seurojen omia visoja lainkaan (Heikki 27.12.2026). */
  if (laji === "kumpi" && slug.startsWith("seura-")) {
    const oma = aiheTeemalle(slug)?.nimi ?? "";
    return { ...perus, kohteenSanat: seuranNimi(oma), pois: muutSeurat(oma) };
  }
  return { ...perus, ...TARKAT[peli] };
}

/** Seuran nimen taipumaton alku otsikoissa: "Kärppien", "Tapparan", "Lukon". Sport vain Vaasan Sportina. */
const VARTALOT: Record<string, string> = {
  Ässät: "Äss", HIFK: "HIFK", HPK: "HPK", Ilves: "Ilve", Jokerit: "Jokeri", Jukurit: "Jukuri", JYP: "JYP", KalPa: "KalPa", Kärpät: "Kärp", "Kiekko-Espoo": "Kiekko-Espoo",
  KooKoo: "KooKoo", Lukko: "Lukko|Lukon", Pelicans: "Pelicans", SaiPa: "SaiPa", Sport: "Vaasan Sport|Sportin", Tappara: "Tappara", TPS: "TPS",
};
const alussa = (vartalot: string[]) => new RegExp(`(^|[^\\p{L}])(${vartalot.join("|")})`, "u");
const seuranNimi = (n: string) => alussa([VARTALOT[n] ?? n]);
const muutSeurat = (oma: string) => alussa([...Object.keys(VARTALOT).filter((n) => n !== oma).map((n) => VARTALOT[n]), "Blues"]);

/** Kaikki pelit, joilla on oma tulosnäkymä (tarkistusnäkymä ja testit). */
export function kaikkiPelit(): string[] {
  return [
    ...AIHEET.map((a) => `kumpi:${a.slug}`), "kumpi:harry-potter", "kumpi:seura-tappara", "muu:paivan-kumpi", "muu:putki",
    ...AIHEET.map((a) => `yhdista:${a.slug}`), ...TEEMAT.map((t) => `tupla:${t.slug}`), ...KT_TEEMAT.map((t) => `kaksi-totta:${t.slug}`),
    ...JARJESTAPAKAT.filter((p) => p.julkaistu).map((p) => `jarjesta:${p.slug}`), "jarjesta:tunnetut-suomalaiset", "muu:jarjesta-oma",
    ...["linnut", "elaimet", "kasvit", "maalaukset", "rakennukset", "liput", "vaakunat", "henkilot", "kaupungit", "viikko"].map((k) => `kuvavisa:${k}`), "aanivisa:suomen-linnut",
    ...["suuri-mega-50", ...MEGA_GRID.map((m) => m.slug)].map((m) => `mega:${m}`),
    ...["mika-maa", "mika-maa-euroviisut", "saaniekka", "kelikamera", "kuntaliitos", "rajanaapurit", "osavaltiot", "junankuljettaja", "vaalipiiriketju"].map((k) => `kartta:${k}`),
    "muu:aikamatka", "muu:kerrostalokyttaaja", "muu:sanaetsiva", "muu:kahvisudoku", "muu:alypelit", "muu:tahdet",
  ];
}
