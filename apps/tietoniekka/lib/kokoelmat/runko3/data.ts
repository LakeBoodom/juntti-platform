// KOKOELMARUNKO 3 — palvelimen data. Visat ja osiot tulevat nykyisestä rungosta (haeRunkoData), pelikorttien esimerkit
// samoista päivän haasteista kuin visasivulla. Päivittäin vaihtuva sisältö on Next.js:n välimuistissa päivän avaimella,
// joten sivu ei hae mitään selaimessa kortti kerrallaan. Epäonnistunutta hakua ei tallenneta (heitetään virhe).
import { kerranPaivassa as paivassa } from "@/lib/paivavalimuisti";
import { helsinginPaiva } from "@/lib/aika";
import { aikamatkaNakyvissa, vuosikymmenPolku, vuosiPolku, VUOSIKYMMENET, type Vuosikymmen } from "@/lib/aikamatka";
import { haeVuodet, vuosikymmenenKysymykset } from "@/lib/aikamatkaKortit";
import { vapaaTehtava } from "@/lib/alypelit/paiva";
import { ALYPELIT_SIVU, alypelitNakyvissa } from "@/lib/alypelit/pelit";
import { kaudella } from "@/lib/kausi";
import { haeVisa } from "@/lib/luonto2/data";
import type { Kysymys } from "@/lib/luonto2/tyypit";
import { haastePromo, karttapeliPromo, kuvavisaPromo, megavisaPromo, mikaMaaPromo, omaPromo, omaSeuraPromo, riviPromo, tuplaPromo, visapakettiPromo, yhdistaPromo } from "@/lib/promo/data";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { getSiteId } from "@/lib/queries";
import { getSupabase, getSupabaseListat } from "@/lib/supabase";
import { TUPLA_SIVU, teema as tuplaTeema } from "@/lib/tuplaTaiKuitti";
import { haePaivanVisaHeti, jarjestaHaaste, kumpiHaaste, visakortit } from "@/lib/visa2/data";
import type { PelimuotoKortti } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import { haeTahdet } from "@/lib/tahdet/data";
import { haeRunkoData, type RunkoData, type RunkoOsio } from "../data";
import type { RunkoVisa } from "../tyypit";
import { promojenPaikat } from "./rivit";
import { paivanKaistat, paivanKierto, tunnusosanPelit, type Kaista, type Promo } from "./promot";
import { MEGA_GRID, megaMaarat } from "@/lib/megavisat";
import { kelikameraNosto, type KkNosto } from "@/lib/kelikamera/data";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import type { SaaKorttiData } from "@/components/tn20/etusivu5/SaaniekkaKortti";
import type { AsetusTaiPaivasta, Juhlapaiva, Runko3Asetus, Sijoitus, Suositus, SynttariRyhma } from "./tyypit";

/** Visa ilman kysymyksiä: sisäänheiton jatkot (kysymykset haetaan vasta, kun edellinen on pelattu). */
export type JatkoVisa = { id: string; slug: string; nimi: string };
export type SisaanheittoVisa = JatkoVisa & {
  kysymykset: Kysymys[];
  /** Jaettava osoite, kun pelillä ei ole visasivua. */
  polku?: string;
  /** Tähtipelin avain (lib/tahdet/kirjaus): peli ei ole visataulussa, joten se kirjataan pelimuotona. */
  tahtipeli?: string;
  /** Äänivisan kohde: peli kirjataan pelimuotona aanivisa. */
  aanivisa?: string;
};
export type Osio3 = { slug: string; otsikko: string; visat: RunkoVisa[]; henkilot?: true; /** Ryhmäsirun nimi (tunnusosa haku). */ chip: string; /** Aikajanan siru, kun osio on aikajanalla. */ siru?: { nimi: string; vuodet: string } };
/** Seuravalitsimen ryhmä. Seurat aakkosissa; varit = väripalkin ylä- ja alaväri. */
export type Seuraryhma = { slug: string; nimi: string; seurat: { id: string; nimi: string; href: string; varit?: [string, string] }[] };
export type SijoitusVuosi = Omit<Sijoitus, "visat"> & { href?: string };
export type LaskuriData = { /** 0 = tänään. */ paivia: number; teksti: string };
export type AjankohtaistaRivi = { avain: string; merkki: string; /** Lähtölaskennan luku merkin yllä. */ luku?: number; teksti: string; href: string };
export type Suosituskortti = { avain: string; merkki: string; vari: string; nimi: string; href: string; kuva: string | null; kuvaPos?: string };
export type VuosikymmenLinkki = Pick<Vuosikymmen, "alku" | "nimi"> & { href: string };

export type Megavisa = { /** quizzes.id: pelattu-tieto. */ id: string; nimi: string; href: string; kysymyksia: number; kuva: string; kuvaPos: string };

export type Runko3Data = {
  a: Runko3Asetus;
  runko: RunkoData;
  sisaanheitto: SisaanheittoVisa | null;
  /** Kokoelman visat suosituimmasta alkaen. */
  jatkot: JatkoVisa[];
  /** Pelirivi: jokainen yksittäinen peli korttina, megavisa viimeisenä. */
  pelit: Pelipromo[];
  /** Listalinkit pelirivin alla. */
  pelilinkit: { nimi: string; href: string }[];
  laskuri: LaskuriData | null;
  /** Haastepalkki: osion visojen id:t, myös sisäänheittovisa. */
  haaste: { nimi: string; idt: string[] } | null;
  vuosikymmenet: VuosikymmenLinkki[];
  seurat: Seuraryhma[];
  sijoitukset: SijoitusVuosi[];
  /** Tunnusosan pelit promokortteina. */
  paivanPelit: Pelipromo[];
  ajankohtaista: AjankohtaistaRivi[];
  osiot: Osio3[];
  /** Promojen paikat: minkä osion jälkeen. Samat puhelimessa ja tietokoneella. */
  promopaikat: number[];
  /** Puhelimen mainospaikat 300 × 250. */
  promot: Promo[];
  /** Tietokoneen promokaistat (≥ 768 px): samat promot leveinä tai pareittain. */
  kaistat: Kaista<Pelipromo>[];
  /** Helsingin päivä. */
  iso: string;
  /** Päivittyvät promot: sama data ja sama välimuisti kuin etusivun bannereissa. null = ei dataa → vakiokuva. */
  elavat: { saaniekka: SaaKorttiData | null; kelikamera: KkNosto | null };
  suositukset: Suosituskortti[];
};

const PAIVA_MS = 86_400_000;
const paivia = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / PAIVA_MS);
const VKP = ["Su", "Ma", "Ti", "Ke", "To", "Pe", "La"];
const AJANKOHTAISTA_MAX = 4;
/** Synttärit ja juhlapäivät: tänään ja kuusi seuraavaa päivää. */
const IKKUNA = 7;

const kerranPaivassa = <T,>(avain: string[], hae: () => Promise<T | null | undefined>) => paivassa(["runko3-v5", ...avain], hae);

const osionVisat = (o: RunkoOsio): RunkoVisa[] => [...(o.b ? [o.b] : []), ...o.kortit];

function seuraryhmat({ seurat }: Runko3Asetus, osiot: RunkoOsio[]): Seuraryhma[] {
  return (seurat?.ryhmat ?? []).flatMap(({ osio, nimi }) => {
    const o = osiot.find((x) => x.slug === osio);
    if (!o) return [];
    const lista = osionVisat(o).map((v) => ({ id: v.id, nimi: v.nimi, href: v.href, ...seurat!.tiedot(v.slug) }));
    return [{ slug: osio, nimi, seurat: lista.sort((x, y) => x.nimi.localeCompare(y.nimi, "fi")) }];
  });
}

/** Lajin henkilöt samoina kortteina ja samassa järjestyksessä kuin Tähdet ja legendat -sivulla. */
async function henkiloOsio({ henkilot }: Runko3Asetus): Promise<Osio3[]> {
  const d = henkilot && (await haeTahdet());
  if (!d) return [];
  const visat = d.kohteet.filter((k) => k.laji && henkilot.lajit.includes(k.laji)).map((k) => k.visa).sort((x, y) => y.playCount - x.playCount);
  return visat.length ? [{ slug: "henkilot", otsikko: henkilot.otsikko, chip: henkilot.otsikko, visat, henkilot: true }] : [];
}

async function haeVuosikymmenet(vali: Runko3Asetus["vuosikymmenet"]): Promise<VuosikymmenLinkki[]> {
  if (!vali || !aikamatkaNakyvissa()) return [];
  const mukana = VUOSIKYMMENET.filter((d) => d.alku >= vali.alku && d.alku <= vali.loppu);
  const pelit = await Promise.all(mukana.map((d) => vuosikymmenenKysymykset(d.alku).catch(() => null)));
  return mukana.filter((_, i) => pelit[i]).map((d) => ({ alku: d.alku, nimi: d.nimi, href: vuosikymmenPolku(d.alku) }));
}

/** Päivän aihe listasta: vaihtuu vuorokausittain, sama kaikille. */
const paivanAihe = <T,>(aiheet: T[], iso: string): T | undefined => aiheet[paivia(iso) % aiheet.length];

/** Pelirivin kortit asetuksesta. Peli, josta ei saada dataa, jää pois. */
async function haePelit({ kokoelma: { slug }, pelit: p, megavisa }: Runko3Asetus, iso: string): Promise<Pelipromo[]> {
  const kumpiAihe = paivanAihe(p.kumpi ?? [], iso);
  const tupla = p.tupla ? tuplaTeema(p.tupla) : null;
  const { alypeli } = p;
  const haaste = (avain: string[], hae: () => Promise<PelimuotoKortti | null>) => kerranPaivassa(["promo", ...avain, iso], async () => { const k = await hae(); return k && haastePromo(k); });
  /* Yhdistä tulee Järjestä-kortin paikalle, muuten rivin loppuun (Heikki 29.12.2026). Järjestä pysyy, kunnes kokoelma on pelattavissa. */
  const yhdista = await kerranPaivassa(["promo", "yhdista", slug, iso], () => yhdistaPromo(slug, iso));
  const jarjestaHaasteissa = p.haasteet?.some((k) => k.tyyppi === "jarjesta");
  const kortit = await Promise.all([
    ...(p.omat ?? []),
    ...(p.haasteet ?? []).map((k) => (yhdista && k.tyyppi === "jarjesta" ? yhdista : haaste([k.haaste?.href ?? k.href], async () => k))),
    p.mikaMaa ? mikaMaaPromo(iso, true) : null,
    ...(p.karttapelit ?? []).map(karttapeliPromo),
    ...(p.kuvavisat ?? []).slice(0, 1).map(kuvavisaPromo),
    kumpiAihe ? haaste(["kumpi15-v3", kumpiAihe], () => kumpiHaaste(kumpiAihe, iso)) : null,
    ...(yhdista && p.jarjesta?.length && !jarjestaHaasteissa ? [yhdista] : []),
    ...(yhdista ? [] : p.jarjesta ?? []).map((pakka) => haaste(["jarjesta", pakka], () => jarjestaHaaste(pakka, "", iso))),
    tupla && tuplaPromo(tupla.nimi, `${TUPLA_SIVU}/${tupla.slug}?aloita=1`),
    alypeli && alypelitNakyvissa()
      ? kerranPaivassa(["alypeli", slug, alypeli.peli, alypeli.aihe ?? "", iso], () => vapaaTehtava(alypeli.peli, { aihe: alypeli.aihe, siemen: `${iso}:runko3:${slug}`, iso })).then((t) => t && riviPromo(t, slug))
      : null,
    p.omaSeura ? omaSeuraPromo(iso) : null,
    ...(p.kuvavisat ?? []).slice(1).map(kuvavisaPromo),
    p.visapaketti ? visapakettiPromo(p.visapaketti.nimi, p.visapaketti.href) : null,
    haeMegavisa(megavisa, iso).then((m) => m && megavisaPromo(m)),
    jarjestaHaasteissa || p.jarjesta?.length ? null : yhdista,
  ]);
  return kortit.flatMap((k) => k || []);
}

/** "Kaikki Kumpi?-pelit", kun kortin aihe vaihtuu useasta, ja "Kaikki älypelit" älypelin parina. */
const haePelilinkit = ({ pelit: p }: Runko3Asetus) => [
  ...((p.kumpi?.length ?? 0) > 1 ? [{ nimi: "Kaikki Kumpi?-pelit", href: "/kumpi" }] : []),
  ...(p.linkit ?? []),
  ...(p.alypeli && alypelitNakyvissa() ? [{ nimi: "Kaikki älypelit", href: ALYPELIT_SIVU }] : []),
];

type Synttari = { nimi: string; /** Henkilön oma visa. */ href: string; pvm: string; ika: number; etaisyys: number };

/** Elossa olevat henkilöt, joiden syntymäpäivä on ikkunassa ja joilla on julkaistu visa (sama tieto kuin henkilösivulla). */
async function haeSynttarit(ryhmat: SynttariRyhma[], iso: string, taso?: (slug: string) => number | null): Promise<Synttari[] | null> {
  const sb = getSupabase();
  const siteId = await getSiteId();
  if (!sb || !siteId) return null;
  const { data, error } = await sb
    .from("celebrities")
    .select("slug, name, birth_date, trivia_quiz_id, ryhma, laji" as never)
    .eq("site_id", siteId)
    .in("ryhma" as never, ryhmat.map((r) => r.ryhma))
    .is("death_date" as never, null)
    .not("trivia_quiz_id" as never, "is", null)
    .not("birth_date", "is", null);
  if (error) return null;
  const tanaan = paivia(iso);
  const ehdokkaat = ((data ?? []) as unknown as Array<{ slug: string | null; name: string; birth_date: string; trivia_quiz_id: string; ryhma: string; laji: string | null }>).flatMap((c) => {
    if (!ryhmat.some((r) => r.ryhma === c.ryhma && (!r.laji || r.laji === c.laji))) return [];
    const arvo = taso ? taso(c.slug ?? "") : 0;
    if (arvo === null) return [];
    const [v, ...kkpv] = c.birth_date.slice(0, 10).split("-");
    const vuosi = Number(iso.slice(0, 4));
    for (const y of [vuosi, vuosi + 1]) {
      const pvm = `${y}-${kkpv.join("-")}`;
      const etaisyys = paivia(pvm) - tanaan;
      if (etaisyys >= 0 && etaisyys < IKKUNA) return [{ visa: c.trivia_quiz_id, arvo, s: { nimi: c.name, pvm, ika: y - Number(v), etaisyys } }];
    }
    return [];
  });
  if (!ehdokkaat.length) return [];
  /* quiz_cards näyttää vain julkaistut visat. */
  const { data: auki, error: e2 } = await sb.from("quiz_cards" as never).select("id, slug").in("id" as never, ehdokkaat.map((e) => e.visa));
  if (e2) return null;
  const slugit = new Map(((auki ?? []) as unknown as Array<{ id: string; slug: string | null }>).map((q) => [q.id, q.slug]));
  const jarjestys = (x: Synttari, y: Synttari) => x.etaisyys - y.etaisyys || x.nimi.localeCompare(y.nimi, "fi");
  return ehdokkaat
    .flatMap((e) => { const slug = slugit.get(e.visa); return slug ? [{ arvo: e.arvo, s: { ...e.s, href: `/visa/${slug}?aloita=1` } }] : []; })
    .sort((x, y) => x.arvo - y.arvo || jarjestys(x.s, y.s))
    .slice(0, AJANKOHTAISTA_MAX)
    .map((e) => e.s)
    .sort(jarjestys);
}

/** "Tänään" tai "Ma 28.12.". */
const paivamerkki = (pvm: string, etaisyys: number) => {
  const [, kk, pv] = pvm.split("-").map(Number);
  return etaisyys === 0 ? "Tänään" : `${VKP[new Date(`${pvm}T00:00:00Z`).getUTCDay()]} ${pv}.${kk}.`;
};

/** Ikkunaan osuvat vuosittaiset päivät, lähin ensin. */
export function lahiJuhlapaivat(paivat: Juhlapaiva[], iso: string): (Juhlapaiva & { merkki: string })[] {
  const vuosi = Number(iso.slice(0, 4));
  return paivat
    .flatMap((p) => [vuosi, vuosi + 1].map((v) => {
      const pvm = `${v}-${String(p.kk).padStart(2, "0")}-${String(p.pv).padStart(2, "0")}`;
      const etaisyys = paivia(pvm) - paivia(iso);
      return { ...p, etaisyys, merkki: paivamerkki(pvm, etaisyys) };
    }))
    .filter((p) => p.etaisyys >= 0 && p.etaisyys < IKKUNA)
    .sort((x, y) => x.etaisyys - y.etaisyys);
}

/** Päivän vuosi: askel on alkuluku, joten jokainen vuosi tulee vuorollaan ja peräkkäiset päivät ovat eri vuosikymmeniltä. */
export const paivanVuosi = (vuodet: number[], paiva: number): number | null => (vuodet.length ? vuodet[(paiva * 17) % vuodet.length] : null);

/** Myös visasivun Ajankohtaista nyt (lib/visa3/paiva.ts). */
export async function haeAjankohtaista(a: { kokoelma: Pick<Runko3Asetus["kokoelma"], "slug">; ajankohtaista: Runko3Asetus["ajankohtaista"] }, iso: string): Promise<AjankohtaistaRivi[]> {
  const { synttarit, synttariTaso, juhlapaivat = [], aikamatka, laskennat = [], kaudet = [], rivit: valmiit = [] } = a.ajankohtaista;
  const henkilot = synttarit?.length ? (await kerranPaivassa(["synttarit", ...(synttariTaso ? [a.kokoelma.slug] : []), ...synttarit.map((s) => `${s.ryhma}/${s.laji ?? ""}`), iso], () => haeSynttarit(synttarit, iso, synttariTaso))) ?? [] : [];
  const juhlat = (await Promise.all(lahiJuhlapaivat(juhlapaivat, iso).map(async (j): Promise<AjankohtaistaRivi[]> =>
    (await haeVisa(j.visa)) ? [{ avain: `juhla-${j.visa}`, merkki: j.merkki, teksti: j.teksti, href: `/visa/${j.visa}?aloita=1` }] : []))).flat();
  const vuosi = aikamatka && aikamatkaNakyvissa()
    ? paivanVuosi((await haeVuodet().catch(() => [])).map((v) => v.vuosi).filter((v) => v >= aikamatka.alku && v <= aikamatka.loppu), paivia(iso))
    : null;
  const muut: AjankohtaistaRivi[] = [
    ...juhlat,
    ...(vuosi ? [{ avain: "aikamatka", merkki: "Tänään", teksti: `Aikamatka vuoteen ${vuosi}`, href: `${vuosiPolku(vuosi)}?aloita=1` }] : []),
    ...laskennat.flatMap((l) => {
      const n = paivia(l.pvm) - paivia(iso);
      if (n < 0) return [];
      return [n === 0
        ? { avain: `laskenta-${l.pvm}`, merkki: "Tänään", teksti: l.tanaan, href: l.href }
        : { avain: `laskenta-${l.pvm}`, merkki: n === 1 ? "päivä" : "päivää", luku: n, teksti: l.teksti, href: l.href }];
    }),
    ...kaudet.filter((k) => kaudella(k.kausi, iso)).map((k) => ({ avain: `kausi-${k.merkki}`, merkki: k.merkki, teksti: k.teksti, href: k.href })),
    ...valmiit,
  ].slice(0, AJANKOHTAISTA_MAX);
  const rivit = henkilot.slice(0, AJANKOHTAISTA_MAX - muut.length).map((h) => (
    { avain: `synttari-${h.href}`, merkki: paivamerkki(h.pvm, h.etaisyys), teksti: `${h.nimi} täyttää ${h.ika}`, href: h.href }
  ));
  return [...rivit, ...muut];
}

function laskurinTila({ laskuri }: Runko3Asetus, iso: string): LaskuriData | null {
  const n = laskuri ? paivia(laskuri.pvm) - paivia(iso) : -1;
  return laskuri && n >= 0 ? { paivia: n, teksti: n === 0 ? laskuri.tanaan : `${n === 1 ? "päivä" : "päivää"} ${laskuri.teksti}` } : null;
}

/** Suositus tulee aina muualta: ei tämän kokoelman visaa (myös kategoriasta tunnistettu, esim. Tiede) eikä sivulla jo olevaa. */
type Oma = { kokoelma: string; /** Sivun visojen id:t. */ visat: Set<string> };

async function visaSuositus(slug: string, oma: Oma): Promise<Suosituskortti | null> {
  const v = await haeVisa(slug);
  if (!v || v.koti.key === oma.kokoelma || oma.visat.has(v.id)) return null;
  /* Vain visan oma kuva: kokoelman yleiskuva ei kerro visasta (joulun visaan tuli Halloween-kuva). */
  const [k] = await visakortit([slug]);
  if (!k?.kuva) return null;
  return { avain: v.id, merkki: v.koti.label, vari: v.koti.accent, nimi: v.nimi, href: `/visa/${v.slug}`, kuva: k.kuva, kuvaPos: k.rajaus?.kapea.pos };
}

/** Muiden kokoelmien suosituimmat visat, yksi kokoelmaa kohden (kun toimituksen listaa ei ole tai kortti puuttuu). */
async function suosituimmatMuualta(oma: Oma, maara: number, pois: Set<string>): Promise<Suosituskortti[]> {
  const sb = getSupabaseListat();
  if (!sb || maara <= 0) return [];
  const { data } = await sb.from("quiz_cards" as never).select("slug, collection, target_age").neq("collection" as never, oma.kokoelma as never).order("suosio_90pv" as never, { ascending: false }).limit(60);
  const kokoelmat = new Set<string>();
  const kortit: Suosituskortti[] = [];
  for (const r of (data ?? []) as unknown as Array<{ slug: string | null; collection: string | null; target_age: string | null }>) {
    if (kortit.length >= maara) break;
    if (!r.slug || !r.collection || kokoelmat.has(r.collection)) continue;
    const k = await visaSuositus(r.slug, oma);
    if (!k || pois.has(k.avain)) continue;
    kokoelmat.add(r.collection);
    kortit.push(k);
  }
  return kortit;
}

/** Kokoelman megavisa: nimi ja pelattavien kysymysten määrä kannasta, kuva megavisojen listasta. */
export async function haeMegavisa(slug: string | undefined, iso: string): Promise<Megavisa | null> {
  const kortti = MEGA_GRID.find((m) => m.slug === slug);
  if (!kortti) return null;
  const mega = await kerranPaivassa(["megavisa-v2", kortti.slug, iso], async () => {
    const sb = getSupabase();
    const { data } = sb ? await sb.from("quizzes").select("id, title").eq("slug", kortti.slug).eq("status", "published").maybeSingle() : { data: null };
    const kysymyksia = data && sb ? (await megaMaarat(sb, [data.id])).get(data.id) : 0;
    return data && kysymyksia ? { id: data.id as string, nimi: data.title, kysymyksia } : null;
  });
  return mega && { ...mega, nimi: mega.nimi.replace(/ -/g, "\u00a0-"), href: `/peli?mega=${kortti.slug}`, kuva: kortti.img, kuvaPos: kortti.pos };
}

/** Kumpi? tai Järjestä vaakakorttina kaistan parina, kun kokoelman omat promot eivät riitä pareihin (Maantieto). */
export async function haeKaistapari({ kaistapari }: Pick<Runko3Asetus, "kaistapari">, iso: string): Promise<Promo | null> {
  if (!kaistapari) return null;
  const teema = kaistapari.kumpi;
  const h = await kerranPaivassa(["kumpi15-v3", teema, iso], async () => (await kumpiHaaste(teema, iso))?.haaste);
  return h?.vaihtoehdot ? { avain: "kumpi", nimi: "Kumpi?", lause: h.kysymys, href: h.href, kuva: "", haaste: h } : null;
}

/** Toisen aiheen promoja sivulla enintään. */
const PROMOJA = 3;
const SUOSITUKSIA = 4;
async function haeSuositukset(a: Runko3Asetus, visat: Set<string>): Promise<Suosituskortti[]> {
  const oma: Oma = { kokoelma: a.kokoelma.slug, visat };
  const kortti = async (s: Suositus): Promise<Suosituskortti | null> => ("visa" in s ? visaSuositus(s.visa, oma) : { avain: s.href, ...s });
  const [pv, omat] = await Promise.all([haePaivanVisaHeti().catch(() => null), Promise.all((a.suositukset ?? []).map(kortti))]);
  const paivan: Suosituskortti[] = pv && !visat.has(pv.quizId) ? [{ avain: pv.quizId, merkki: "Päivän visa", vari: "#E8A320", nimi: pv.nimi, href: pv.href, kuva: pv.kuva ?? null, kuvaPos: pv.kuvaPos }] : [];
  const valitut = omat.filter((k): k is Suosituskortti => !!k && k.avain !== pv?.quizId).slice(0, SUOSITUKSIA - paivan.length);
  const lisaa = await suosituimmatMuualta(oma, SUOSITUKSIA - paivan.length - valitut.length, new Set([...paivan, ...valitut].map((k) => k.avain)));
  return [...paivan, ...valitut, ...lisaa];
}

export async function haeRunko3(asetus: AsetusTaiPaivasta, pakotetutPromot?: string[], iso: string = helsinginPaiva().iso): Promise<Runko3Data | null> {
  const a = typeof asetus === "function" ? await asetus(iso) : asetus;
  if (!a) return null;
  const [runko, kortit, henkilot] = await Promise.all([Promise.resolve(a.kohteet?.()).then((k) => haeRunkoData(a.kokoelma, k)), a.kortit?.(), henkiloOsio(a)]);
  if (!runko) return null;

  const karki = a.karki && (a.karki.kaudet?.find((k) => kaudella(k.kausi, iso))?.osio ?? a.karki.osio);
  const paikka = (slug: string) => { if (slug === karki) return -1; const i = a.osiot.findIndex((o) => o.slug === slug); return i < 0 ? a.osiot.length : i; };
  const seurat = seuraryhmat(a, runko.osiot);
  const onSeuraosio = (o: RunkoOsio) => seurat.some((r) => r.slug === o.slug);
  const osiot: Osio3[] = runko.osiot
    .filter((o) => !onSeuraosio(o))
    .sort((x, y) => paikka(x.slug) - paikka(y.slug))
    .map((o): Osio3 => ({
      slug: o.slug,
      chip: o.chip ?? o.title,
      siru: a.aikajana?.includes(o.slug) ? { nimi: o.chip ?? o.title, vuodet: o.vuodet ?? "" } : undefined,
      henkilot: a.osiot.find((x) => x.slug === o.slug)?.henkilot,
      otsikko: a.osiot.find((x) => x.slug === o.slug)?.otsikko ?? o.title,
      visat: osionVisat(o).filter((v) => v.slug !== a.sisaanheitto || kortit?.has(v.id)).sort((x, y) => Number(!!x.lapsille) - Number(!!y.lapsille)),
    }))
    .filter((o) => o.visat.length > 0)
    .concat(henkilot);

  /* Tasatilanteessa sivun järjestys (sort on vakaa). Lasten visat eivät jatku aikuisten visan perään. */
  const suosio = (visat: RunkoVisa[]) => visat.filter((v) => !v.lapsille).sort((x, y) => y.playCount - x.playCount);
  const seuravisat = runko.osiot.filter(onSeuraosio).flatMap(osionVisat);
  const visaosiot = [...osiot.filter((o) => a.henkilojatkot || !o.henkilot).map((o) => o.visat), seuravisat];
  const suosituimmat = [...new Map((a.jatkotOsioittain ? visaosiot.flatMap(suosio) : suosio(visaosiot.flat())).map((v) => [v.id, v])).values()];
  const haasteenOsio = a.haaste && runko.osiot.find((o) => o.slug === a.haaste?.osio);
  const haasteenVisat = haasteenOsio ? osionVisat(haasteenOsio).map((v) => v.id) : [];
  const jatkot: JatkoVisa[] = suosituimmat.filter((v) => v.slug && v.slug !== a.sisaanheitto && !v.soon).slice(0, a.henkilojatkot).map((v) => ({ id: v.id, slug: v.slug, nimi: v.nimi }));

  const sisaan = async (): Promise<SisaanheittoVisa | null> => {
    const valmis = typeof a.sisaanheitto === "string" ? null : await a.sisaanheitto();
    if (valmis) return valmis;
    for (const slug of [...(typeof a.sisaanheitto === "string" ? [a.sisaanheitto] : []), ...jatkot.slice(0, 5).map((v) => v.slug)]) {
      const v = await haeVisa(slug);
      if (v) return { id: v.id, slug: v.slug, nimi: v.nimi, kysymykset: v.kysymykset };
    }
    return null;
  };
  const promopaikat = promojenPaikat(osiot.length, PROMOJA, a.jarjestys?.promot);
  const paikkoja = promopaikat.length;
  const kierto = paivanKierto(a.kokoelma.slug, a, paivia(iso), pakotetutPromot, paikkoja);
  const promot = kierto.slice(0, paikkoja);
  const paivanPelit = tunnusosanPelit(a);
  const kaistapari = await haeKaistapari(a, iso);
  const kaistat = paivanKaistat(kierto, paikkoja, kaistapari);
  const mukana = (avain: Promo["avain"]) => [...paivanPelit, ...promot, ...kaistat.flatMap((k) => (k.muoto === "pari" ? k.promot : [k.promo]))].some((p) => p.avain === avain);
  const sisaanheitto = await sisaan();
  const sivunVisat = new Set([...[...osiot.flatMap((o) => o.visat), ...seuravisat].map((v) => v.id), ...(sisaanheitto ? [sisaanheitto.id] : [])]);
  const visanOsoite = new Map(osiot.flatMap((o) => o.visat).map((v) => [v.slug, v.href]));
  const [pelit, sijoitukset, vuosikymmenet, ajankohtaista, suositukset, saaniekka, kelikamera] = await Promise.all([
    haePelit(a, iso), a.sijoitukset?.hae([...visanOsoite.keys()]).catch(() => []) ?? [], haeVuosikymmenet(a.vuosikymmenet), haeAjankohtaista(a, iso), haeSuositukset(a, sivunVisat),
    mukana("saaniekka") ? saaniekkaNosto().catch(() => null) : null,
    mukana("kelikamera") ? kelikameraNosto(iso, false, true).catch(() => null) : null,
  ]);
  const elavat = { saaniekka, kelikamera };
  const promoina = async (lista: Promo[]) => (await Promise.all(lista.map((p) => omaPromo(p, elavat, iso)))).flatMap((p) => p ?? []);
  /* Leveä Sääniekka näyttää kierroksen lukeman: ilman dataa paikka annetaan seuraavalle. */
  const nakyvat = saaniekka ? kaistat : paivanKaistat(kierto.filter((p) => p.avain !== "saaniekka"), paikkoja, kaistapari);
  return {
    a, runko, sisaanheitto, seurat,
    sijoitukset: sijoitukset.map(({ visat, ...s }) => ({ ...s, href: visat.map((v) => visanOsoite.get(v)).find(Boolean) })),
    /* Yhden visan "0/1" ei ole haaste. */
    haaste: a.haaste && haasteenVisat.length > 1 ? { nimi: a.haaste.nimi, idt: haasteenVisat } : null,
    jatkot, pelit, pelilinkit: haePelilinkit(a), laskuri: laskurinTila(a, iso), vuosikymmenet, paivanPelit: await promoina(paivanPelit), ajankohtaista, suositukset,
    osiot: kortit ? osiot.map((o) => ({ ...o, visat: o.visat.map((v) => ({ ...v, ...kortit.get(v.id) })) })) : osiot,
    promopaikat, promot, elavat, iso,
    kaistat: await Promise.all(nakyvat.map(async (k): Promise<Kaista<Pelipromo>> => (k.muoto === "levea" ? k : { muoto: "pari", promot: await promoina(k.promot) }))),
  };
}
