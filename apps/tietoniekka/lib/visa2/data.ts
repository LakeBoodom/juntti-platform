// VISASIVU 2.0 — palvelimen data: Päivän visa vastattavana korttina, Kumpi?-haaste teemasta ja Järjestä-rivi pakasta.
import { cache } from "react";
import { getSupabase, getSupabaseListat, SITE_SLUG } from "@/lib/supabase";
import { joulupelit } from "@/lib/joulupelit";
import { haasteet } from "@/lib/jouluhaasteet";
import { helsinginPaiva } from "@/lib/aika";
import { getPaivanVisaKortti, type PaivanVisaKortti } from "@/lib/paivanVisaKortti";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { haeVisa, visaKortti } from "@/lib/luonto2/data";
import { rajausKuvalle } from "@/lib/luonto2/rajaukset";
import type { VisaKortti } from "@/lib/luonto2/tyypit";
import type { Nosto } from "./pilotti";
import { nostoKysymys } from "@/lib/kumpi/sivu";
import { mikaTahansaTeema } from "@/lib/kumpi/teemat";
import { pelinOsoite, uusiAihe } from "@/lib/kumpi15/aiheet";
import { nostoKysymys as nosto15 } from "@/lib/kumpi15/sivu";
import { haePaivanRivi } from "@/lib/jarjesta/kierros";
import type { PelimuotoKortti } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";

export type PaivanVisaHeti = PaivanVisaKortti & {
  iso: string;
  nimi: string;
  /** Visan 1. kysymys kortissa vastattavana; null = kuva- tai äänikysymys → pelkkä aloitusnappi. */
  kysymys: { id: string; teksti: string; vaihtoehdot: string[] } | null;
};

export const haePaivanVisaHeti = cache(async (): Promise<PaivanVisaHeti | null> => {
  const sb = getSupabase();
  if (!sb) return null;
  const { iso } = helsinginPaiva();
  const { data: site } = await sb.from("sites").select("id").eq("slug", SITE_SLUG).maybeSingle();
  if (!site) return null;
  const { data: pvData } = await sb.rpc("paivan_visa_tanaan" as never, { p_site: (site as { id: string }).id } as never);
  const pv = ((pvData ?? []) as Array<{ quiz_id: string; intro_headline: string | null; intro_text: string | null }>)[0];
  if (!pv?.quiz_id) return null;
  const [kortti, visa, eka] = await Promise.all([
    getPaivanVisaKortti(sb, { quizId: pv.quiz_id, iso, intro: { headline: pv.intro_headline, text: pv.intro_text } }),
    sb.from("quizzes").select("slug, title, display_title, hero_image, hero_focal_x, hero_focal_y").eq("id", pv.quiz_id).maybeSingle(),
    sb.from("questions").select("id, question_text, answers, question_type, image_url, audio").eq("quiz_id", pv.quiz_id).order("sort_order").limit(1).maybeSingle(),
  ]);
  const v = visa.data as unknown as { slug: string | null; title: string; display_title: string | null; hero_image: string | null; hero_focal_x: number | null; hero_focal_y: number | null } | null;
  if (!kortti || !v) return null;
  const q = eka.data as unknown as { id: string; question_text: string; answers: Array<{ text: string; is_correct: boolean }> | null; question_type: string | null; image_url: string | null; audio: unknown } | null;
  /* Sama leikkaus ja järjestys kuin pelissä (peli/page.tsx), koska vastaus välitetään järjestysnumerona (?valinta=). */
  const vaihtoehdot = (q?.answers ?? []).slice(0, 4).map((a) => a.text);
  const teksti = q && (!q.question_type || q.question_type === "teksti") && !q.image_url && q.audio == null && vaihtoehdot.length >= 2;
  const kuva = visanKorttikuva(v);
  return {
    ...kortti, iso, nimi: v.display_title ?? v.title, kuva: kuva.kuva, kuvaPos: kuva.kuvaPos,
    kysymys: teksti ? { id: q.id, teksti: q.question_text, vaihtoehdot } : null,
  };
});

const juhlakuvat = cache(async (): Promise<Map<string, string>> => {
  const { data } = (await getSupabaseListat()?.from("quizzes").select("slug, hero_image").eq("collection", "juhlat").eq("status", "published")) ?? { data: null };
  return new Map(((data ?? []) as Array<{ slug: string | null; hero_image: string | null }>).flatMap((r) =>
    r.slug && r.hero_image?.startsWith("/20/juhlat/") ? [[r.slug, r.hero_image.replace(/\.webp$/, "-800.webp")] as [string, string]] : []));
});

/** Joulukauden Kumpi? ja Kaksi totta: samat päivän haasteet kuin Juhlat-sivulla. */
export async function jouluKortit(iso: string): Promise<{ kumpi: PelimuotoKortti | null; kaksiTotta: PelimuotoKortti | null }> {
  const pelit = joulupelit(iso);
  const kortit = pelit ? (await haasteet(pelit, iso)).kortit : [];
  const etsi = (tyyppi: PelimuotoKortti["tyyppi"]) => kortit.find((k) => k.tyyppi === tyyppi) ?? null;
  return { kumpi: etsi("kumpi"), kaksiTotta: etsi("kaksi-totta") };
}

/** Yllätysnostot: Tiesitkö?-kysymys koukun omalla kuvalla. */
export async function nostokortit(nostot: Nosto[]): Promise<VisaKortti[]> {
  return (await Promise.all(nostot.map(async (n) => {
    const [k] = await visakortit([n.slug], true, n.nro);
    if (!k || !n.kuva) return k ?? null;
    const r = rajausKuvalle(n.kuva);
    const pos = n.kuvaPos;
    return { ...k, kuva: n.kuva, rajaus: pos ? { ...r, kapea: { ...r.kapea, pos }, levea: { ...r.levea, pos } } : r };
  }))).flatMap((k) => k ?? []);
}

/** Visat kortteina. Kuvaksi vain visan oma kuva (kokoelman yleiskuva ei kerro visasta). */
export async function visakortit(slugit: string[], kokoelma = false, nro = 1): Promise<VisaKortti[]> {
  const [visat, juhlat] = await Promise.all([Promise.all(slugit.map((s) => haeVisa(s))), juhlakuvat()]);
  return visat.flatMap((v) => {
    const k = v ? visaKortti(v, nro) : null;
    if (!v || !k) return [];
    /* Juhlat: visan kuva on juhlan kuva (lib/juhlat.ts), ei kokoelman korttikuvakartassa. */
    const juhla = v.kokoelma === "juhlat" ? juhlat.get(v.slug) : undefined;
    const { kuva, kuvaPos } = juhla ? { kuva: juhla, kuvaPos: undefined }
      /* Vaalivisojen kuvat ovat vain visan omassa kansiossa (ei korttikuvakarttaa). */
      : visanKorttikuva({ slug: v.slug, hero_image: v.kokoelma === "vaalit" ? `/20/vaalit/visat/${v.slug}.webp` : null });
    const r = kuva ? rajausKuvalle(kuva) : undefined;
    const rajaus = r && kuvaPos ? { ...r, kapea: { ...r.kapea, pos: kuvaPos }, levea: { ...r.levea, pos: kuvaPos } } : r;
    return [{ ...k, kuva, rajaus, ...(kokoelma ? { kokoelma: { nimi: v.koti.label, href: v.koti.hub } } : {}) }];
  });
}

const osoite = (polku: string, p: Record<string, string>) => `${polku}?${new URLSearchParams(p)}`;

/** `vari` vaihtaa kysymyksen sivulta toiselle: seuraavan visan sivulla ei ole samaa kysymystä uudestaan. */
export async function kumpiHaaste(teema: string, iso: string, vari = 0, aiheet?: string[]): Promise<PelimuotoKortti | null> {
  const uusi = uusiAihe(teema);
  if (uusi) {
    const n = await nosto15(uusi, vari ? `${iso}-s${vari}` : iso, aiheet && ((q) => aiheet.includes(q.attr)));
    if (!n) return null;
    const avaa = (valinta?: number) => pelinOsoite(uusi, { sarja: n.siemen, ...(valinta && { valinta: String(valinta) }) });
    return {
      tyyppi: "kumpi", href: `/kumpi/${uusi.slug}`, otsikko: n.q.lause,
      haaste: { kysymys: n.q.lause, href: avaa(), vaihtoehdot: n.q.vaihtoehdot.map((v, i) => ({ teksti: v.nimi, href: avaa(i + 1) })) },
    };
  }
  const t = mikaTahansaTeema(teema);
  const nosto = t ? await nostoKysymys(t, vari ? `${iso}-s${vari}` : iso, aiheet && ((q) => aiheet.includes(q.attr))) : null;
  if (!nosto) return null;
  const polku = `/kumpi/${teema}`, { q, siemen } = nosto;
  return {
    tyyppi: "kumpi", href: polku, otsikko: q.lause,
    haaste: {
      kysymys: q.lause, href: osoite(polku, { sarja: siemen }),
      vaihtoehdot: q.vaihtoehdot.map((v, i) => ({ teksti: v.nimi, href: osoite(polku, { sarja: siemen, valinta: String(i + 1) }) })),
    },
  };
}

export async function jarjestaHaaste(pakka: string, kysymys: string, iso: string): Promise<PelimuotoKortti | null> {
  const rivi = await haePaivanRivi(pakka, iso);
  if (!rivi.length) return null;
  const polku = `/peli/jarjesta/${pakka}`;
  return {
    tyyppi: "jarjesta", href: polku, otsikko: kysymys,
    haaste: { kysymys, href: osoite(polku, { kohteet: rivi.map((r) => r.id).join(",") }), rivi: rivi.map((r) => r.name) },
  };
}

export type VuoroVisa = { slug: string; nro: number; alku: string };
/** Muun pelin tulossivun kysymys (Sääniekka, Kelikamera): visat vuorottelevat päivittäin, ei kuvaa. `alku` tarkistetaan:
 *  jos kysymysten järjestys on vaihtunut, avataan visan 1. kysymyksellä. */
export async function vuoroVisat(lista: VuoroVisa[], paiva: number): Promise<VisaKortti[]> {
  const alku = paiva % lista.length;
  const kortit = await Promise.all([...lista.slice(alku), ...lista.slice(0, alku)].map(async (v) => {
    const [k] = await visakortit([v.slug], false, v.nro);
    const kortti = k?.alku.teksti.startsWith(v.alku) ? k : (await visakortit([v.slug]))[0];
    return kortti ? [{ ...kortti, kuva: null }] : [];
  }));
  return kortit.flat();
}
