// SUOSITTELUMALLI — mitä pelin jälkeen ehdotetaan (Heikki hyväksyi 30.12.2026). Jokaisella pelillä on aihe, ja kaikki muu
// lasketaan siitä: visat aiheen suosituimmista, saman aiheen pelit ja pelilista. Jo pelatut ohitetaan selaimessa
// (jatkoValinta.ts). Visojen tiedot tulevat julkaistujen visojen listasta (välimuisti 1 h), joten uusi visa tulee mukaan itsestään.
// Tarkistusnäkymä: /kirjasto/pelien-ehdotukset.
import type { JatkoPromo } from "@/components/tn20/jatko/Jatkokaista";
import { KT_TEEMAT, ktTeema } from "@/lib/kaksitotta/teemat";
import { kaudella } from "@/lib/kausi";
import { PAKAT as JARJESTAPAKAT } from "@/lib/jarjesta/pakat";
import { haeMegavisa } from "@/lib/kokoelmat/runko3/data";
import { sopivat, type PromoAvain } from "@/lib/kokoelmat/runko3/promot";
import { AIHEET, aiheTeemalle } from "@/lib/kumpi15/aiheet";
import { MEGA_GRID } from "@/lib/megavisat";
import { TUPLA_KOKOELMA } from "@/lib/pelimuodot";
import { megavisaPromo, mikaMaaPromo, omaPromo, yhdistaPromo } from "@/lib/promo/data";
import { SUOSITTELEE } from "@/lib/suositukset/suosittelee";
import { TEEMAT } from "@/lib/tuplaTaiKuitti";
import { paivanKumpi } from "@/lib/visa3/pelit";
import { pelinKortti, pelinNimi } from "./pelit";
import type { PeliEhdokas } from "./jatkoValinta";

/** Pelilista järjestyksessä: ensimmäinen kaista, jos aiheella ei ole toista peliä, ja aina toinen kaista. */
export const PELILISTA = SUOSITTELEE.map((s) => s.kohde);
/** Pelin tunniste muodossa <laji>:<slug>, esim. kumpi:jaakiekko, jarjesta:presidentit, kuvavisa:linnut. */
export type JatkoPeli = `${"kumpi" | "yhdista" | "tupla" | "kaksi-totta" | "jarjesta" | "kuvavisa" | "aanivisa" | "mega" | "kartta" | "muu"}:${string}`;

export type JatkoAihe = {
  /** Aiheosion otsikko. */
  otsikko: string;
  /** Kokoelma, josta visat ja saman aiheen pelit tulevat. null = peli ilman aihetta: suosituimmat visat, yksi kokoelmaa kohti. */
  kokoelma: string | null;
  /** Kokoelman sisällä ensin: osiotagit tai alakokoelmat ja otsikon sanat. */
  tagit?: string[];
  sanat?: RegExp;
  /** Visat, jotka tulevat aina ensimmäisinä tässä järjestyksessä. */
  ensin?: string[];
  /** Vain `ensin`-visat (Sääniekka, Kelikamera): kokoelmaa ei käytetä täytteenä. */
  vainEnsin?: boolean;
  /** Jäävät pois (kilpailevat seurat). */
  pois?: RegExp;
  /** Saman aiheen pelit, kun ne eivät ole kokoelman tavalliset. */
  pelit?: string[];
};

const NIMET: Record<string, string> = {
  tiede: "Tiede ja teknologia", vaalit: "Vaalit ja politiikka", kaupungit: "Suomen kaupungit", matkakohteet: "Matkakohteet", tv: "TV ja suoratoisto",
  "tunnetut-henkilot": "Tähdet ja legendat",
};
/** Presidenttivisa on kannassa Historiaa, mutta kuuluu myös vaaliaiheeseen. */
const ENSIN: Record<string, string[]> = { vaalit: ["suomen-presidentit-visa"] };
const kokoelmasta = (slug: string): JatkoAihe => ({ otsikko: NIMET[slug] ?? aiheTeemalle(slug)?.nimi ?? "Visat", kokoelma: slug, ensin: ENSIN[slug] });
const SUOSITUT: JatkoAihe = { otsikko: "Suosituimmat visat", kokoelma: null };

/** Pelit, joiden aihe on kokoelmaa tarkempi. Muut saavat aiheensa kokoelmasta. */
const TARKAT: Record<string, Partial<JatkoAihe>> = {
  /* Heikin hyväksymä esikatselu 29.12.2026. */
  "kumpi:jalkapallo": { ensin: ["suomalaiset-euroopassa-hjk", "mestarien-liiga-suomalaiset", "suomalaiset-valioliigassa-sisu-visa", "jari-litmanen-lahden-taituri", "suomalaiset-euroopassa-historia", "sami-hyypia-anfieldin-suomalaissankari"] },
  "kartta:mika-maa": { ensin: ["kanariansaaret-tiedatko-tarpeeksi", "tiedatko-lontoosta-kaiken", "valimeren-saaret-visa-tunnetko-saaristot", "maailman-syrjaisimmat-paikat", "tallinna-tietovisa", "new-york-big-apple"] },
  "kartta:saaniekka": {
    otsikko: "Säävisat", vainEnsin: true, pelit: [],
    ensin: ["hurjimmat-myrskyt-suomessa", "maailman-kylmimmat-kolkat", "saa-ja-ilmakeha-taivaan-pikkuprintti", "maailman-kuumimmat-kolkat", "maailman-sateisimmat-kolkat"],
  },
  /* Samat visat kuin ennen (Heikki 23.12.2026): aukeavat autoilijalle ilman lajin seuraamista. */
  "kartta:kelikamera": {
    otsikko: "Tien päällä", vainEnsin: true,
    ensin: ["juha-kankkunen-laukaan-rallilegenda", "rallin-mm-sarja-historia-huippuhetket-visa", "tommi-makinen-rallokuningas", "suomen-mm-ralli-jyvaskyla", "timo-makinen-lentava-suomalainen", "formula1-suomalaiset", "jari-matti-latvala-rallisankari-tuurista", "suomalaiset-rallin-mm-sarjassa-visa"],
  },
  "aanivisa:suomen-linnut": { ensin: ["suomen-linnut-visa", "suomen-pollot-yon-aanettomat-mestarit", "kuikka-visa"], tagit: ["elaimet"] },
  "kuvavisa:linnut": { ensin: ["suomen-linnut-visa", "suomen-pollot-yon-aanettomat-mestarit", "kuikka-visa"], tagit: ["elaimet"] },
  "kuvavisa:elaimet": { tagit: ["elaimet"] },
  "kuvavisa:kasvit": { tagit: ["kasvit-sienet"] },
  "kuvavisa:maalaukset": { tagit: ["taide-design"] },
  "kuvavisa:rakennukset": { sanat: /rakennu|torni|silta|arkkiteht/i },
  "jarjesta:tunturit-korkeus": { tagit: ["maastot-vedet"] },
  "jarjesta:jarvet-pinta-ala": { tagit: ["maastot-vedet"] },
  "jarjesta:kansallispuistot-pinta-ala": { tagit: ["maastot-vedet"] },
  "jarjesta:vuoret-korkeus": { tagit: ["maapallon-ennatykset"] },
  "jarjesta:leijonat-maaottelut": { tagit: ["leijonat"] },
  "jarjesta:f1-voitot": { tagit: ["f1"] },
  "jarjesta:koripallomestaruudet": { tagit: ["koripallo"] },
  "jarjesta:pesapallomestaruudet": { sanat: /pesäpallo/i },
  "jarjesta:olympiamitalit": { tagit: ["urheiluhistoria"], sanat: /olympia/i },
  "jarjesta:urheiluhetket": { tagit: ["urheiluhistoria"] },
  "jarjesta:keksinnot": { tagit: ["keksinnot-ja-tiedehistoria"] },
  "jarjesta:tieteen-kaannekohdat": { tagit: ["keksinnot-ja-tiedehistoria"] },
  "jarjesta:elokuvat-oscarit": { tagit: ["hollywood"] },
  "jarjesta:nostalgia-suomen-euroviisut": { sanat: /euroviisu/i },
  "jarjesta:nostalgia-tv-sarjat": { sanat: /sarja|tv/i },
  "tupla:sm-liiga": { tagit: ["liigaseurat", "liigan-kohokohdat"] },
  "kumpi:harry-potter": { otsikko: "Elokuvat", kokoelma: "elokuvat", sanat: /harry potter/i },
};

/** Kuvavisojen, karttapelien ja muiden pelien kokoelma. Puuttuva = ei aihetta. */
const KOKOELMA: Record<string, string> = {
  "kuvavisa:linnut": "luonto", "kuvavisa:elaimet": "luonto", "kuvavisa:kasvit": "luonto", "kuvavisa:maalaukset": "kulttuuri", "kuvavisa:rakennukset": "matkakohteet",
  "kuvavisa:liput": "matkakohteet", "kuvavisa:vaakunat": "kaupungit", "kuvavisa:vaakuna": "kaupungit", "kuvavisa:kaupungit": "kaupungit", "kuvavisa:henkilot": "tunnetut-henkilot",
  "aanivisa:suomen-linnut": "luonto",
  "kartta:mika-maa": "matkakohteet", "kartta:mika-maa-euroviisut": "euroviisut", "kartta:kuntaliitos": "kaupungit", "kartta:rajanaapurit": "matkakohteet",
  "kartta:osavaltiot": "matkakohteet", "kartta:junankuljettaja": "kaupungit", "kartta:vaalipiiriketju": "vaalit", "kartta:kelikamera": "kaupungit", "kartta:saaniekka": "matkakohteet",
  "muu:tahdet": "tunnetut-henkilot", "muu:jarjesta-oma": "tunnetut-henkilot",
  "mega:sm-liiga-megavisa": "jaakiekko", "mega:valioliiga-megavisa": "jalkapallo", "mega:tv-ja-suoratoisto-mega": "tv", "mega:suomen-kaupungit-mega": "kaupungit",
  "mega:maailman-kolkat-mega": "matkakohteet",
};

const jaa = (peli: string) => { const i = peli.indexOf(":"); return [peli.slice(0, i), peli.slice(i + 1)] as const; };

function pelinKokoelma(peli: string): string | null {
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
  const perus = kokoelma ? kokoelmasta(kokoelma) : SUOSITUT;
  /* Oma seura: ensin seuran omat visat, eikä muiden seurojen visoja lainkaan. */
  if (laji === "kumpi" && slug.startsWith("seura-")) {
    const oma = aiheTeemalle(slug)?.nimi ?? "";
    return { ...perus, sanat: seuranNimi(oma), pois: muutSeurat(oma) };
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

/* ─── Pelit kaistoille ─────────────────────────────────────────────── */

export type KaistaEhdokas = PeliEhdokas & { nimi: string; promo: JatkoPromo };
type Haku = { avain: string; /** Megavisan tunniste selviää vasta haussa. */ hae: (iso: string) => Promise<(JatkoPromo & Pick<PeliEhdokas, "pelattu">) | null> } & Pick<PeliEhdokas, "laji" | "pelattu"> & { nimi: string };

/** Sivuston oma promo samoilla teksteillä ja kuvilla kuin kokoelmasivuilla. */
const oma = (avain: PromoAvain, tuplaPromo?: string) => sopivat({ promot: [avain], tuplaPromo, pelit: { otsikko: "" } })[0];
const pelipromo = <T,>(p: T | null) => (p ? { promo: p } : null);
const tupla = (aihe: string) => { const banneri = oma("tupla", aihe); return banneri ? { banneri } : null; };

const LISTAN_PELIT: Record<(typeof PELILISTA)[number], (iso: string) => Haku> = {
  aikamatka: () => ({ avain: "aikamatka", laji: "aikamatka", nimi: "Aikamatka", hae: async (iso) => { const p = oma("aikamatka"); return pelipromo(p ? await omaPromo(p, { saaniekka: null, kelikamera: null }, iso) : null); } }),
  /* Kerrostalokyttääjällä on oma banneri. */
  kerrostalokyttaaja: () => ({ avain: "kerrostalokyttaaja", laji: "kerrostalokyttaaja", nimi: "Kerrostalokyttääjä", pelattu: { kerrostalo: true }, hae: async () => { const banneri = oma("kerrostalokyttaaja"); return banneri ? { banneri } : null; } }),
  kumpi: () => ({ avain: "kumpi", laji: "kumpi", nimi: "Kumpi? Yleisvisa", hae: async (iso) => pelipromo(await paivanKumpi("yleisvisa", iso)) }),
  "mika-maa": (iso) => ({ avain: "mika-maa", laji: "mika-maa", nimi: "Mikä maa?", pelattu: { muisti: `tn-mm-${iso}` }, hae: async () => pelipromo(await mikaMaaPromo(iso)) }),
  tupla: () => ({ avain: "tupla", laji: "tupla", nimi: "Tupla tai kuitti", hae: async () => tupla(SUOSITTELEE.find((s) => s.kohde === "tupla")?.aihe ?? "musiikki") }),
};

/** Kokoelman pelit samassa järjestyksessä kaikille: Kumpi?, megavisa, Tupla tai kuitti, Yhdistä, Kaksi totta. */
function kokoelmanPelit(kokoelma: string, iso: string): Haku[] {
  const kumpi = AIHEET.find((a) => a.kokoelma === kokoelma && a.osat.some((o) => kaudella(o.kausi, iso)));
  const mega = MEGA_GRID.find((m) => KOKOELMA[`mega:${m.slug}`] === kokoelma);
  const tuplaAihe = Object.keys(TUPLA_KOKOELMA).find((t) => TUPLA_KOKOELMA[t] === kokoelma);
  const yhdista = AIHEET.find((a) => a.kokoelma === kokoelma);
  const kaksi = KT_TEEMAT.find((t) => t.koti.kokoelma === kokoelma && t.julkaistu && kaudella(t.kausi, iso));
  const pelit: (Haku | "" | null | undefined)[] = [
    kumpi && { avain: `kumpi-${kumpi.slug}`, laji: "kumpi", nimi: `Kumpi? ${kumpi.nimi}`, pelattu: { vara: `kumpi:${kumpi.slug}` }, hae: async () => pelipromo(await paivanKumpi(kumpi.slug, iso)) },
    mega && { avain: mega.slug, laji: "mega", nimi: pelinNimi(`mega:${mega.slug}`), hae: async () => { const m = await haeMegavisa(mega.slug, iso); return m && { promo: megavisaPromo(m), pelattu: { visa: m.id } }; } },
    tuplaAihe && { avain: `tupla-${tuplaAihe}`, laji: "tupla", nimi: `Tupla tai kuitti: ${TEEMAT.find((t) => t.slug === tuplaAihe)?.nimi}`, hae: async () => tupla(tuplaAihe) },
    yhdista && { avain: `yhdista-${yhdista.slug}`, laji: "yhdista", nimi: `Yhdistä: ${yhdista.nimi}`, pelattu: { vara: `yhdista:${yhdista.slug}` }, hae: async () => pelipromo(await yhdistaPromo(yhdista.slug, iso)) },
    kaksi && { avain: `kaksi-totta-${kaksi.slug}`, laji: "kaksi-totta", nimi: `Kaksi totta, yksi tarua: ${kaksi.nimi}`, pelattu: { vara: `kaksi_totta:${kaksi.slug}` }, hae: async () => pelipromo((await pelinKortti(`kaksi-totta:${kaksi.slug}`, new Map()))?.promo ?? null) },
  ];
  return pelit.flatMap((p) => p || []);
}

/** Aiheen pelejä enintään näin monta ehdokasta: ensimmäinen pelaamaton näytetään. */
const AIHEPELEJA = 3;
async function hae(l: Haku[], iso: string): Promise<KaistaEhdokas[]> {
  const kaikki = await Promise.all(l.map(async ({ hae, ...p }) => {
    const h = await hae(iso).catch(() => null);
    if (!h) return null;
    const { pelattu = p.pelattu, ...promo } = h;
    return { ...p, pelattu, promo: promo as JatkoPromo };
  }));
  return kaikki.flatMap((k) => k ?? []);
}

const OMA_LAJI: Record<string, string> = { "mika-maa-euroviisut": "mika-maa", "paivan-kumpi": "kumpi", putki: "kumpi" };

/** Kaistojen ehdokkaat. Juuri pelattu pelimuoto ei ole mukana (Kumpi?-pelin jälkeen ei toista Kumpi?-peliä). */
export async function haeKaistat(peli: string, iso: string): Promise<{ aihepelit: KaistaEhdokas[]; pelilista: KaistaEhdokas[] }> {
  const { kokoelma, pelit } = pelinAihe(peli), [tyyppi, slug] = jaa(peli);
  const omaLaji = OMA_LAJI[slug] ?? (tyyppi === "kartta" || tyyppi === "muu" ? slug : tyyppi);
  const muut = (l: Haku[]) => l.filter((p) => p.laji !== omaLaji);
  const aihe = kokoelma && !pelit ? muut(kokoelmanPelit(kokoelma, iso)).slice(0, AIHEPELEJA) : [];
  const [aihepelit, pelilista] = await Promise.all([hae(aihe, iso), hae(muut(PELILISTA.map((p) => LISTAN_PELIT[p](iso))), iso)]);
  return { aihepelit, pelilista };
}

/** Kaikki pelit, joilla on oma tulosnäkymä (tarkistusnäkymä ja testit). */
export function kaikkiPelit(): string[] {
  return [
    ...AIHEET.map((a) => `kumpi:${a.slug}`), "kumpi:harry-potter", "kumpi:seura-tappara", "muu:paivan-kumpi", "muu:putki",
    ...AIHEET.map((a) => `yhdista:${a.slug}`), ...TEEMAT.map((t) => `tupla:${t.slug}`), ...KT_TEEMAT.map((t) => `kaksi-totta:${t.slug}`),
    ...JARJESTAPAKAT.filter((p) => p.julkaistu).map((p) => `jarjesta:${p.slug}`), "jarjesta:tunnetut-suomalaiset", "muu:jarjesta-oma",
    ...["linnut", "elaimet", "kasvit", "maalaukset", "rakennukset", "liput", "vaakunat", "henkilot", "kaupungit", "viikko"].map((k) => `kuvavisa:${k}`), "aanivisa:suomen-linnut",
    ...["suuri-mega-50", ...MEGA_GRID.map((m) => m.slug)].map((m) => `mega:${m}`),
    ...["mika-maa", "mika-maa-euroviisut", "saaniekka", "kelikamera", "kuntaliitos", "rajanaapurit", "osavaltiot", "junankuljettaja", "vaalipiiriketju"].map((k) => `kartta:${k}`),
    "muu:aikamatka", "muu:kerrostalokyttaaja", "muu:alypelit", "muu:tahdet",
  ];
}
