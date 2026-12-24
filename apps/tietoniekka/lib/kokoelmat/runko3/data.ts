// KOKOELMARUNKO 3 — palvelimen data. Visat ja osiot tulevat nykyisestä rungosta (haeRunkoData), pelikorttien esimerkit
// samoista päivän haasteista kuin visasivulla. Päivittäin vaihtuva sisältö on Next.js:n välimuistissa päivän avaimella,
// joten sivu ei hae mitään selaimessa kortti kerrallaan. Epäonnistunutta hakua ei tallenneta (heitetään virhe).
import { unstable_cache } from "next/cache";
import { helsinginPaiva } from "@/lib/aika";
import { aikamatkaNakyvissa, vuosikymmenPolku, vuosiPolku, VUOSIKYMMENET, type Vuosikymmen } from "@/lib/aikamatka";
import { haeVuodet, vuosikymmenenKysymykset } from "@/lib/aikamatkaKortit";
import { nostoTeksti, riviKysymys } from "@/lib/alypelit/nosto";
import { vapaaTehtava } from "@/lib/alypelit/paiva";
import { alyHref, alypelitNakyvissa } from "@/lib/alypelit/pelit";
import { kaudella } from "@/lib/kausi";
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
import { haePaivanPelit, reittikortti, type PaivanPeliKortti } from "./kartalla";
import type { AsetusTaiPaivasta, Juhlapaiva, Runko3Asetus, Suositus, SynttariRyhma } from "./tyypit";

/** Visa ilman kysymyksiä: sisäänheiton jatkot (kysymykset haetaan vasta, kun edellinen on pelattu). */
export type JatkoVisa = { id: string; slug: string; nimi: string };
export type SisaanheittoVisa = JatkoVisa & { kysymykset: Kysymys[] };
export type Osio3 = { slug: string; otsikko: string; visat: RunkoVisa[]; henkilot?: true; /** Aikajanan siru, kun osio on aikajanalla. */ siru?: { nimi: string; vuodet: string } };
export type LaskuriData = { /** 0 = tänään. */ paivia: number; teksti: string };
export type AjankohtaistaRivi = { avain: string; merkki: string; /** Lähtölaskennan luku merkin yllä. */ luku?: number; teksti: string; href: string };
export type Suosituskortti = { avain: string; merkki: string; vari: string; nimi: string; href: string; kuva: string | null; kuvaPos?: string };
type Haaste = NonNullable<PelimuotoKortti["haaste"]>;
/** Pelin tehtävä tekstikorttina (älypeli, karttapeli). Järjestyspeleissä sijoitettava kohde ja rivin kaksi tunnettua arvoa. */
export type Tekstikortti = { laji: string; kysymys: string; href: string; kohde?: string; arvot?: string[] };
export type Pelikortit3 = { vaitteet: Haaste[]; tekstit: Tekstikortti[]; kumpi: Haaste[]; jarjesta: Haaste[]; alypeli: Tekstikortti | null; tupla: { aihe: string; href: string } | null; paketti: Tekstikortti | null };
export const pelienMaara = (p: Pelikortit3) => p.vaitteet.length + p.tekstit.length + p.kumpi.length + p.jarjesta.length + [p.alypeli, p.tupla, p.paketti].filter(Boolean).length;
export type VuosikymmenLinkki = Pick<Vuosikymmen, "alku" | "nimi"> & { href: string };

export type Runko3Data = {
  a: Runko3Asetus;
  runko: RunkoData;
  sisaanheitto: SisaanheittoVisa | null;
  /** Kokoelman visat suosituimmasta alkaen. */
  jatkot: JatkoVisa[];
  pelit: Pelikortit3;
  laskuri: LaskuriData | null;
  /** Haastepalkki: osion visojen id:t, myös sisäänheittovisa. */
  haaste: { nimi: string; idt: string[] } | null;
  vuosikymmenet: VuosikymmenLinkki[];
  paivanPelit: PaivanPeliKortti[];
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
/** Synttärit ja juhlapäivät: tänään ja kuusi seuraavaa päivää. */
const IKKUNA = 7;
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

async function haeAlykortti(kokoelma: string, { peli, aihe }: NonNullable<Runko3Asetus["pelit"]["alypeli"]>, iso: string): Promise<Tekstikortti | null> {
  const t = await vapaaTehtava(peli, { aihe, siemen: `${iso}:runko3:${kokoelma}`, iso });
  if (!t) return null;
  const n = nostoTeksti(t);
  const kortti = { laji: n.merkki, kysymys: n.kysymys, href: alyHref(peli, { t: t.tunniste, l: `kokoelma:${kokoelma}`, paluu: kokoelma }) };
  if (t.peli !== "rakenna-rivi") return kortti;
  /* Pelin alussa rivissä on kaksi kohdetta arvoineen, ja kolmas sijoitetaan. */
  const rivi = t.kohteet.slice(0, 2).sort((x, y) => x.arvo - y.arvo);
  const { nimi } = t.kohteet[2];
  /* Nimi on usein jo kysymyksessä ("Milloin {n} aloitti…"), jolloin erillistä kohderiviä ei tarvita. */
  const kohde = t.aihe.riviKysymys.includes("{n}") ? undefined : nimi;
  return { ...kortti, kysymys: riviKysymys(t.aihe.riviKysymys, nimi), kohde, arvot: rivi.map((k) => k.teksti) };
}

async function haeVuosikymmenet(vali: Runko3Asetus["vuosikymmenet"]): Promise<VuosikymmenLinkki[]> {
  if (!vali || !aikamatkaNakyvissa()) return [];
  const mukana = VUOSIKYMMENET.filter((d) => d.alku >= vali.alku && d.alku <= vali.loppu);
  const pelit = await Promise.all(mukana.map((d) => vuosikymmenenKysymykset(d.alku).catch(() => null)));
  return mukana.filter((_, i) => pelit[i]).map((d) => ({ alku: d.alku, nimi: d.nimi, href: vuosikymmenPolku(d.alku) }));
}

async function haePelikortit(a: Runko3Asetus, iso: string): Promise<Pelikortit3> {
  const { haasteet = [], kumpi = [], jarjesta = [], alypeli, tupla, paketti } = a.pelit;
  const valmiit = (tyyppi: PelimuotoKortti["tyyppi"]) => haasteet.flatMap((h) => (h.tyyppi === tyyppi && h.haaste ? [h.haaste] : []));
  const teema = tupla ? tuplaTeema(tupla) : null;
  const [k, j, aly] = await Promise.all([
    Promise.all(kumpi.map((t) => kerranPaivassa(["kumpi", t, iso], async () => (await kumpiHaaste(t, iso))?.haaste))),
    Promise.all(jarjesta.map((p) => kerranPaivassa(["jarjesta", p.pakka, p.kysymys, iso], async () => (await jarjestaHaaste(p.pakka, p.kysymys, iso))?.haaste))),
    alypeli && alypelitNakyvissa() ? kerranPaivassa(["alypeli", a.kokoelma.slug, alypeli.peli, alypeli.aihe ?? "", iso], () => haeAlykortti(a.kokoelma.slug, alypeli, iso)) : null,
  ]);
  return {
    vaitteet: valmiit("kaksi-totta"),
    tekstit: [...(a.pelit.reitit ?? []).map((p) => reittikortti(p, iso)), ...(a.pelit.omat ?? [])],
    kumpi: [...valmiit("kumpi"), ...(k.filter((x) => !!x?.vaihtoehdot) as Haaste[])],
    jarjesta: [...valmiit("jarjesta"), ...j.filter((x): x is Haaste => !!x)],
    alypeli: aly,
    tupla: teema && { aihe: teema.nimi, href: `${TUPLA_SIVU}/${teema.slug}?aloita=1` },
    paketti: paketti ? { laji: "Visapaketti", ...paketti } : null,
  };
}

type Synttari = { nimi: string; /** Henkilön oma visa. */ href: string; pvm: string; ika: number; etaisyys: number };

/** Elossa olevat henkilöt, joiden syntymäpäivä on ikkunassa ja joilla on julkaistu visa (sama tieto kuin henkilösivulla). */
async function haeSynttarit(ryhmat: SynttariRyhma[], iso: string): Promise<Synttari[] | null> {
  const sb = getSupabase();
  const siteId = await getSiteId();
  if (!sb || !siteId) return null;
  const { data, error } = await sb
    .from("celebrities")
    .select("name, birth_date, trivia_quiz_id, ryhma, laji" as never)
    .eq("site_id", siteId)
    .in("ryhma" as never, ryhmat.map((r) => r.ryhma))
    .is("death_date" as never, null)
    .not("trivia_quiz_id" as never, "is", null)
    .not("birth_date", "is", null);
  if (error) return null;
  const tanaan = paivia(iso);
  const ehdokkaat = ((data ?? []) as unknown as Array<{ name: string; birth_date: string; trivia_quiz_id: string; ryhma: string; laji: string | null }>).flatMap((c) => {
    if (!ryhmat.some((r) => r.ryhma === c.ryhma && (!r.laji || r.laji === c.laji))) return [];
    const [v, ...kkpv] = c.birth_date.slice(0, 10).split("-");
    const vuosi = Number(iso.slice(0, 4));
    for (const y of [vuosi, vuosi + 1]) {
      const pvm = `${y}-${kkpv.join("-")}`;
      const etaisyys = paivia(pvm) - tanaan;
      if (etaisyys >= 0 && etaisyys < IKKUNA) return [{ visa: c.trivia_quiz_id, s: { nimi: c.name, pvm, ika: y - Number(v), etaisyys } }];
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

async function haeAjankohtaista(a: Runko3Asetus, iso: string): Promise<AjankohtaistaRivi[]> {
  const { synttarit, juhlapaivat = [], aikamatka, laskennat = [], kaudet = [] } = a.ajankohtaista;
  const henkilot = synttarit?.length ? (await kerranPaivassa(["synttarit", ...synttarit.map((s) => `${s.ryhma}/${s.laji ?? ""}`), iso], () => haeSynttarit(synttarit, iso))) ?? [] : [];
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
  const runko = await haeRunkoData(a.kokoelma, await a.kohteet?.());
  if (!runko) return null;

  const paikka = (slug: string) => { const i = a.osiot.findIndex((o) => o.slug === slug); return i < 0 ? a.osiot.length : i; };
  const osiot: Osio3[] = [...runko.osiot]
    .sort((x, y) => paikka(x.slug) - paikka(y.slug))
    .map((o): Osio3 => ({
      slug: o.slug,
      siru: a.aikajana?.includes(o.slug) ? { nimi: o.chip ?? o.title, vuodet: o.vuodet ?? "" } : undefined,
      otsikko: a.osiot[paikka(o.slug)]?.otsikko ?? o.title,
      henkilot: a.osiot[paikka(o.slug)]?.henkilot,
      visat: [...(o.b ? [o.b] : []), ...o.kortit].filter((v) => v.slug !== a.sisaanheitto),
    }))
    .filter((o) => o.visat.length > 0);

  /* Tasatilanteessa sivun järjestys (sort on vakaa). Lasten visat eivät jatku aikuisten visan perään. */
  const suosio = (visat: RunkoVisa[]) => visat.filter((v) => !v.lapsille).sort((x, y) => y.playCount - x.playCount);
  const visaosiot = osiot.filter((o) => !o.henkilot).map((o) => o.visat);
  const suosituimmat = [...new Map((a.jatkotOsioittain ? visaosiot.flatMap(suosio) : suosio(visaosiot.flat())).map((v) => [v.id, v])).values()];
  const haasteenOsio = a.haaste && runko.osiot.find((o) => o.slug === a.haaste?.osio);
  const haasteenVisat = haasteenOsio ? [...(haasteenOsio.b ? [haasteenOsio.b] : []), ...haasteenOsio.kortit].map((v) => v.id) : [];
  const jatkot: JatkoVisa[] = suosituimmat.filter((v) => v.slug && !v.soon).map((v) => ({ id: v.id, slug: v.slug, nimi: v.nimi }));

  const sisaan = async (): Promise<SisaanheittoVisa | null> => {
    for (const slug of [a.sisaanheitto, ...jatkot.slice(0, 5).map((v) => v.slug)]) {
      const v = await haeVisa(slug);
      if (v) return { id: v.id, slug: v.slug, nimi: v.nimi, kysymykset: v.kysymykset };
    }
    return null;
  };
  /* Paikat: ennen Ajankohtaista, toisessa osiossa ja viimeisessä osiossa. */
  const promot = paivanPromot(a.kokoelma.slug, a, paivia(iso), 3, pakotetutPromot);
  const mukana = (avain: Promo["avain"]) => promot.some((p) => p.avain === avain);
  const sisaanheitto = await sisaan();
  const sivunVisat = new Set([...osiot.flatMap((o) => o.visat.map((v) => v.id)), ...(sisaanheitto ? [sisaanheitto.id] : [])]);
  const [pelit, vuosikymmenet, paivanPelit, ajankohtaista, suositukset, saaniekka, kelikamera] = await Promise.all([
    haePelikortit(a, iso), haeVuosikymmenet(a.vuosikymmenet), haePaivanPelit(a.paivanPelit?.pelit ?? [], iso), haeAjankohtaista(a, iso), haeSuositukset(a, sivunVisat),
    mukana("saaniekka") ? saaniekkaNosto().catch(() => null) : null,
    mukana("kelikamera") ? kelikameraNosto(iso, false, true).catch(() => null) : null,
  ]);
  return {
    a, runko, sisaanheitto,
    /* Yhden visan "0/1" ei ole haaste. */
    haaste: a.haaste && haasteenVisat.length > 1 ? { nimi: a.haaste.nimi, idt: haasteenVisat } : null,
    jatkot, pelit, laskuri: laskurinTila(a, iso), vuosikymmenet, paivanPelit, ajankohtaista, osiot, suositukset,
    promot, elavat: { saaniekka, kelikamera },
  };
}
