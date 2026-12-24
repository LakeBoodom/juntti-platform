// KOKOELMARUNKO 3 — palvelimen data. Visat ja osiot tulevat nykyisestä rungosta (haeRunkoData), pelikorttien esimerkit
// samoista päivän haasteista kuin visasivulla. Päivittäin vaihtuva sisältö on Next.js:n välimuistissa päivän avaimella,
// joten sivu ei hae mitään selaimessa kortti kerrallaan. Epäonnistunutta hakua ei tallenneta (heitetään virhe).
import { unstable_cache } from "next/cache";
import { helsinginPaiva } from "@/lib/aika";
import type { RyhmaKey } from "@/lib/henkiloRyhmat";
import { kaudella } from "@/lib/kausi";
import { aikamatkaNakyvissa } from "@/lib/aikamatka";
import { haeVisa } from "@/lib/luonto2/data";
import type { Kysymys } from "@/lib/luonto2/tyypit";
import { getSiteId } from "@/lib/queries";
import { getSupabase, getSupabaseListat } from "@/lib/supabase";
import { TUPLA_SIVU, teema as tuplaTeema } from "@/lib/tuplaTaiKuitti";
import { haePaivanVisaHeti, jarjestaHaaste, kumpiHaaste, visakortit } from "@/lib/visa2/data";
import type { PelimuotoKortti } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import { haeRunkoData, type RunkoData } from "../data";
import type { RunkoVisa } from "../tyypit";
import { paivanPromot, type Promo } from "./promot";
import { kelikameraNosto, type KkNosto } from "@/lib/kelikamera/data";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import type { SaaKorttiData } from "@/components/tn20/etusivu5/SaaniekkaKortti";
import type { Pelikorttiasetus, Runko3Asetus, Suositus } from "./tyypit";
import { vuosiPolku } from "@/lib/aikamatka";
import { haeVuodet } from "@/lib/aikamatkaKortit";
import { nostoTeksti } from "@/lib/alypelit/nosto";
import { vapaaTehtava } from "@/lib/alypelit/paiva";
import { alyHref, alypelitNakyvissa } from "@/lib/alypelit/pelit";
import { haePakka } from "@/lib/jarjesta/pakat";
import { teemaNakyvissa, teemaSlugilla } from "@/lib/kumpi/teemat";

/** Visa ilman kysymyksiä: sisäänheiton jatkot (kysymykset haetaan vasta, kun edellinen on pelattu). */
export type JatkoVisa = { id: string; slug: string; nimi: string };
export type SisaanheittoVisa = JatkoVisa & { kysymykset: Kysymys[] };
export type Osio3 = { slug: string; otsikko: string; visat: RunkoVisa[] };
export type AjankohtaistaRivi = { avain: string; merkki: string; /** Lähtölaskennan luku merkin yllä. */ luku?: number; teksti: string; href: string };
export type Suosituskortti = { avain: string; merkki: string; vari: string; nimi: string; href: string; kuva: string | null; kuvaPos?: string };
type Haaste = NonNullable<PelimuotoKortti["haaste"]>;
export type Pelikortti3 =
  | { laji: "kumpi"; avain: string; haaste: Haaste }
  | { laji: "jarjesta"; avain: string; haaste: Haaste }
  | { laji: "tupla"; avain: string; aihe: string; href: string }
  | { laji: "aly"; avain: string; merkki: string; kysymys: string; href: string };
export type Pelikortit3 = Pelikortti3[];

export type Runko3Data = {
  a: Runko3Asetus;
  runko: RunkoData;
  sisaanheitto: SisaanheittoVisa | null;
  /** Kokoelman visat suosituimmasta alkaen. */
  jatkot: JatkoVisa[];
  pelit: Pelikortit3;
  ajankohtaista: AjankohtaistaRivi[];
  osiot: Osio3[];
  promot: Promo[];
  /** Päivittyvät promot: sama data ja sama välimuisti kuin etusivun bannereissa. null = ei dataa → vakiokuva. */
  elavat: { saaniekka: SaaKorttiData | null; kelikamera: KkNosto | null };
  suositukset: Suosituskortti[];
};

const PAIVA_MS = 86_400_000;
const paivia = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / PAIVA_MS);
const VKP = ["Su", "Ma", "Ti", "Ke", "To", "Pe", "La"];
const AJANKOHTAISTA_MAX = 4;
const SYNTTARI_IKKUNA = 7;
const VUOROKAUSI = 86_400;

/** Sama kysely kerran päivässä; virheestä tai tyhjästä palautuu null, eikä sitä jätetä välimuistiin. */
async function kerranPaivassa<T>(avain: string[], hae: () => Promise<T | null | undefined>): Promise<T | null> {
  try {
    return await unstable_cache(async () => {
      const t = await hae();
      if (t == null) throw new Error(`runko3: tyhjä ${avain.join(":")}`);
      return t;
    }, ["runko3-v2", ...avain], { revalidate: VUOROKAUSI })();
  } catch {
    return null;
  }
}

const PELIKORTTEJA_MAX = 6;

/** Yksi kortti asetuksesta. null = pelistä ei syntynyt esimerkkiä (teema piilossa, pakka julkaisematta, ei dataa) → ei korttia. */
async function haePelikortti(k: Pelikorttiasetus, kokoelma: string, iso: string): Promise<Pelikortti3 | null> {
  switch (k.laji) {
    case "kumpi": {
      const t = teemaSlugilla(k.teema);
      if (!t || !teemaNakyvissa(t)) return null;
      const haaste = await kerranPaivassa(["kumpi", k.teema, iso], async () => (await kumpiHaaste(k.teema, iso))?.haaste);
      return haaste?.vaihtoehdot ? { laji: "kumpi", avain: `kumpi-${k.teema}`, haaste } : null;
    }
    case "jarjesta": {
      const p = haePakka(k.pakka);
      if (!p) return null;
      const kysymys = k.kysymys ?? p.otsikko;
      const haaste = await kerranPaivassa(["jarjesta", k.pakka, kysymys, iso], async () => (await jarjestaHaaste(k.pakka, kysymys, iso))?.haaste);
      return haaste ? { laji: "jarjesta", avain: `jarjesta-${k.pakka}`, haaste } : null;
    }
    case "tupla": {
      const t = tuplaTeema(k.teema);
      return t ? { laji: "tupla", avain: `tupla-${t.slug}`, aihe: t.nimi, href: `${TUPLA_SIVU}/${t.slug}?aloita=1` } : null;
    }
    case "aly": {
      if (!alypelitNakyvissa()) return null;
      /* Sama tehtävä koko päivän: siemen = päivä + kokoelma. Kortti avaa juuri sen tehtävän (?t=). */
      const t = await vapaaTehtava(k.peli, { aihe: k.aihe, siemen: `${iso}:kokoelma:${kokoelma}`, iso }).catch(() => null);
      if (!t) return null;
      const n = nostoTeksti(t);
      if (!n.kysymys) return null;
      return { laji: "aly", avain: `aly-${k.peli}`, merkki: n.merkki || n.otsikko, kysymys: n.kysymys, href: alyHref(k.peli, { t: t.tunniste, l: `kokoelma:${kokoelma}:pelikortti`, paluu: kokoelma }) };
    }
  }
}

async function haePelikortit(a: Runko3Asetus, iso: string): Promise<Pelikortit3> {
  const kortit = await Promise.all(a.pelit.kortit.slice(0, PELIKORTTEJA_MAX).map((k) => haePelikortti(k, a.kokoelma.slug, iso).catch(() => null)));
  return kortit.filter((k): k is Pelikortti3 => !!k);
}

type Synttari = { nimi: string; /** Henkilön oma visa. */ href: string; pvm: string; ika: number; etaisyys: number };

/** Elossa olevat henkilöt, joiden syntymäpäivä on ikkunassa ja joilla on julkaistu visa (sama tieto kuin henkilösivulla). */
async function haeSynttarit(ryhmat: RyhmaKey[], iso: string): Promise<Synttari[] | null> {
  const sb = getSupabase();
  const siteId = await getSiteId();
  if (!sb || !siteId) return null;
  const { data, error } = await sb
    .from("celebrities")
    .select("name, birth_date, trivia_quiz_id" as never)
    .eq("site_id", siteId)
    .in("ryhma" as never, ryhmat)
    .is("death_date" as never, null)
    .not("trivia_quiz_id" as never, "is", null)
    .not("birth_date", "is", null);
  if (error) return null;
  const tanaan = paivia(iso);
  const ehdokkaat = ((data ?? []) as unknown as Array<{ name: string; birth_date: string; trivia_quiz_id: string }>).flatMap((c) => {
    const [v, ...kkpv] = c.birth_date.slice(0, 10).split("-");
    const vuosi = Number(iso.slice(0, 4));
    for (const y of [vuosi, vuosi + 1]) {
      const pvm = `${y}-${kkpv.join("-")}`;
      const etaisyys = paivia(pvm) - tanaan;
      if (etaisyys >= 0 && etaisyys < SYNTTARI_IKKUNA) return [{ visa: c.trivia_quiz_id, s: { nimi: c.name, pvm, ika: y - Number(v), etaisyys } }];
    }
    return [];
  });
  if (!ehdokkaat.length) return [];
  /* quiz_cards näyttää vain julkaistut visat. */
  const { data: auki, error: e2 } = await sb.from("quiz_cards" as never).select("id, slug").in("id" as never, ehdokkaat.map((e) => e.visa));
  if (e2) return null;
  const slugit = new Map(((auki ?? []) as unknown as Array<{ id: string; slug: string | null }>).map((q) => [q.id, q.slug]));
  return ehdokkaat.flatMap((e): Synttari[] => { const slug = slugit.get(e.visa); return slug ? [{ ...e.s, href: `/visa/${slug}?aloita=1` }] : []; }).sort((x, y) => x.etaisyys - y.etaisyys || x.nimi.localeCompare(y.nimi, "fi"));
}

async function haeAjankohtaista(a: Runko3Asetus, iso: string): Promise<AjankohtaistaRivi[]> {
  const { synttarit, paivat = [], laskennat = [], kaudet = [], aikamatka } = a.ajankohtaista;
  const tanaan = paivia(iso);
  const paivamerkki = (pvm: string) => { const [, kk, pv] = pvm.split("-").map(Number); return `${VKP[new Date(`${pvm}T00:00:00Z`).getUTCDay()]} ${pv}.${kk}.`; };
  /* Merkkipäivät: seuraava esiintymä (tänä tai ensi vuonna) 7 päivän ikkunassa; rivi vain, jos visa on julkaistu. */
  const merkkipaivat = (await Promise.all(paivat.map(async (p) => {
    const vuosi = Number(iso.slice(0, 4));
    for (const y of [vuosi, vuosi + 1]) {
      const pvm = `${y}-${String(p.kk).padStart(2, "0")}-${String(p.pv).padStart(2, "0")}`;
      const n = paivia(pvm) - tanaan;
      if (n < 0 || n >= SYNTTARI_IKKUNA) continue;
      const v = await haeVisa(p.visa);
      return v ? [{ n, rivi: { avain: `paiva-${pvm}`, merkki: n === 0 ? "Tänään" : paivamerkki(pvm), teksti: p.teksti, href: `/visa/${v.slug}?aloita=1` } }] : [];
    }
    return [];
  }))).flat().sort((x, y) => x.n - y.n).map((x) => x.rivi);
  /* Aikamatkan päivän vuosi: pelattavat vuodet kannasta, vuosi vaihtuu päivittäin (sama kaikille saman päivän ajan). */
  const vuodet = aikamatka && aikamatkaNakyvissa()
    ? ((await kerranPaivassa(["aikamatka-vuodet", iso], async () => (await haeVuodet()).map((v) => v.vuosi))) ?? []).filter((y) => y >= aikamatka.alku && y <= aikamatka.loppu)
    : [];
  const paivanVuosi = vuodet.length ? vuodet[(tanaan * 7) % vuodet.length] : null;
  const henkilot = synttarit?.length ? (await kerranPaivassa(["synttarit", ...synttarit, iso], () => haeSynttarit(synttarit, iso))) ?? [] : [];
  const muut: AjankohtaistaRivi[] = [
    ...merkkipaivat,
    ...laskennat.flatMap((l) => {
      const n = paivia(l.pvm) - paivia(iso);
      if (n < 0) return [];
      return [n === 0
        ? { avain: `laskenta-${l.pvm}`, merkki: "Tänään", teksti: l.tanaan, href: l.href }
        : { avain: `laskenta-${l.pvm}`, merkki: n === 1 ? "päivä" : "päivää", luku: n, teksti: l.teksti, href: l.href }];
    }),
    ...kaudet.filter((k) => kaudella(k.kausi, iso)).map((k) => ({ avain: `kausi-${k.merkki}`, merkki: k.merkki, teksti: k.teksti, href: k.href })),
    ...(paivanVuosi ? [{ avain: `aikamatka-${paivanVuosi}`, merkki: "Tänään", teksti: `Aikamatka: takaisin vuoteen ${paivanVuosi}`, href: vuosiPolku(paivanVuosi) }] : []),
  ].slice(0, AJANKOHTAISTA_MAX);
  const rivit = henkilot.slice(0, AJANKOHTAISTA_MAX - muut.length).map((h) => {
    const [, kk, pv] = h.pvm.split("-").map(Number);
    const merkki = h.etaisyys === 0 ? "Tänään" : `${VKP[new Date(`${h.pvm}T00:00:00Z`).getUTCDay()]} ${pv}.${kk}.`;
    return { avain: `synttari-${h.href}`, merkki, teksti: `${h.nimi} täyttää ${h.ika}`, href: h.href };
  });
  return [...rivit, ...muut];
}

async function visaSuositus(slug: string, oma: string): Promise<Suosituskortti | null> {
  const v = await haeVisa(slug);
  if (!v || v.kokoelma === oma) return null;
  /* Vain visan oma kuva: kokoelman yleiskuva ei kerro visasta (joulun visaan tuli Halloween-kuva). */
  const [k] = await visakortit([slug]);
  if (!k?.kuva) return null;
  return { avain: v.id, merkki: v.koti.label, vari: v.koti.accent, nimi: v.nimi, href: `/visa/${v.slug}`, kuva: k.kuva, kuvaPos: k.rajaus?.kapea.pos };
}

/** Muiden kokoelmien suosituimmat visat, yksi kokoelmaa kohden (kun toimituksen listaa ei ole tai kortti puuttuu). */
async function suosituimmatMuualta(oma: string, maara: number, pois: Set<string>): Promise<Suosituskortti[]> {
  const sb = getSupabaseListat();
  if (!sb || maara <= 0) return [];
  const { data } = await sb.from("quiz_cards" as never).select("slug, collection, target_age").neq("collection" as never, oma as never).order("suosio_90pv" as never, { ascending: false }).limit(60);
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

const SUOSITUKSIA = 3;
/** `sivulla` = sivun omat visat (osiot ja sisäänheitto): suositus on aina muusta aiheesta, myös kokoelmissa, joiden visat
 *  ovat kannassa toisen kokoelman nimellä (Nostalgia, Tiede). */
async function haeSuositukset(a: Runko3Asetus, sivulla: Set<string>): Promise<Suosituskortti[]> {
  const oma = a.kokoelma.slug;
  const kortti = async (s: Suositus): Promise<Suosituskortti | null> => ("visa" in s ? visaSuositus(s.visa, oma) : { avain: s.href, ...s });
  const [pv, omat] = await Promise.all([haePaivanVisaHeti().catch(() => null), Promise.all((a.suositukset ?? []).map(kortti))]);
  const paivan: Suosituskortti[] = pv && !sivulla.has(pv.quizId) ? [{ avain: pv.quizId, merkki: "Päivän visa", vari: "#E8A320", nimi: pv.nimi, href: pv.href, kuva: pv.kuva ?? null, kuvaPos: pv.kuvaPos }] : [];
  const valitut = omat.filter((k): k is Suosituskortti => !!k && k.avain !== pv?.quizId && !sivulla.has(k.avain)).slice(0, SUOSITUKSIA);
  const lisaa = await suosituimmatMuualta(oma, SUOSITUKSIA - valitut.length + (paivan.length ? 0 : 1), new Set([...sivulla, ...[...paivan, ...valitut].map((k) => k.avain)]));
  return [...paivan, ...valitut, ...lisaa];
}

export async function haeRunko3(a: Runko3Asetus, pakotetutPromot?: string[]): Promise<Runko3Data | null> {
  const { iso } = helsinginPaiva();
  const runko = await haeRunkoData(a.kokoelma);
  if (!runko) return null;

  const paikka = (slug: string) => { const i = a.osiot.findIndex((o) => o.slug === slug); return i < 0 ? a.osiot.length : i; };
  const osiot: Osio3[] = [...runko.osiot]
    .sort((x, y) => paikka(x.slug) - paikka(y.slug))
    .map((o) => ({ slug: o.slug, otsikko: a.osiot.find((x) => x.slug === o.slug)?.otsikko ?? o.title, visat: [...(o.b ? [o.b] : []), ...o.kortit].filter((v) => v.slug !== a.sisaanheitto) }))
    .filter((o) => o.visat.length > 0);

  /* Tasatilanteessa sivun järjestys (sort on vakaa). */
  const suosituimmat = [...new Map(osiot.flatMap((o) => o.visat).map((v) => [v.id, v])).values()].sort((x, y) => y.playCount - x.playCount);
  const jatkot: JatkoVisa[] = suosituimmat.filter((v) => v.slug && !v.soon).map((v) => ({ id: v.id, slug: v.slug, nimi: v.nimi }));

  const sisaan = async (): Promise<SisaanheittoVisa | null> => {
    for (const slug of [a.sisaanheitto, ...jatkot.slice(0, 5).map((v) => v.slug)]) {
      const v = await haeVisa(slug);
      if (v) return { id: v.id, slug: v.slug, nimi: v.nimi, kysymykset: v.kysymykset };
    }
    return null;
  };
  /* Paikat: ennen Ajankohtaista, toisessa osiossa ja viimeisessä osiossa. */
  const promot = paivanPromot(a, paivia(iso), 3, pakotetutPromot);
  const mukana = (avain: Promo["avain"]) => promot.some((p) => p.avain === avain);
  const [sisaanheitto, pelit, ajankohtaista, suositukset, saaniekka, kelikamera] = await Promise.all([
    sisaan(), haePelikortit(a, iso), haeAjankohtaista(a, iso), haeSuositukset(a, new Set(osiot.flatMap((o) => o.visat.map((v) => v.id)))),
    mukana("saaniekka") ? saaniekkaNosto().catch(() => null) : null,
    mukana("kelikamera") ? kelikameraNosto(iso, false, true).catch(() => null) : null,
  ]);
  return {
    a, runko, sisaanheitto, jatkot, pelit, ajankohtaista, osiot, suositukset,
    promot, elavat: { saaniekka, kelikamera },
  };
}
