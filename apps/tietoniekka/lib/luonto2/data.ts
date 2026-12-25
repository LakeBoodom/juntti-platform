// LUONTO 2.0 — palvelimen data (CD-paketti 1.3). Kaikki sisältö luetaan tuotannon nykyisestä datasta (ei paketin
// mallidatasta): visat ja kysymykset (quizzes/questions), linnunäänet (aanivisat), kuvapelien kuvat (kuvavisas).
// Isot listat jaetun välimuistin kautta (getSupabaseListat, 1 h), kuten muutkin koko sivuston listat.
// Rajat: vain julkaistut aikuisten visat alustalle tietoniekka/both (juntti-visa "Järvien kätketyt ihmeet" ja lasten
// visat eivät tule kortteihin; lasten visat omana osanaan haeLastenVisat-funktiosta).
import { cache } from "react";
import { getSupabaseListat } from "@/lib/supabase";
import { luontoKorttikuva } from "@/lib/luonto";
import { visanKoti } from "@/lib/visanKokoelma";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { poolinHarhauttimet } from "@/lib/kuvavisat2026";
import { sekoitaSiemenella, siemen } from "@/lib/jarjesta/siemen";
import { KAUDET, paivaNumero, type Ehdokas, type KausiAvain } from "./kausi";
import { rajausKuvalle } from "./rajaukset";
import { AVAUKSET, MEGA_AVAUKSET } from "./avaukset";
import type { AaniLaji, KausiNosto, KuvaKysymys, KuvaLaji, Kysymys, VisaKortti } from "./tyypit";

type Rivi = {
  id: string; slug: string; title: string; display_title: string | null; collection: string | null; category: string | null;
  genre: string | null; section_tags: string[] | null; platform: string; status: string; lasten_aihe: string | null;
  questions: Array<{ id: string; sort_order: number; question_text: string; explanation: string | null; answers: Array<{ text: string; is_correct: boolean }> | null; question_type: string | null; image_url: string | null }>;
};

export type PankkiVisa = { id: string; slug: string; nimi: string; kokoelma: string | null; koti: ReturnType<typeof visanKoti>; kysymykset: Kysymys[] };

const KENTAT = "id, slug, title, display_title, collection, category, genre, section_tags, platform, status, lasten_aihe, questions(id, sort_order, question_text, explanation, answers, question_type, image_url)";

/** Kortissa pelattava kysymys: tekstikysymys, jossa 2–4 vaihtoehtoa ja täsmälleen yksi oikea. Kuva- ja äänikysymykset eivät
 *  sovi korttiin (kuvan rajaus ja ääni puuttuisivat), joten ne jäävät pois. */
function kysymykset(r: Rivi): Kysymys[] {
  return [...(r.questions ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((q, i) => ({ q, nro: i + 1 }))
    .filter(({ q }) => (!q.question_type || q.question_type === "teksti") && !q.image_url)
    .flatMap(({ q, nro }) => {
      const a = (q.answers ?? []).filter((x) => x && typeof x.text === "string");
      const oikeat = a.filter((x) => x.is_correct);
      if (a.length < 2 || a.length > 4 || oikeat.length !== 1) return [];
      return [{ id: q.id, nro, teksti: q.question_text, vaihtoehdot: a.map((x) => x.text), oikea: oikeat[0].text, selitys: q.explanation }];
    });
}

function pankkiVisa(r: Rivi): PankkiVisa {
  return { id: r.id, slug: r.slug, nimi: r.display_title ?? r.title, kokoelma: r.collection, koti: visanKoti(r), kysymykset: kysymykset(r) };
}

const kelpaa = (r: Rivi) => r.status === "published" && (r.platform === "tietoniekka" || r.platform === "both") && !r.lasten_aihe;

/** Luonto-kokoelman aikuisten visat kysymyksineen. */
export const haeLuontoPankki = cache(async (): Promise<PankkiVisa[]> => {
  const sb = getSupabaseListat();
  if (!sb) return [];
  const { data } = await sb.from("quizzes").select(KENTAT).eq("collection", "luonto").eq("status", "published");
  return ((data ?? []) as unknown as Rivi[]).filter(kelpaa).map(pankkiVisa).filter((v) => v.kysymykset.length >= 5);
});

/** Yksittäinen julkaistu visa slugilla (muiden kokoelmien nostot ja kortin jatko). */
export const haeVisa = cache(async (slug: string): Promise<PankkiVisa | null> => {
  const sb = getSupabaseListat();
  if (!sb || !/^[a-z0-9-]{2,160}$/.test(slug)) return null;
  const { data } = await sb.from("quizzes").select(KENTAT).eq("slug", slug).eq("status", "published").maybeSingle();
  const r = data as unknown as Rivi | null;
  if (!r || !kelpaa(r)) return null;
  const v = pankkiVisa(r);
  return v.kysymykset.length >= 5 ? v : null;
});

/** Visan kortti. `nro` = kortin ensimmäinen kysymys (kausikysymys), oletuksena visan ensimmäinen. */
export function visaKortti(v: PankkiVisa, nro = 1): VisaKortti | null {
  const alku = v.kysymykset.find((k) => k.nro === nro) ?? (nro === 1 ? v.kysymykset[0] : undefined);
  if (!alku) return null;
  const luontoKuva = luontoKorttikuva(v.slug);
  const kuva = luontoKuva ?? visanKorttikuva({ slug: v.slug }).kuva ?? v.koti.bg;
  return { slug: v.slug, id: v.id, nimi: v.nimi, kuva, rajaus: kuva ? rajausKuvalle(kuva) : undefined, maara: v.kysymykset.length, alku };
}

/** Kortin avaus toimituksen valinnalla (avaukset.ts); jos valinta ei enää täsmää visaan, visan ensimmäinen kysymys. */
export function avausKortti(v: PankkiVisa): VisaKortti | null {
  const a = AVAUKSET[v.slug];
  const k = a && v.kysymykset.find((x) => x.nro === a.nro);
  return k && k.teksti.startsWith(a.alku) ? visaKortti(v, a.nro) : visaKortti(v);
}

/** Megavisan avauskysymys päivän mukaan valintajoukosta (avaukset.ts). */
export function megaAvaus(pankki: PankkiVisa[], n: number): (Kysymys & { visa: string }) | null {
  const kelvot = MEGA_AVAUKSET.flatMap((e) => {
    const v = pankki.find((x) => x.slug === e.slug);
    const k = v?.kysymykset.find((x) => x.nro === e.nro);
    return v && k && k.teksti.startsWith(e.alku) ? [{ ...k, visa: v.nimi }] : [];
  });
  return kelvot.length ? kelvot[((n % kelvot.length) + kelvot.length) % kelvot.length] : null;
}

/** Pysyvä tunniste ehdokkaalle: visa julkaistu, kysymys löytyy järjestysnumerolla ja teksti alkaa samoin. Muuten null. */
function ratkaiseEhdokas(pankki: Map<string, PankkiVisa>, e: Ehdokas): VisaKortti | null {
  const v = pankki.get(e.slug);
  const k = v?.kysymykset.find((x) => x.nro === e.nro);
  if (!v || !k || !k.teksti.startsWith(e.alku)) return null;
  return visaKortti(v, e.nro);
}

/** Kaikkien kausien nostot kerralla: sivu on ISR-välimuistissa, joten kausi valitaan selaimessa Suomen ajan mukaan
 *  (ja esikatselussa ?kausi= / ?pvm=). Kauden muut nostot: kolme ensimmäistä kiinteinä, sitten päivittäin vaihtuva. */
export async function haeKaudet(iso: string): Promise<Record<KausiAvain, KausiNosto>> {
  const pankki = new Map((await haeLuontoPankki()).map((v) => [v.slug, v]));
  const n = paivaNumero(iso);
  const tulos = {} as Record<KausiAvain, KausiNosto>;
  for (const k of KAUDET) {
    const kelvot = k.ehdokkaat.flatMap((e) => ratkaiseEhdokas(pankki, e) ?? []);
    const [paa = null, ...muut] = kelvot;
    /* Sama visa vain kerran kaudessa (metso 5 ja metso 8 eivät näy yhtä aikaa). */
    const nahty = new Set(paa ? [paa.slug] : []);
    const uniikit = muut.filter((m) => (nahty.has(m.slug) ? false : (nahty.add(m.slug), true)));
    const kiinteat = uniikit.slice(0, 3);
    const vaihtuvat = uniikit.slice(3);
    tulos[k.avain] = { avain: k.avain, tunnus: k.tunnus, osio: k.osio, paa, muut: vaihtuvat.length ? [...kiinteat, vaihtuvat[n % vaihtuvat.length]] : kiinteat };
  }
  return tulos;
}

/* ─── Muiden kokoelmien nostot (1.2:n viisi vierailua, hajautettuina sivulle) ──────────────────────────────────── */

/** Toimituksen valinta: lyhyt, heti vastattava ensimmäinen kysymys, joka sopii luontosivun tunnelmaan. */
export const VIERAILUT = [
  "maailman-suurimmat-jarvet",
  "talvisota-visa",
  "clas-thunberg-pikaluistelun-legenda",
  "saa-ja-ilmakeha-taivaan-pikkuprintti",
  "jonssi-tentissa-joensuu-visa",
];

export async function haeVierailut(): Promise<VisaKortti[]> {
  const visat = await Promise.all(VIERAILUT.map((s) => haeVisa(s)));
  return visat.flatMap((v) => {
    const k = v ? avausKortti(v) : null;
    if (!v || !k) return [];
    /* Vain visan oma kuva: kokoelman yleiskuva (esim. henkilökollaasi) ei kerro visasta. */
    const kuva = visanKorttikuva({ slug: v.slug }).kuva ?? null;
    return [{ ...k, kuva, rajaus: kuva ? rajausKuvalle(kuva) : undefined, kokoelma: { nimi: v.koti.label, href: v.koti.hub } }];
  });
}

/* ─── Linnunäänet (päivän ääni, 22 Suomen lintua) ──────────────────────────────────────────────────────────────── */

export const haeAaniPankki = cache(async (): Promise<AaniLaji[]> => {
  const sb = getSupabaseListat();
  if (!sb) return [];
  const { data } = await sb
    .from("aanivisat")
    .select("tunniste, laji, audio_url, kesto_s, kuva_url, distractor_pool, fakta")
    .eq("ryhma", "suomen_linnut")
    .eq("active", true)
    .order("tunniste");
  return ((data ?? []) as Array<{ tunniste: string; laji: string; audio_url: string | null; kesto_s: number | string | null; kuva_url: string | null; distractor_pool: string[] | null; fakta: string | null }>)
    .filter((r) => r.audio_url && r.kuva_url)
    .map((r) => ({
      tunniste: r.tunniste, laji: r.laji, audio: r.audio_url!, kesto: Number(r.kesto_s) || null, kuva: kevyt(r.kuva_url!, 720),
      harhauttimet: (r.distractor_pool ?? []).filter((d) => d !== r.laji).slice(0, 3), fakta: r.fakta ?? "",
    }));
});

/* ─── Kuvapelit (kuvavisas) ────────────────────────────────────────────────────────────────────────────────────── */

/** Storagen kuvat Supabasen kuvamuunnoksen kautta (resize=contain säilyttää kuvasuhteen), omat kuvat sellaisenaan. */
export function kevyt(url: string, leveys = 720): string {
  const m = url.match(/^(https:\/\/[^/]+\/storage\/v1)\/object\/public\/(.+)$/);
  return m ? `${m[1]}/render/image/public/${m[2]}?width=${leveys}&quality=72&resize=contain` : url;
}

type KuvaRivi = { id: string; image_url: string; correct_option: string; options: string[] | null; fact: string | null; similarity_group: string | null; tags: string[] | null };

export const haeKuvaPooli = cache(async (laji: KuvaLaji): Promise<KuvaRivi[]> => {
  const sb = getSupabaseListat();
  if (!sb) return [];
  let q = sb.from("kuvavisas").select("id, image_url, correct_option, options, fact, similarity_group, tags").eq("type", laji).eq("active", true);
  /* Eläimistä vain Suomen luonto (sama rajaus kuin /kuvavisa/elaimet?alue=suomi). */
  if (laji === "elaimet") q = q.contains("tags", ["suomen_luonto"]);
  const { data } = await q;
  return ((data ?? []) as KuvaRivi[]).filter((r) => r.image_url && r.correct_option);
});

/** Kuvapelin kierros: `n` kuvaa siemenellä, harhauttimet samasta poolista (sama sääntö kuin kuvavisassa). */
export async function kuvaKierros(laji: KuvaLaji, siemenTeksti: string, n: number, pois: string[] = []): Promise<KuvaKysymys[]> {
  const pooli = await haeKuvaPooli(laji);
  const rng = siemen(siemenTeksti);
  const sek = <T,>(a: T[]) => sekoitaSiemenella([...a], rng);
  const ohita = new Set(pois);
  const nahty = new Set<string>();
  const valitut = sek(pooli).filter((r) => !ohita.has(r.correct_option) && !nahty.has(r.correct_option) && (nahty.add(r.correct_option), true)).slice(0, n);
  return valitut.map((r) => {
    const harhat = poolinHarhauttimet(r.correct_option, (r.options ?? []).slice(0, 4), r.similarity_group, pooli, sek);
    return { id: r.id, kuva: kevyt(r.image_url), oikea: r.correct_option, vaihtoehdot: sek([r.correct_option, ...harhat]), fakta: r.fact };
  });
}
