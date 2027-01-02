// KUMPI? 2.0 — kysymysgeneraattori (brief 20.11.2026, A2). Puhdas funktio: data + teema + siemen → kysymykset.
// Pohjana lib/duel.ts (vanha Kumpi?), mutta kysymyslause tulee kentästä kumpi_kysymys ja vaikeus, monipuolisuus,
// pelipaikka- ja kuvasäännöt ovat uusia. Sama siemen = samat kysymykset (Päivän Kumpi?, haastelinkki ?sarja=).

import { siemen as siemenRng } from "@/lib/jarjesta/siemen";
import { mittaritSopivat } from "@/lib/vertailu";
import { AIHEKUVIOT } from "@/lib/aihekuviot";
import type { Aihe } from "./aiheet";
import { aiheTeemalle } from "./aiheet";
import { mittari } from "./mittarit";
import { OSASTA_VAHINTAAN, aikarajaPitaa, faktaVuotaa, faktanArvo, faktanLause, faktanRivit, nollapari, onFakta, osaAihe, pariSopii, saantoKelpaa, samaaAlaa } from "./saannot";
import { KIEKKO_LUOKKA, KP_ATTR, MV_ATTR, PERUSTEEMAT, type KiekkoLuokka, type Teema } from "@/lib/kumpi/teemat";
import type { KDef, KEnt, KVisa, KumpiData, KumpiKysymys, Vaikeus, Vaihtoehto } from "./tyypit";

const VUOSI_S = 365.25 * 86400;

/* ─── Muotoilu ─────────────────────────────────────────────────────── */

/** Luku suomalaisittain: tuhaterotin sitova välilyönti ("1 457"), desimaalipilkku. Vuosilukuihin ei erotinta. */
export function fiLuku(n: number): string {
  const pyor = Math.abs(n) >= 100 ? Math.round(n) : Math.round(n * 10) / 10;
  const [koko, des] = String(Math.abs(pyor)).split(".");
  const ryhm = koko.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${n < 0 ? "−" : ""}${ryhm}${des ? `,${des}` : ""}`;
}

/** Attribuutit, joiden arvo on vuosiluku (ei tuhaterotinta). */
const VUOSI_ATTR = new Set([
  "founded_year", "lh_built", "park_founded", "mp_first_year", "year", "liiga_debut", "nhl_debut", "start_year", "party_founded",
  // Presidentin aloitusvuosi (display_value "1925", Cowork 20.11.2026) ja seurojen vuodet.
  "pres_start", "liiga_since", "first_title_year", "latest_title_year", "founded_hockey",
  // SM-sarjojen viimeisin mestaruus (Heikki 23.11.2026).
  "koripallo_latest_title_m", "lentopallo_latest_title_m", "pesapallo_latest_title_m", "jalkapallo_latest_title_m",
  "band_founded",
  // EU- ja Nato-jäsenyyden alkuvuosi (Heikki 26.11.2026).
  "eu_join_year", "nato_join_year",
  // Euroviisujen edustus- ja voittovuosi (Heikki 28.11.2026).
  "esc_year", "esc_win_year",
  // Nostalgian tv-sarjojen ja elokuvien vuodet (puuttuivat 9.12.2026: kortilla näkyi "1 987") sekä yritysten, keksintöjen
  // ja kirjojen vuodet (Heikki 10.12.2026).
  "tv_start_year", "film_year", "song_year", "company_founded", "invention_year", "book_year",
  // Hallitsijat, maalaukset, kulttuurihenkilöt ja nähtävyydet (Heikki 2.1.2027).
  "reign_start_year", "person_birth_year", "painting_year", "landmark_year", "war_start_year",
]);

/* ─── Pelikohtaiset katot (Heikki 27.12.2026 ja 2.1.2027) ──────────── */

/** Vuosilukukysymykset: kaikki, joissa verrataan vuosia, myös epoch-arvot (syntymäaika, pääministerin aloitus). */
const onVuosi = (key: string) => VUOSI_ATTR.has(key) || key === "birth" || key === "pm_start";
/** Kokokysymykset: kohteen fyysinen mitta (pituus, korkeus, paino, pinta-ala, läpimitta). Väkiluku ei ole koko. */
const KOKO_ATTR = new Set([
  "height_cm", "length_cm", "wingspan_cm", "species_weight_kg", "birth_weight_kg", "height_m", "mountain_height", "country_highpoint",
  "lh_height_m", "landmark_height_m", "painting_height_cm", "body_diameter_km", "area_km2", "park_area_km2", "region_area", "country_area",
  "river_length", "shoreline_km",
]);
export type Kattoryhma = "vuosi" | "koko";
export const kattoryhma = (key: string): Kattoryhma | null => (onVuosi(key) ? "vuosi" : KOKO_ATTR.has(key) ? "koko" : null);
/** Enintään näin monta 15 parin pelissä. Katto ylittyy vain, jos peli ei muuten täyty (Vaalit, Musiikki, Tähdet). */
export const KATOT: Record<Kattoryhma, number> = { vuosi: 8, koko: 4 };
/** Sama kysymystyyppi enintään näin monta kertaa pelissä, samalla joustolla. */
export const TYYPPI_MAKSIMI = 3;
/** Kaupungeissa asukaslukuja enintään näin monta, kaupungit ja maakunnat yhteensä. */
export const ASUKASLUKUJA_ENINTAAN = 3;
export const onAsukasluku = (key: string) => key === "population" || key === "region_pop";

/* ─── Tunnettuus ───────────────────────────────────────────────────── */

/** 1 = lähes kaikki tuntevat, 2 = moni tuntee, 3 = harvinainen tai ei arvioitu. Osa luokista on kannassa vain scopessa
 *  "luonnos": niitä ei siirretä live-arvoiksi, koska teemojen rajaukset (teemat.ts) lukevat live-arvoa. */
export const tunnettuusluokka = (e: KEnt): number => e.v.tunnettuus ?? e.s.luonnos?.tunnettuus ?? 3;
/** Luokkaa käytetään erän rajana vain, kun siihen kuuluu vähintään näin monta eri kohdetta (kaksi kertaa erän tarve).
 *  Seurapeleissä ja Harry Potterissa luokan 1 kohteita on 0–5: niillä samat 6–25 paria toistuisivat pelistä toiseen. */
const TUTTUJA_VAHINTAAN = 2 * 2 * 5;

/** "Kumpi heistä on pelannut enemmän [Liiga-otteluita]?" → osat. Paikkamerkit täytetään ennen jakoa. */
export function jaaKysymys(lause: string): { ennen: string; avain: string; jalkeen: string } {
  const m = lause.match(/^(.*?)\[(.+?)\](.*)$/);
  if (!m) return { ennen: lause, avain: "", jalkeen: "" };
  return { ennen: m[1], avain: m[2], jalkeen: m[3] };
}

const kokoLause = (o: { ennen: string; avain: string; jalkeen: string }) => `${o.ennen}${o.avain}${o.jalkeen}`;

/** Vastauslistan lause nimien kanssa. Vain "Kumpi …?" -alkuiset taipuvat luontevasti; muut sellaisinaan. */
export function listalause(lause: string, a: string, b: string): string {
  if (!lause.endsWith("?")) return lause;
  // "Kummassa kaupungissa …?" ei taivu nimien kanssa ("Nokiassa"): nimet kaksoispisteen jälkeen.
  if (!/^Kumpi /.test(lause)) return lause.replace(/\?$/, `: ${a} vai ${b}?`);
  const runko = lause.replace(/^Kumpi heistä /, "Kumpi ").replace(/^Kumpi näistä \S+ /, "Kumpi ");
  return runko.replace(/\?$/, `, ${a} vai ${b}?`);
}

const HENKILO_KINDIT = new Set(["person", "player"]);

function lyhytNimet(a: KEnt, b: KEnt): [string, string] {
  if (!HENKILO_KINDIT.has(a.kind) || !HENKILO_KINDIT.has(b.kind)) return [a.nimi, b.nimi];
  const s = (n: string) => n.trim().split(/\s+/).pop() ?? n;
  const sa = s(a.nimi);
  const sb = s(b.nimi);
  // Hallitsijan nimen loppu ei ole sukunimi ("Nikolai II", "Katariina Suuri"): koko nimi.
  const hallitsija = (e: KEnt) => e.v.reign_years !== undefined || /^[IVX]+$/.test(s(e.nimi));
  return sa === sb || hallitsija(a) || hallitsija(b) ? [a.nimi, b.nimi] : [sa, sb];
}

/* ─── Attribuuttimääritys teemassa ─────────────────────────────────── */

/** "liiga_games@seura" = seurakohtainen arvo (scope = teeman seura). */
type Spec = { avain: string; key: string; seura: string | null };

function spec(avain: string, teema: Teema): Spec {
  const [key, mod] = avain.split("@");
  const seura = mod === "seura" && teema.pooli.tapa === "seura" ? teema.pooli.seura : null;
  return { avain, key, seura };
}

function arvo(e: KEnt, s: Spec): number | undefined {
  return s.seura ? e.s[s.seura]?.[s.key] : e.v[s.key];
}

/* ─── Pooli ────────────────────────────────────────────────────────── */

/**
 * Suomikiekon legenda (testipalaute 20.11.2026: pelkät entity_facts-rivit päästivät mukaan nykypelaajia kuten
 * Haapala ja Metsola). Pelkkä yksi MM- tai olympiakulta ei riitä (vuoden 2022 joukkueet). Legenda = Stanley Cup,
 * vähintään 500 NHL-ottelua, 150 maaottelua tai 900 Liiga-ottelua. Raja-arvot ovat Heikin vahvistettavia.
 */
export function onLegenda(e: KEnt): boolean {
  return (
    e.v.has_stanley_cup === 1 || (e.v.stanley_cups ?? 0) > 0 ||
    (e.v.nhl_games ?? 0) >= 500 || (e.v.nt_games ?? 0) >= 150 || (e.v.liiga_games ?? 0) >= 900
  );
}

/** Nimen pisin sana, joka mahtuu kuvalliseen korttiin 320 px:n ruudulla (Kristiinankaupunki). Pidempi ei pääse pariin. */
const PISIN_SANA = 18;
const mahtuu = (nimi: string) => nimi.split(/[\s\-–]+/).every((w) => w.length <= PISIN_SANA);

/** Historian tapahtumiin kuuluvat myös Aikamatkan vuosikortit, joilla on pariryhmä (Heikki 2.1.2027). */
const AIKAMATKA_TEEMAT = new Set(["historia", "suomen-historia"]);

export function teemanPooli(data: KumpiData, teema: Teema): KEnt[] {
  const p = teema.pooli;
  const kohteet = AIKAMATKA_TEEMAT.has(teema.slug) ? [...data.entities, ...(data.aikamatkaTapahtumat ?? [])] : data.entities;
  return kohteet.filter((e) => {
    if (!mahtuu(e.nimi)) return false;
    switch (p.tapa) {
      case "kind": return p.kinds.includes(e.kind) && (!p.rajaus || p.rajaus(e));
      case "legendat": return e.kind === "player" && onLegenda(e);
      case "liiga": return e.kind === "player" && e.v.liiga_games !== undefined;
      case "seura": return e.kind === "player" && e.seurat.includes(p.seura);
      case "suomalaiset": return e.kind === "person" && e.suomalainen;
    }
  });
}

/** Flag-kysymyksen voittajan vuosiattribuutti ("Voitti 2022"). */
export const FLAG_VUODET: Record<string, string> = {
  has_stanley_cup: "stanley_cup_years",
  has_wc_gold: "wc_gold_years",
  oly_gold: "oly_gold_years",
};

/** Flag-arvorivit (brief A2): voittaja / ei-voittaja. Muut flagit eivät ole Kumpi?:ssa ennen kuin pari kirjoitetaan.
 *  Funktio = rivi entiteetin omista tiedoista (seuroilla mestaruusmäärä ja ensimmäinen liigakausi). */
type FlagRivi = string | null | ((e: KEnt) => string | null);
const FLAG_RIVIT: Record<string, { kylla: FlagRivi; ei: FlagRivi }> = {
  has_stanley_cup: { kylla: null, ei: "Ei ole voittanut" },
  has_wc_gold: { kylla: null, ei: "Ei ole voittanut" },
  oly_gold: { kylla: null, ei: "Ei ole voittanut" },
  has_nhl: { kylla: "Pelasi NHL:ssä", ei: "Ei ole pelannut NHL:ssä" },
  has_title: { kylla: (e) => e.d.titles ? siistiArvo(e.d.titles, "titles") : "On voittanut", ei: "Ei ole voittanut" },
  is_founding_member: { kylla: "Mukana 1975", ei: (e) => e.v.liiga_since ? `Liigaan ${e.v.liiga_since}` : "Ei ollut mukana" },
};

/** Kelpaako entiteetti attribuutin pooliin (arvo olemassa, flagilla nimenomainen 0/1 ja voittajalla vuodet). */
function kelpaa(e: KEnt, s: Spec, def: KDef): boolean {
  if (onFakta(s.key)) return faktanArvo(s.key, e) !== null;
  if (def.mode === "category") return e.seurat.length > 0;
  const v = arvo(e, s);
  if (v === undefined || !Number.isFinite(v)) return false;
  if (def.mode === "flag") {
    if (v !== 0 && v !== 1) return false;
    if (v === 1 && FLAG_VUODET[s.key] && !e.d[FLAG_VUODET[s.key]]) return false;
  }
  if (MV_ATTR.has(s.key) && e.paikka !== "mv") return false;
  if (KP_ATTR.has(s.key) && e.paikka !== "kp") return false;
  return true;
}

/* ─── Ero ja vaikeus ───────────────────────────────────────────────── */

const relGap = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b), 1);

function ero(def: KDef, va: number, vb: number): number {
  if (def.gapMode === "absolute") return Math.abs(va - vb) / def.gapDivisor;
  return relGap(va, vb);
}

function eroKelpaa(key: string, def: KDef, g: number): boolean {
  if (key === "liiga_clubs") return g >= 2; // vähintään 2 seuran ero (A2 erityisrajat)
  if (def.maxGap !== null && g > def.maxGap) return false;
  if (def.minGap !== null && g < def.minGap) return false;
  return true;
}

function vaikeusErosta(key: string, def: KDef, g: number): Vaikeus {
  if (key === "liiga_clubs") return "vaikea"; // aina vaikea
  if (def.easyGap !== null && g >= def.easyGap) return "helppo";
  if (def.midGap !== null && g >= def.midGap) return "keski";
  return "vaikea";
}

/** Pienet luvut: 1 ja 2 maalia eroavat suhteellisesti paljon, mutta pari ei ole helppo. Suhteellisessa vertailussa
 *  kokonaisluvut, joista suurempi on enintään 5 ja ero 1, ovat keskitasoa (Heikki 2.1.2027). */
const pieniEro = (def: KDef, va: number, vb: number) =>
  def.gapMode === "relative" && Number.isInteger(va) && Number.isInteger(vb) && Math.max(va, vb) <= 5 && Math.abs(va - vb) === 1;

/* ─── Arvot ja faktalause ──────────────────────────────────────────── */

/** Kannan näyttöarvo kortin arvoriville: sulkulisäykset pois ("210 112 (31.12.2025)" → "210 112"), yli
 *  nelinumeroisiin lukuihin tuhaterotin ("3766 km" → "3 766 km"). Vuosilukuihin ei erotinta. */
export function siistiArvo(nayttö: string, key: string): string {
  // " as." pois: kannassa osa asukasluvuista on "5 600 000 as.", osa ilman, ja kysymys kertoo jo yksikön.
  let t = nayttö.replace(/\s*\([^)]*\)\s*$/, "").replace(/\s+as\.$/, "").trim();
  if (!VUOSI_ATTR.has(key)) t = t.replace(/(^|[^\d,.\u00a0 ])(\d{4,})(?![\d,])/g, (_, a: string, n: string) => `${a}${fiLuku(Number(n))}`);
  return t.replace(/(\d) (\d{3})/g, "$1\u00a0$2");
}

function nayttoarvo(e: KEnt, s: Spec): string {
  if (s.key === "birth") {
    const v = e.v.birth;
    return `s. ${new Date(v * 1000).getUTCFullYear()}`;
  }
  const v = arvo(e, s)!;
  // Maan korkein kohta: kannan näyttöarvossa on huipun nimi ("Qullai Ismoili Somonī, 7 495 m"), joka ei mahdu korttiin.
  // Kortille korkeus, huipun nimi faktalauseeseen ({apvm} = text_value).
  if (s.key === "country_highpoint") return siistiArvo(`${Math.round(v)} m`, s.key);
  // Huippunopeus: kannan näyttöarvossa voi olla selite ("tavallisesti noin 40 km/h, enintään 72 km/h"), kortille luku.
  if (s.key === "speed_kmh") return `${fiLuku(v)}\u00a0km/h`;
  if (!s.seura && e.d[s.key]) return siistiArvo(e.d[s.key], s.key);
  if (VUOSI_ATTR.has(s.key)) return String(Math.round(v));
  return fiLuku(v);
}

function flagArvo(e: KEnt, key: string, voittaja: boolean): string {
  const r = FLAG_RIVIT[key] ?? { kylla: "Kyllä", ei: "Ei" };
  const rivi = (x: FlagRivi) => (typeof x === "function" ? x(e) : x);
  if (!voittaja) return rivi(r.ei) ?? "Ei";
  if (FLAG_VUODET[key]) return e.d[FLAG_VUODET[key]] ?? "Voitti";
  return rivi(r.kylla) ?? "Kyllä";
}

function fakta(def: KDef, s: Spec, w: KEnt, l: KEnt, wArvo: string, lArvo: string, x: string): string {
  let eroTxt = "";
  if (s.key === "birth") {
    const y = (l.v.birth - w.v.birth) / VUOSI_S;
    eroTxt = `${Math.round(y)} vuotta`;
  } else if (def.mode === "numeric") {
    eroTxt = fiLuku(Math.abs((arvo(w, s) ?? 0) - (arvo(l, s) ?? 0)));
  }
  // Nimi, joka päättyy numeroon ("Kuoleman varjelukset, osa 1"), ei saa liimautua arvoon ("osa 1 2010"): kaksoispistemuoto.
  const numeroLoppu = /\d$/.test(w.nimi) || /\d$/.test(l.nimi);
  const tpl = def.factTemplate ?? (def.mode === "numeric" && !numeroLoppu ? "{a} {aarvo}, {b} {barvo}." : "{a}: {aarvo}. {b}: {barvo}.");
  return tpl
    .replaceAll("{a}", w.nimi).replaceAll("{b}", l.nimi)
    .replaceAll("{aarvo}", wArvo).replaceAll("{barvo}", lArvo)
    .replaceAll("{av}", wArvo).replaceAll("{bv}", lArvo)
    // {apvm}: tarkka päivämäärä tekstiarvosta, jos se on (presidentit "2.3.1925"; kortissa vain vuosi).
    .replaceAll("{apvm}", w.t[s.key] ?? wArvo.replace(/^s\. /, "")).replaceAll("{bpvm}", l.t[s.key] ?? lArvo.replace(/^s\. /, ""))
    .replaceAll("{ero}", eroTxt).replaceAll("{x}", x)
    // Päivämäärä päättyy jo pisteeseen ("31.10.").
    .replace(/\.\.(?=\s|$)/g, ".");
}

/* ─── Arvonta ──────────────────────────────────────────────────────── */

type Rng = () => number;

/** Painotettu sekoitus (Efraimidis–Spirakis): avain = u^(1/w). */
function painotettuJarjestys<T extends { paino: number }>(xs: T[], rng: Rng): T[] {
  return xs
    .map((x) => ({ x, k: Math.pow(rng(), 1 / Math.max(0.05, x.paino)) }))
    .sort((a, b) => b.k - a.k)
    .map((o) => o.x);
}

const pariAvain = (key: string, a: KEnt, b: KEnt) => `${key}|${[a.id, b.id].sort().join("|")}`;

/** Yhden pelin (15 paria) monipuolisuustila. */
export type Jakso = {
  edellinen: string | null;
  attrMaara: Map<string, number>;
  perheMaara: Map<string, number>;
  luokkaMaara: Map<KiekkoLuokka, number>;
  henkiloMaara: Map<string, number>;
  /** Montako kertaa sama kohde saa nyt esiintyä: 1, ja vasta pakon edessä 2 tai 3 (teePeli). */
  maxHenkilo: number;
  /** Molempien kohteiden tunnettuusluokka on enintään tämä (teePeli). 3 = ei rajaa. */
  maxLuokka: number;
  /** Pelin kohteiden nimet (Teema.kohdeKerran: sama kappale ei kahdesti; visaparien nimet eivät toistu). */
  nimet: Set<string>;
  /** Visakysymysten ja käsin tehtyjen kysymysten vaihtoehdot: samaa kohdetta ei kysytä enää parissa. */
  visaNimet: Set<string>;
  /** Järvien ja jokien suomi/ulkomaat-sekaparit pelissä. */
  sekaparit: number;
  /** Käänteisten kysymysten tavoite ja tähänastinen määrä. */
  kaanto: { tavoite: number; maara: number };
  n: number;
};
export const uusiJakso = (kaanteisia = 0): Jakso => ({
  edellinen: null, attrMaara: new Map(), perheMaara: new Map(), luokkaMaara: new Map(), henkiloMaara: new Map(), maxHenkilo: 1, maxLuokka: 3,
  nimet: new Set(), visaNimet: new Set(), sekaparit: 0, kaanto: { tavoite: kaanteisia, maara: 0 }, n: 0,
});

export type Konteksti = {
  data: KumpiData;
  teema: Teema;
  rng: Rng;
  /** Istunnon käytetyt parit (ei toistu koskaan). */
  kaytetyt: Set<string>;
  blocks: Set<string>;
  /** Pooli attribuuteittain (välimuisti). */
  poolit: Map<string, KEnt[]>;
  pohja: KEnt[];
};

export function uusiKonteksti(data: KumpiData, teema: Teema, siemen: string): Konteksti {
  return {
    data, teema, rng: siemenRng(siemen), kaytetyt: new Set(), blocks: new Set(data.blocks),
    poolit: new Map(), pohja: teemanPooli(data, teema),
  };
}

function pooli(ctx: Konteksti, s: Spec, def: KDef): KEnt[] {
  let p = ctx.poolit.get(s.avain);
  if (!p) {
    p = ctx.pohja.filter((e) => kelpaa(e, s, def) && saantoKelpaa(ctx.teema, s.key, e));
    ctx.poolit.set(s.avain, p);
  }
  return p;
}

/** Teeman käyttökelpoiset attribuuttimääritykset (määrittely olemassa ja pooli ≥ 2). */
export function teemanSpecit(ctx: Konteksti): Spec[] {
  return ctx.teema.attrs
    .map((a) => spec(a, ctx.teema))
    .filter((s) => {
      const def = ctx.data.defs[s.key];
      return !!def && (def.mode === "numeric" || def.mode === "flag" || def.mode === "category") && pooli(ctx, s, def).length >= 2;
    });
}

/** Kysymysperheet: lähes samaa kysyvät tyypit (Heikki 15.12.2026). Perheettömät tyypit ovat oma perheensä. */
export const KYSYMYSPERHE: Record<string, string> = {
  spotify_streams_global: "spotify", spotify_streams_fi: "spotify",
  esc_year: "euroviisut", esc_win_year: "euroviisut", esc_final_place: "euroviisut",
  liiga_games: "liiga_ura", liiga_goals: "liiga_ura", liiga_assists: "liiga_ura", liiga_points: "liiga_ura",
  nhl_games: "nhl_ura", nhl_goals: "nhl_ura", nhl_assists: "nhl_ura", nhl_points: "nhl_ura",
};
export const perheOf = (key: string) => KYSYMYSPERHE[key] ?? key;

/** Järvien ja jokien sekapari (toinen suomalainen, toinen ulkomainen): enintään 2 pelissä, ja silloinkin harvoin. */
const MAX_SEKAPARIT = 2;
const SEKAPARI_TODENNAKOISYYS = 0.15;
const vesi = (e: KEnt) => e.kind === "lake" || e.kind === "river";
const vesiSekapari = (a: KEnt, b: KEnt) => vesi(a) && vesi(b) && a.tags.includes("suomi") !== b.tags.includes("suomi");

/** Ikäkysymyksen parit saman alan sisältä (Heikki 15.12.2026: muusikko–muusikko, urheilija–urheilija). Ala on
 *  fact_entities.domain. fact_attribute_defs.max_domain_distance on vanhan Kumpi?:n (lib/duel.ts) kenttä: Kumpi? 2.0 ei
 *  lue sitä, ja arvo 1 sallisi myös lähialat (muusikko–näyttelijä), joten ehto on tässä. */
export const henkilonAla = (e: KEnt): string | null => e.ala ?? null;
const SAMA_ALA_ATTR = new Set(["birth"]);

/** Käänteisiä kysymyksiä 3–5 pelissä (ei ensimmäinen kysymys). */
const KAANTO_TODENNAKOISYYS = 0.5;
function kaannetaanko(ctx: Konteksti, j: Jakso): boolean {
  const k = j.kaanto;
  if (j.n === 0 || k.maara >= k.tavoite) return false;
  return ctx.rng() < KAANTO_TODENNAKOISYYS;
}

const nimiAvain = (e: KEnt) => e.nimi.trim().toLowerCase();
/** Nimen osat vertailuun: "Kojo: Nuku pommiin" on sama kohde kuin "Kojo" ja "Nuku pommiin". */
export const nimenOsat = (nimi: string) => { const n = nimi.trim().toLowerCase(); return [...new Set([n, ...n.split(": ")])]; };

function henkiloVapaa(ctx: Konteksti, j: Jakso, e: KEnt) {
  if (j.visaNimet.size && nimenOsat(e.nimi).some((n) => j.visaNimet.has(n))) return false;
  if (ctx.teema.kohdeKerran && (j.henkiloMaara.has(e.ihminen) || j.nimet.has(nimiAvain(e)))) return false;
  return (j.henkiloMaara.get(e.ihminen) ?? 0) < j.maxHenkilo;
}

/** Tapahtumapari, jonka vastauksen voi päätellä nimestä: saman aiheen alku ja loppu ("Ensimmäinen maailmansota alkoi" /
 *  "… päättyi", "Berliinin muuri rakennettiin" / "… murtui", "Elisabet II kruunattiin" / "… kuoli"). Tunnistetaan
 *  yhteisestä vähintään 7-kirjaimisesta sanasta, kun yleiset tapahtumasanat ("perustettiin", "Ensimmäinen") ohitetaan. */
const YLEISET_SANAT = new Set([
  "ensimmäinen", "ensimmäiset", "ensimmäisen", "perustettiin", "julkaistiin", "ilmestyi", "avattiin", "käyttöön",
  "otettiin", "valittiin", "pidettiin", "liittyi", "presidentiksi", "presidentti", "maailmanmestaruuden", "voitti", "päättyi",
]);
const aiheSanat = (nimi: string) =>
  new Set(nimi.toLowerCase().split(/[\s\-–:,.]+/).filter((w) => !YLEISET_SANAT.has(w)).map((w) => w.replace(/(in|n)$/, "")).filter((w) => w.length >= 7));
function samaAihe(a: KEnt, b: KEnt): boolean {
  if (a.kind !== "event" || b.kind !== "event") return false;
  const sa = aiheSanat(a.nimi);
  for (const w of aiheSanat(b.nimi)) if (sa.has(w)) return true;
  return false;
}

/** Yrittää muodostaa yhden kysymyksen annetulla attribuutilla ja vaikeudella. */
function yritaPari(ctx: Konteksti, s: Spec, def: KDef, tavoite: Vaikeus | null, jakso: Jakso): KumpiKysymys | null {
  const { rng } = ctx;
  const p = pooli(ctx, s, def).filter((e) => tunnettuusluokka(e) <= jakso.maxLuokka && henkiloVapaa(ctx, jakso, e));
  if (p.length < 2) return null;

  if (onFakta(s.key)) return yritaFakta(ctx, s, def, tavoite, p);
  if (def.mode === "category") return yritaSeura(ctx, s, def, tavoite, jakso, p);

  const ehdokkaat = painotettuJarjestys(p, rng);
  for (let i = 0; i < Math.min(24, ehdokkaat.length); i++) {
    const a = ehdokkaat[i];
    const va = arvo(a, s)!;
    const vastapuolet = painotettuJarjestys(p.filter((e) => pariSopii(ctx.teema, s.key, a, e)), rng);
    for (const b of vastapuolet) {
      if (b.id === a.id || b.ihminen === a.ihminen) continue;
      if (samaAihe(a, b) || ctx.teema.parikielto?.(a, b)) continue;
      if (SAMA_ALA_ATTR.has(s.key) && a.ala && b.ala && a.ala !== b.ala) continue;
      if (vesiSekapari(a, b) && (jakso.sekaparit >= MAX_SEKAPARIT || ctx.rng() >= SEKAPARI_TODENNAKOISYYS)) continue;
      const vb = arvo(b, s)!;
      if (va === vb) continue; // ei tasapelejä
      if (nollapari(s.key, va, vb) || !aikarajaPitaa(ctx.teema, s.key, va, vb)) continue;
      if (!mittaritSopivat(a.m[s.key], b.m[s.key])) continue;
      let vaikeus: Vaikeus;
      if (def.mode === "flag") {
        vaikeus = "keski";
      } else {
        const g = ero(def, va, vb);
        if (!eroKelpaa(s.key, def, g)) continue;
        vaikeus = vaikeusErosta(s.key, def, g);
        if (vaikeus === "helppo" && pieniEro(def, va, vb)) vaikeus = "keski";
      }
      if (tavoite && vaikeus !== tavoite) continue;
      const pk = pariAvain(s.avain, a, b);
      if (ctx.kaytetyt.has(pk) || ctx.blocks.has(pariAvain(s.key, a, b))) continue;
      return rakenna(ctx, s, def, a, b, vaikeus, pk, "", jakso);
    }
  }
  return null;
}

/** played_for_club: oikealla played_for-suhde seuraan x, väärällä muita seuroja mutta ei x:ää. */
function yritaSeura(ctx: Konteksti, s: Spec, def: KDef, tavoite: Vaikeus | null, jakso: Jakso, p: KEnt[]): KumpiKysymys | null {
  if (tavoite === "helppo") return null; // seurakysymys on aina keskivaikea
  const seurat = Object.keys(ctx.data.inessiivit);
  for (let yritys = 0; yritys < 20; yritys++) {
    const x = seurat[Math.floor(ctx.rng() * seurat.length)];
    const kylla = painotettuJarjestys(p.filter((e) => e.seurat.includes(x)), ctx.rng);
    const ei = painotettuJarjestys(p.filter((e) => !e.seurat.includes(x)), ctx.rng);
    if (!kylla.length || !ei.length) continue;
    const vaikeus: Vaikeus = "keski";
    if (tavoite && tavoite !== vaikeus) return null;
    for (const w of kylla.slice(0, 6)) {
      for (const l of ei.slice(0, 20)) {
        if (w.ihminen === l.ihminen) continue;
        const pk = `${pariAvain(s.avain, w, l)}|${x}`;
        if (ctx.kaytetyt.has(pk) || ctx.blocks.has(pariAvain(s.key, w, l))) continue;
        const [a, b] = ctx.rng() < 0.5 ? [w, l] : [l, w];
        return rakenna(ctx, s, def, a, b, vaikeus, pk, x, jakso);
      }
    }
  }
  return null;
}

/** Faktakysymys (Heikki 2.1.2027): oikealla on tieto x, väärällä jokin muu tunnettu tieto samalta alalta. Kohde, jonka
 *  tietoa ei ole kannassa, ei ole poolissa (kelpaa). Taso: molemmat luokkaa 1 = helppo, muuten keski. */
function yritaFakta(ctx: Konteksti, s: Spec, def: KDef, tavoite: Vaikeus | null, p: KEnt[]): KumpiKysymys | null {
  if (tavoite === "vaikea") return null;
  const arvot = painotettuJarjestys([...new Set(p.map((e) => faktanArvo(s.key, e)!))].map((x) => ({ x, paino: 1 })), ctx.rng);
  for (const { x } of arvot) {
    if (faktanLause(ctx.data, def, x) === null) continue;
    const kylla = painotettuJarjestys(p.filter((e) => faktanArvo(s.key, e) === x), ctx.rng);
    const ei = painotettuJarjestys(p.filter((e) => faktanArvo(s.key, e) !== x), ctx.rng);
    for (const w of kylla.slice(0, 6)) {
      for (const l of ei) {
        if (w.ihminen === l.ihminen || !samaaAlaa(w, l) || !pariSopii(ctx.teema, s.key, w, l)) continue;
        const vaikeus: Vaikeus = tunnettuusluokka(w) === 1 && tunnettuusluokka(l) === 1 ? "helppo" : "keski";
        if (tavoite && vaikeus !== tavoite) continue;
        if (faktaVuotaa(ctx.data, def, x, w, l)) continue;
        const pk = `${pariAvain(s.avain, w, l)}|${x}`;
        if (ctx.kaytetyt.has(pk) || ctx.blocks.has(pariAvain(s.key, w, l))) continue;
        const [a, b] = ctx.rng() < 0.5 ? [w, l] : [l, w];
        return rakenna(ctx, s, def, a, b, vaikeus, pk, x);
      }
    }
  }
  return null;
}

function rakenna(ctx: Konteksti, s: Spec, def: KDef, a: KEnt, b: KEnt, vaikeus: Vaikeus, pk: string, x: string, jakso?: Jakso): KumpiKysymys {
  const ines = onFakta(s.key) ? "" : x ? ctx.data.inessiivit[x] ?? x : s.seura ? ctx.data.inessiivit[s.seura] ?? s.seura : "";

  let aVoittaa: boolean;
  let aArvo: string;
  let bArvo: string;
  if (onFakta(s.key)) {
    aVoittaa = faktanArvo(s.key, a) === x;
    [aArvo, bArvo] = faktanRivit(ctx.data, def, a, b);
  } else if (def.mode === "category") {
    aVoittaa = a.seurat.includes(x);
    aArvo = aVoittaa ? `Pelasi ${ines}` : `Ei ole pelannut ${ines}`;
    bArvo = aVoittaa ? `Ei ole pelannut ${ines}` : `Pelasi ${ines}`;
  } else if (def.mode === "flag") {
    aVoittaa = arvo(a, s) === 1;
    aArvo = flagArvo(a, s.key, aVoittaa);
    bArvo = flagArvo(b, s.key, !aVoittaa);
  } else {
    const va = arvo(a, s)!;
    const vb = arvo(b, s)!;
    aVoittaa = def.winner === "low" ? va < vb : va > vb;
    aArvo = nayttoarvo(a, s);
    bArvo = nayttoarvo(b, s);
  }

  // Vastakkainen suunta puolessa kysymyksistä (Heikki 20.11.2026): "Kumpi on pienempi?" → oikea on pienempi.
  // Pelissä enintään viisi käänteistä (kaannetaanko). Faktalause pysyy luonnollisessa suunnassa
  // (w = määrittelyn voittaja), koska pohjat on kirjoitettu niin.
  const voiKaantaa = def.mode === "numeric" && !!def.kaanteinen;
  const kaanteinen = voiKaantaa && !!jakso && kaannetaanko(ctx, jakso);
  const oikeaA = kaanteinen ? !aVoittaa : aVoittaa;

  // Kysymyslause: paikkamerkit ensin, sitten seurakohtaisille seuran inessiivi ("… Tapparassa?").
  let lause = onFakta(s.key) ? faktanLause(ctx.data, def, x)! : (kaanteinen ? def.kaanteinen! : def.kysymys).replaceAll("{x_inessive}", ines).replaceAll("{x}", x);
  if (s.seura) {
    // Seura kertoo jo sarjan: "[Liiga-otteluita]" → "[otteluita] Tapparassa" (lyhyempi, mahtuu korttisääntöön).
    lause = lause.replace(/\[Liiga-/, "[");
    lause = / Liigassa(?=[?\s\]])/.test(lause) ? lause.replace(/ Liigassa(?=[?\s\]])/, ` ${ines}`) : lause.replace(/\?$/, ` ${ines}?`);
  }
  const osat = jaaKysymys(lause);

  // Kuvasääntö: kuvat vain teemoissa, joissa jokaisessa kysymyksessä on kuva (Teema.kuvat), ja silloinkin vain jos
  // molemmilla on kuva.
  const kuvat = !!ctx.teema.kuvat && !!a.kuva && !!b.kuva;
  // Teeman korttinimi (Harry Potter: ilman yhteistä "Harry Potter ja" -alkua) korteissa, listalauseessa ja faktassa.
  const nimeksi = ctx.teema.korttinimi ?? ((n: string) => n);
  const [la, lb] = lyhytNimet(a, b).map(nimeksi);
  const vaihtoehto = (e: KEnt, lyhyt: string, arvoTxt: string): Vaihtoehto => ({
    id: e.id, nimi: nimeksi(e.nimi), lyhyt, kuva: kuvat ? e.kuva : null, arvo: arvoTxt,
  });

  const raaka: [number, number] | null = def.mode === "numeric" ? [arvo(a, s)!, arvo(b, s)!] : null;
  const w = { ...(aVoittaa ? a : b), nimi: nimeksi((aVoittaa ? a : b).nimi) };
  const l = { ...(aVoittaa ? b : a), nimi: nimeksi((aVoittaa ? b : a).nimi) };
  return {
    pari: pk,
    attr: s.key,
    teema: ctx.teema.slug,
    osat,
    lause: kokoLause(osat),
    listalause: listalause(kokoLause(osat), la, lb),
    vaihtoehdot: [vaihtoehto(a, la, aArvo), vaihtoehto(b, lb, bArvo)],
    oikea: oikeaA ? 0 : 1,
    kaanteinen,
    vaikeus,
    arvoTyyppi: def.mode === "numeric" ? "luku" : "lause",
    // Faktakysymyksessä lause kertoo molempien tiedon, joten yhden tiedon pohja ("… {b} muualla") ei kelpaa.
    fakta: fakta(onFakta(s.key) && !def.factTemplate?.includes("{barvo}") ? { ...def, factTemplate: null } : def, s, w, l, aVoittaa ? aArvo : bArvo, aVoittaa ? bArvo : aArvo, ines || x),
    mittari: mittari(s.key, ctx.teema.slug, [aArvo, bArvo], raaka, () => pooli(ctx, s, def).map((e) => arvo(e, s)!)),
  };
}

function kirjaa(ctx: Konteksti, jakso: Jakso, q: KumpiKysymys, a: KEnt, b: KEnt) {
  ctx.kaytetyt.add(q.pari);
  jakso.edellinen = q.attr;
  jakso.attrMaara.set(q.attr, (jakso.attrMaara.get(q.attr) ?? 0) + 1);
  for (const e of [a, b]) jakso.henkiloMaara.set(e.ihminen, (jakso.henkiloMaara.get(e.ihminen) ?? 0) + 1);
  for (const e of [a, b]) nimenOsat(e.nimi).forEach((n) => jakso.nimet.add(n));
  jakso.perheMaara.set(perheOf(q.attr), (jakso.perheMaara.get(perheOf(q.attr)) ?? 0) + 1);
  if (vesiSekapari(a, b)) jakso.sekaparit++;
  if (q.kaanteinen) jakso.kaanto.maara++;
  jakso.n++;
  const luokka = KIEKKO_LUOKKA[q.attr];
  if (luokka) jakso.luokkaMaara.set(luokka, (jakso.luokkaMaara.get(luokka) ?? 0) + 1);
}

/* ─── Peli: 15 paria kolmessa erässä (Heikki 29.12.2026) ───────────── */

/** Erät tasoittain: Helppo, Tiukka ja Hiuksenhieno, viisi paria kussakin. */
export const ERAN_TASOT: Vaikeus[] = ["helppo", "keski", "vaikea"];
export const ERAN_PAREJA = 5;
export const PELIN_PAREJA = ERAN_TASOT.length * ERAN_PAREJA;

/** Visakysymyksiä ja käsin tehtyjä kysymyksiä erässä enintään kaksi, kun aiheessa niitä on vähintään 40, muuten yksi. */
const VISOJA_KAHTEEN = 40;
/** Pelissä vähintään näin monta muuta kuin lukukysymystä (fakta, kyllä/ei, seura, visa), jos aineisto riittää. */
export const LUVUTTOMIA_VAHINTAAN = 7;
/** Yleisvisassa saman aiheen kysymyksiä enintään näin monta. */
export const YLEISVISAN_AIHE_MAKSIMI = 2;
/** Peli arvotaan uudelleen enintään näin monta kertaa, jos rakenne jää vajaaksi; paras jää voimaan. */
const YRITYKSIA = 4;
/** Aiheet, joilla on rakenne ja tunnettuusraja joka erässä: kaikki paitsi oman seuran peli ja Harry Potter. */
export const onRakenne = (aihe: Aihe) => !aihe.slug.startsWith("seura-") && aihe.slug !== "harry-potter";

/** Kausiteemat (Joulu): kysymykset vain omassa aiheessa, ei Yleisvisassa. */
const KAUSITEEMAT = new Set(PERUSTEEMAT.filter((t) => t.kausi).map((t) => t.slug));

/** Aiheen visakysymykset. Yleisvisa: kaikki paitsi pelkästään seura- tai kausikohtaiset. */
export function aiheenVisat(data: KumpiData, aihe: Aihe): KVisa[] {
  const kaikki = [...data.visat, ...(data.kasinVisat ?? [])];
  if (aihe.slug === "yleisvisa") return kaikki.filter((v) => v.teemat.some((t) => !t.startsWith("seura-") && !KAUSITEEMAT.has(t)));
  return kaikki.filter((v) => v.teemat.some((t) => aihe.visat.includes(t)));
}

/** Teema Yleisvisan osana: vain teeman tunnetuimmat kohteet (Teema.yleinen) ja arvontaryhmä Teema.yleinenRyhma. */
function yleisversio(t: Teema): Teema {
  const y = t.yleinen;
  const ryhma = t.yleinenRyhma ?? t.ryhma;
  if (!y || t.pooli.tapa !== "kind") return { ...t, ryhma };
  const r = t.pooli.rajaus;
  return { ...t, ryhma, pooli: { ...t.pooli, rajaus: (e) => y(e) && (!r || r(e)) } };
}

const visaNimet = (v: KVisa) => [v.oikea, v.vaara].flatMap(nimenOsat);

function visaKysymys(aihe: Aihe, v: KVisa, rng: Rng): KumpiKysymys {
  const oikeaEnsin = rng() < 0.5;
  const o: Vaihtoehto = { id: `${v.id}-o`, nimi: v.oikea, lyhyt: v.oikea, kuva: null, arvo: v.oikeaFakta ?? "" };
  const w: Vaihtoehto = { id: `${v.id}-v`, nimi: v.vaara, lyhyt: v.vaara, kuva: null, arvo: v.vaaraFakta ?? "" };
  const osat = jaaKysymys(v.kysymys);
  const lause = kokoLause(osat);
  return {
    pari: `visa|${v.id}`,
    attr: "visa",
    teema: aihe.slug,
    osat,
    lause,
    listalause: listalause(lause, oikeaEnsin ? v.oikea : v.vaara, oikeaEnsin ? v.vaara : v.oikea),
    vaihtoehdot: oikeaEnsin ? [o, w] : [w, o],
    oikea: oikeaEnsin ? 0 : 1,
    kaanteinen: false,
    vaikeus: v.vaikeus,
    arvoTyyppi: "lause",
    fakta: `${v.oikeaFakta ? `${v.oikea}: ${v.oikeaFakta}.` : `Oikea vastaus on ${v.oikea}.`}${v.vaaraFakta ? ` ${v.vaara}: ${v.vaaraFakta}.` : ""}`,
    mittari: { sarja: aihe.nimi, ikoni: AIHEKUVIOT[aihe.kuvio].ikoni, laji: null, arvot: oikeaEnsin ? [o.arvo, w.arvo] : [w.arvo, o.arvo], v: null, rajat: null, ero: null },
  };
}

/** Yleisvisan kysymyksen aihe: pari teemastaan, visakysymys teematunnisteestaan. */
const visanAihe = (v: KVisa) => v.teemat.filter((t) => !t.startsWith("seura-")).map((t) => aiheTeemalle(t)?.slug).find((a) => a && a !== "yleisvisa") ?? null;

/** Pelin rakenteen puutteet: 0 = kaikki säännöt täyttyvät. Käytetään arvonnan parhaan yrityksen valintaan ja laatuportissa. */
export function pelinPuutteet(aihe: Aihe, peli: KumpiKysymys[]) {
  const laske = (avain: (q: KumpiKysymys) => string | null) => {
    const m = new Map<string, number>();
    for (const q of peli) { const k = avain(q); if (k) m.set(k, (m.get(k) ?? 0) + 1); }
    return m;
  };
  const yli = (m: Map<string, number>, raja: number) => [...m.values()].reduce((x, n) => x + Math.max(0, n - raja), 0);
  const katot = laske((q) => kattoryhma(q.attr));
  const osat = laske((q) => osaAihe(aihe.slug, q.attr));
  const luvuttomia = peli.filter((q) => q.arvoTyyppi !== "luku").length;
  return {
    vajaa: PELIN_PAREJA - peli.length,
    osia: osat.size,
    yksinaiset: [...osat].filter(([, n]) => n < OSASTA_VAHINTAAN).map(([o]) => o),
    luvuttomia,
    tyyppiYli: yli(laske((q) => (q.attr === "visa" ? null : q.attr)), TYYPPI_MAKSIMI),
    vuosiYli: Math.max(0, (katot.get("vuosi") ?? 0) - KATOT.vuosi),
    kokoYli: Math.max(0, (katot.get("koko") ?? 0) - KATOT.koko),
    asukasYli: aihe.slug === "kaupungit" ? Math.max(0, peli.filter((q) => onAsukasluku(q.attr)).length - ASUKASLUKUJA_ENINTAAN) : 0,
  };
}
/** Montako muuta kuin lukukysymystä aiheen aineistosta voi saada: pelkillä visakysymyksillä ja käsin tehdyillä erän
 *  enimmäismäärä kolmesti, samaa lajia (avain) kerran. */
function luvuttomiaTavoite(data: KumpiData, aihe: Aihe): number {
  if (aihe.osat.some((t) => t.attrs.some((a) => data.defs[a] && data.defs[a].mode !== "numeric"))) return LUVUTTOMIA_VAHINTAAN;
  const visat = aiheenVisat(data, aihe), erassa = visat.length >= VISOJA_KAHTEEN ? 2 : 1;
  return Math.min(LUVUTTOMIA_VAHINTAAN, ERAN_TASOT.reduce((x, t) => x + Math.min(erassa, new Set(visat.filter((v) => v.vaikeus === t).map((v) => v.avain ?? v.id)).size), 0));
}
function rangaistus(aihe: Aihe, peli: KumpiKysymys[], tavoite: number): number {
  const p = pelinPuutteet(aihe, peli);
  return 1000 * p.vajaa + 20 * p.yksinaiset.length + 10 * Math.max(0, tavoite - p.luvuttomia) + 15 * p.asukasYli + 3 * (p.tyyppiYli + p.vuosiYli + p.kokoYli);
}

/**
 * Yksi peli: viisi helppoa, viisi keskitason ja viisi vaikeaa paria tässä järjestyksessä. Taso ja parisääntö pitävät aina:
 * jos paria ei synny, peli on vajaa (scripts/kumpi15-laatu.ts kertoo sen). Muut rajat joustavat vain, kun aineisto ei
 * riitä: tyyppi- ja vuosikatot, osa-aiheiden määrä, muiden kuin lukukysymysten määrä ja viimeisenä tunnettuus.
 * Sama siemen → sama peli (Päivän Kumpi?, haastelinkki ?sarja=).
 * `alkuVisa` = peli alkaa tästä visakysymyksestä (Juhlat-sivun kortin kysymys).
 */
export function teePeli(data: KumpiData, aihe: Aihe, siemen: string, alkuVisa?: KVisa): KumpiKysymys[] {
  let paras: KumpiKysymys[] = [], pienin = Infinity;
  const tavoite = luvuttomiaTavoite(data, aihe);
  for (let i = 0; i < (onRakenne(aihe) ? YRITYKSIA : 1) && pienin > 0; i++) {
    const peli = arvoYritys(data, aihe, i ? `${siemen}-y${i}` : siemen, alkuVisa);
    const r = rangaistus(aihe, peli, tavoite);
    if (r < pienin) { paras = peli; pienin = r; }
  }
  return paras;
}

function arvoYritys(data: KumpiData, aihe: Aihe, siemen: string, alkuVisa?: KVisa): KumpiKysymys[] {
  const rng = siemenRng(`${siemen}-peli`);
  const kaytetyt = new Set<string>();
  const yleis = aihe.slug === "yleisvisa";
  const rakenne = onRakenne(aihe);
  const osat = aihe.osat.map((t0) => {
    const ctx = { ...uusiKonteksti(data, yleis ? yleisversio(t0) : t0, `${siemen}-${t0.slug}`), kaytetyt };
    return { ctx, specit: teemanSpecit(ctx), paino: t0.paino ?? 1, aihe: aiheTeemalle(t0.slug)?.slug ?? t0.slug, ent: new Map(ctx.pohja.map((e) => [e.id, e])) };
  });
  const tyypit = osat.flatMap((o) => o.specit.map((s) => ({ o, s })));
  const visat = aiheenVisat(data, aihe);
  const visojaErassa = visat.length >= VISOJA_KAHTEEN ? 2 : 1;
  const visaKaytetyt = new Set<string>(), avaimet = new Set<string>();
  const jakso = uusiJakso(3 + Math.floor(rng() * 3));
  const teemaMaara = new Map<string, number>();
  const osaMaara = new Map<string, number>();
  /** Yleisvisa: kysymyksiä aiheittain. */
  const aiheMaara = new Map<string, number>();
  const kattoMaara = new Map<Kattoryhma, number>();
  const out: KumpiKysymys[] = [];
  let luvuttomiaPelissa = 0;
  const maara = <K>(m: Map<K, number>, k: K) => m.get(k) ?? 0;
  const lisaa = <K>(m: Map<K, number>, k: K) => m.set(k, maara(m, k) + 1);
  const luvuton = (k: string) => data.defs[k].mode !== "numeric";
  const kattoTaynna = (key: string) => {
    const r = kattoryhma(key);
    return maara(jakso.attrMaara, key) >= TYYPPI_MAKSIMI || (!!r && maara(kattoMaara, r) >= KATOT[r])
      || (aihe.slug === "kaupungit" && onAsukasluku(key) && maara(jakso.attrMaara, "population") + maara(jakso.attrMaara, "region_pop") >= ASUKASLUKUJA_ENINTAAN);
  };
  const aiheTaynna = (a: string | null) => yleis && !!a && maara(aiheMaara, a) >= YLEISVISAN_AIHE_MAKSIMI;

  const tutut = (luokka: number) => new Set(osat.flatMap((o) => o.ctx.pohja.filter((e) => tunnettuusluokka(e) <= luokka).map((e) => e.ihminen))).size >= TUTTUJA_VAHINTAAN;
  const luokat = (alin: number) => [1, 2, 3].filter((l) => l >= alin && (l === 3 || tutut(l)));

  for (const taso of ERAN_TASOT) {
    const era: KumpiKysymys[] = [];
    const visojaTasolla = visat.filter((v) => v.vaikeus === taso).length;
    const kirjaaVisa = (v: KVisa) => {
      visaKaytetyt.add(v.id);
      if (v.avain) avaimet.add(v.avain);
      visaNimet(v).forEach((n) => { jakso.nimet.add(n); jakso.visaNimet.add(n); });
      const a = visanAihe(v);
      if (a) lisaa(aiheMaara, a);
      jakso.edellinen = "visa";
      era.push(visaKysymys(aihe, v, rng));
    };
    const lisaaVisa = (): boolean => {
      if (!visojaTasolla || era.filter((q) => q.attr === "visa").length >= visojaErassa) return false;
      const sopivat = visat.filter((v) => v.vaikeus === taso && !visaKaytetyt.has(v.id) && !(v.avain && avaimet.has(v.avain)) && !aiheTaynna(visanAihe(v)) && !visaNimet(v).some((n) => jakso.nimet.has(n)));
      if (!sopivat.length) return false;
      kirjaaVisa(sopivat[Math.floor(rng() * sopivat.length)]);
      return true;
    };
    /** `laji`: true = vain muita kuin lukukysymyksiä, false = vain lukuja, null = kumpi vain. `jousto` = Yleisvisan aiheraja pois. */
    const lisaaPari = (laji: boolean | null, jousto = false): boolean => {
      const jaljella = PELIN_PAREJA - out.length - era.length;
      const jarjestys = tyypit
        .filter(({ o, s }) => (laji === null || luvuton(s.key) === laji) && (jousto || !aiheTaynna(o.aihe)))
        .map(({ o, s }) => {
          const luokka = KIEKKO_LUOKKA[s.key];
          const osa = osaAihe(aihe.slug, s.key), osasta = osa ? maara(osaMaara, osa) : OSASTA_VAHINTAAN;
          // Osa-aihe, josta on yksi kysymys, saa toisen ennen pelin loppua; uutta ei avata enää viimeisessä erässä.
          // Faktakysymyksiä ei ole vaikeina, joten niiden osa-aihe täydentyy jo toisessa erässä.
          const viimeinen = jaljella <= (luvuton(s.key) ? 10 : 5);
          const osahinta = osasta === 1 ? (viimeinen ? -90 : -12) : osasta === 0 && jaljella <= (luvuton(s.key) ? 7 : 5) ? 50 : 0;
          return {
            o, s,
            hinta: (s.key === jakso.edellinen ? 100 : 0) + osahinta
              + 10 * maara(jakso.attrMaara, s.key) + 4 * maara(jakso.perheMaara, perheOf(s.key))
              + (osa ? 2 * osasta : 0) + (luokka ? 2 * maara(jakso.luokkaMaara, luokka) : 0)
              + (yleis ? 8 * maara(aiheMaara, o.aihe) : 0) + (1.5 * maara(teemaMaara, o.ctx.teema.slug)) / o.paino + 4 * rng(),
          };
        })
        .sort((a, b) => a.hinta - b.hinta);
      // Ensin kaikki rajat voimassa; katto joustaa ennen kuin sama kohde toistuu kolmesti, tunnettuus viimeisenä.
      const kierrokset = luokat(!rakenne && taso !== "helppo" ? 3 : taso === "helppo" ? 1 : 2).flatMap((luokka) =>
        ([[1, true], [2, true], [1, false], [2, false], [3, false]] as const).map(([kohteita, katot]) => ({ luokka, kohteita, katot })));
      for (const { luokka, kohteita, katot } of kierrokset) {
        // Muu kuin lukukysymys on toive: sen takia ei rikota kattoja eikä tunnettuutta, vaan kysytään luku.
        if (laji !== null && (!katot || luokka > (taso === "helppo" ? 1 : 2)) && rakenne) break;
        jakso.maxHenkilo = kohteita;
        jakso.maxLuokka = luokka;
        for (const { o, s } of jarjestys) {
          if (katot && kattoTaynna(s.key)) continue;
          const q = yritaPari(o.ctx, s, data.defs[s.key], taso, jakso);
          if (!q) continue;
          const ryhma = kattoryhma(s.key), osa = osaAihe(aihe.slug, s.key);
          if (ryhma) lisaa(kattoMaara, ryhma);
          if (osa) lisaa(osaMaara, osa);
          kirjaa(o.ctx, jakso, q, o.ent.get(q.vaihtoehdot[0].id)!, o.ent.get(q.vaihtoehdot[1].id)!);
          lisaa(teemaMaara, o.ctx.teema.slug);
          lisaa(aiheMaara, o.aihe);
          era.push(q);
          return true;
        }
      }
      return false;
    };
    // Muiden kuin lukukysymysten tavoite: kolme Helpossa, loput kahdessa viimeisessä erässä. Faktakysymyksiä ei ole
    // vaikeina, joten viimeiseen erään jää vain se, minkä visakysymykset kattavat.
    const puuttuu = Math.max(0, LUVUTTOMIA_VAHINTAAN - luvuttomiaPelissa);
    const vaikeitaVisoja = Math.min(visojaErassa, visat.filter((v) => v.vaikeus === "vaikea").length);
    const tavoite = taso === "helppo" ? 3 : taso === "keski" ? Math.min(ERAN_PAREJA, Math.max(1, puuttuu - Math.min(1, vaikeitaVisoja))) : Math.max(1, puuttuu);
    for (let i = 0; i < ERAN_PAREJA; i++) {
      if (alkuVisa && !out.length && !era.length) {
        kirjaaVisa(alkuVisa);
        continue;
      }
      const tarve = tavoite - era.filter((q) => q.arvoTyyppi !== "luku").length;
      const haluaa = tarve > 0 && (i % 2 === 1 || ERAN_PAREJA - i <= tarve);
      const ok = haluaa
        ? (rng() < 0.5 && lisaaVisa()) || lisaaPari(true) || lisaaVisa() || lisaaPari(null)
        : lisaaPari(false) || lisaaPari(null);
      if (!ok && !lisaaVisa()) lisaaPari(null, true);
    }
    luvuttomiaPelissa += era.filter((q) => q.arvoTyyppi !== "luku").length;
    out.push(...era);
  }
  return out;
}
