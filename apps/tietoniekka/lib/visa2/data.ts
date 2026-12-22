// VISASIVU 2.0 — palvelimen data: Päivän visa vastattavana korttina, Kumpi?-haaste teemasta ja Järjestä-rivi pakasta.
import { cache } from "react";
import { getSupabase, SITE_SLUG } from "@/lib/supabase";
import { helsinginPaiva } from "@/lib/aika";
import { getPaivanVisaKortti, type PaivanVisaKortti } from "@/lib/paivanVisaKortti";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { haeVisa, visaKortti } from "@/lib/luonto2/data";
import { rajausKuvalle } from "@/lib/luonto2/rajaukset";
import type { VisaKortti } from "@/lib/luonto2/tyypit";
import { nostoKysymys } from "@/lib/kumpi/sivu";
import { mikaTahansaTeema } from "@/lib/kumpi/teemat";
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

/** Visat kortteina. Kuvaksi vain visan oma kuva (kokoelman yleiskuva ei kerro visasta). */
export async function visakortit(slugit: string[], kokoelma = false): Promise<VisaKortti[]> {
  const visat = await Promise.all(slugit.map((s) => haeVisa(s)));
  return visat.flatMap((v) => {
    const k = v ? visaKortti(v) : null;
    if (!v || !k) return [];
    const { kuva, kuvaPos } = visanKorttikuva({ slug: v.slug });
    const r = kuva ? rajausKuvalle(kuva) : undefined;
    const rajaus = r && kuvaPos ? { ...r, kapea: { ...r.kapea, pos: kuvaPos }, levea: { ...r.levea, pos: kuvaPos } } : r;
    return [{ ...k, kuva, rajaus, ...(kokoelma ? { kokoelma: { nimi: v.koti.label, href: v.koti.hub } } : {}) }];
  });
}

const osoite = (polku: string, p: Record<string, string>) => `${polku}?${new URLSearchParams(p)}`;

export async function kumpiHaaste(teema: string, iso: string): Promise<PelimuotoKortti | null> {
  const t = mikaTahansaTeema(teema);
  const nosto = t ? await nostoKysymys(t, iso) : null;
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
