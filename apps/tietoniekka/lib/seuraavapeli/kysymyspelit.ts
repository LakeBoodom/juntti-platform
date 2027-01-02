// SEURAAVA PELI — kuvavisat, megavisat ja Aikamatka, vain palvelimella. Kortissa on visan oikea ensimmäinen kysymys; oikea vastaus ei
// ole mukana. Kuvavisa: ?kuva=<id> aloittaa sarjan samalla kuvalla, ja vastaus on vaihtoehdon teksti.
import { getSupabase } from "@/lib/supabase";
import { arpoja, sekoitettu, tiiviste } from "@/lib/alypelit/jako";
import { vuosiPolku, vuosikymmen, vuosikymmenPolku, vuosikymmenTiedot } from "@/lib/aikamatka";
import { haeVuodet, vuodenKysymykset, vuosikymmenenKysymykset } from "@/lib/aikamatkaKortit";
import { KATEGORIAT, kuvavisanNimi, MAANOSAT, variaationNimi } from "@/lib/kuvavisat2026";
import { megaMaarat } from "@/lib/megavisat";
import { getKuvavisat } from "@/lib/queries";
import type { Hetki, Muisti } from "./tietopelit";
import type { Ehdokas, Kuva, Ryhma, Vaihtoehto } from "./tyypit";

const KUVAVISAT = { href: "/kokoelma/kuvavisat", teksti: `Kaikki aiheet (${KATEGORIAT.length})` };
const kuvavisaHref = (slug: string, maanosa: string | null) => `/kuvavisa/${slug}${maanosa ? `?maanosa=${maanosa}` : ""}`;

/** Vaihtoehdot kortissa ja pelin ensimmäisessä kysymyksessä samassa järjestyksessä. */
export const kuvanVaihtoehdot = (r: { id: string; options: string[] | null }) => sekoitettu((r.options ?? []).slice(0, 4), arpoja(r.id));

export async function kuvaEhdokas(slug: string, maanosa: (typeof MAANOSAT)[number] | null, h: Hetki): Promise<Ehdokas | null> {
  const avain = maanosa ? `${slug}/${maanosa.key}` : slug;
  const kuvat = await getKuvavisat(slug, 500, { tagit: maanosa ? [...maanosa.tagit] : null });
  const r = kuvat[tiiviste(`${h.leima}:${avain}`) % Math.max(1, kuvat.length)], meta = KATEGORIAT.find((k) => k.type === slug);
  if (!r || !meta || (r.options ?? []).length < 2) return null;
  const nimi = variaationNimi(slug, null, maanosa?.key) ?? kuvavisanNimi(slug), href = kuvavisaHref(slug, maanosa?.key ?? null);
  const vaihtoehdot = kuvanVaihtoehdot(r);
  return {
    avain: `kuvavisa:${avain}`, nimi: maanosa ? nimi : meta.otsikko, href: `${href}${href.includes("?") ? "&" : "?"}kuva=${r.id}`, merkki: nimi, laskuri: `1/${Math.min(10, kuvat.length)}`,
    tehtava: {
      laji: "valinta", kysymys: r.question, asettelu: "ruudut", kuva: { src: r.image_url, ...(meta.sovitus === "contain" ? { koko: true as const } : { pos: meta.kuvaKohdistus }) },
      vaihtoehdot: vaihtoehdot.map((teksti) => ({ teksti, arvo: teksti })),
    },
  };
}

/** Seuraava kuvavisa kokoelman järjestyksessä. Maanosan lippujen jälkeen ensin muut maanosat. */
export async function kuvaRyhma(slug: string | null, maanosa: string | null, h: Hetki, m: Muisti, ensin: string | null = null): Promise<Ryhma> {
  const i = KATEGORIAT.findIndex((k) => k.type === slug), mi = MAANOSAT.findIndex((x) => x.key === maanosa);
  const kierto = <T,>(l: readonly T[], k: number): T[] => [...l.slice(k + 1), ...l.slice(0, Math.max(0, k))];
  const jono: { slug: string; maanosa: (typeof MAANOSAT)[number] | null }[] = [
    ...(slug === "liput" && mi >= 0 ? kierto(MAANOSAT, mi).map((x) => ({ slug: "liput", maanosa: x })) : []),
    ...kierto(KATEGORIAT, i).map((k) => ({ slug: k.type, maanosa: null })).sort((a, b) => Number(b.slug === ensin) - Number(a.slug === ensin)),
  ];
  const ehdokkaat = await Promise.all(jono.map((x) => m(`kuvavisa:${x.slug}:${x.maanosa?.key ?? ""}`, () => kuvaEhdokas(x.slug, x.maanosa, h))));
  return { muoto: "kuvavisat", savy: "kuvavisa", otsikko: "Seuraava kuvavisa", kaikki: KUVAVISAT, ehdokkaat: ehdokkaat.flatMap((e) => e ?? []) };
}

type MegaRivi = { id: string; slug: string; title: string; display_title: string | null };
async function megaEhdokas(r: MegaRivi): Promise<Ehdokas | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.from("mega_questions" as never).select("question_id, kuvavisa_id").eq("mega_quiz_id", r.id).order("sort_order", { ascending: true }).limit(1);
  const l = (data as unknown as { question_id: string | null; kuvavisa_id: string | null }[] | null)?.[0];
  let kysymys = "", kuva: Kuva | null = null, vaihtoehdot: Vaihtoehto[] = [];
  if (l?.question_id) {
    const { data: q } = await sb.from("questions").select("question_text, answers").eq("id", l.question_id).maybeSingle<{ question_text: string; answers: { text: string }[] | null }>();
    kysymys = q?.question_text ?? "";
    vaihtoehdot = (q?.answers ?? []).slice(0, 4).map((a) => ({ teksti: a.text }));
  } else if (l?.kuvavisa_id) {
    const { data: k } = await sb.from("kuvavisas").select("question, image_url, options").eq("id", l.kuvavisa_id).maybeSingle<{ question: string; image_url: string; options: string[] | null }>();
    kysymys = k?.question ?? "";
    kuva = k && { src: k.image_url, koko: true };
    vaihtoehdot = (k?.options ?? []).slice(0, 4).map((teksti) => ({ teksti }));
  }
  const n = (await megaMaarat(sb, [r.id])).get(r.id) ?? 0, nimi = r.display_title ?? r.title;
  return kysymys && vaihtoehdot.length > 1 && n ? {
    avain: `visa:${r.id}`, nimi, href: `/peli?mega=${encodeURIComponent(r.slug)}&aloita=1`, merkki: nimi, laskuri: `1/${n}`, tehtava: { laji: "valinta", kysymys, kuva, vaihtoehdot },
  } : null;
}
export async function megaRyhma(slug: string, m: Muisti): Promise<Ryhma> {
  const sb = getSupabase();
  const { data } = (await sb?.from("quizzes").select("id, slug, title, display_title").eq("game_mode" as unknown as "status", "mega").eq("status", "published").neq("slug", slug).order("created_at", { ascending: false }).limit(12)) ?? {};
  const rivit = (data ?? []) as unknown as MegaRivi[];
  const ehdokkaat = (await Promise.all(rivit.map((r) => m(`mega:${r.id}`, () => megaEhdokas(r))))).flatMap((e) => e ?? []);
  return { muoto: "megavisa", savy: "mega", otsikko: "Seuraava megavisa", kaikki: { href: "/megavisat", teksti: `Kaikki megavisat (${ehdokkaat.length + 1})` }, ehdokkaat };
}

/** Seuraavat vuodet, sitten edelliset ja vuosikymmen. nyt = "1994" tai "1990-luku". */
export async function aikamatkaRyhma(nyt: string): Promise<Ryhma> {
  const kaikki = (await haeVuodet()).map((v) => v.vuosi), luku = Number(nyt.slice(0, 4)), kymmen = nyt.endsWith("-luku");
  const vuosi = async (v: number): Promise<Ehdokas | null> => {
    const q = await vuodenKysymykset(v);
    return q && { avain: `aikamatka:${v}`, nimi: String(v), href: `${vuosiPolku(v)}?aloita=1`, merkki: `Vuosi ${v}`, laskuri: `1/${q.length}`, tehtava: { laji: "valinta", kysymys: q[0].question, vaihtoehdot: q[0].options.map((teksti) => ({ teksti })) } };
  };
  const vuosikymmeneen = async (alku: number): Promise<Ehdokas | null> => {
    const q = await vuosikymmenenKysymykset(alku), t = vuosikymmenTiedot(alku);
    return q && t && { avain: `aikamatka:${alku}-luku`, nimi: t.nimi, href: `${vuosikymmenPolku(alku)}?aloita=1`, merkki: t.nimi, laskuri: `1/${q.length}`, tehtava: { laji: "valinta", kysymys: q[0].question, asettelu: "ruudut", vaihtoehdot: q[0].options.map((teksti) => ({ teksti })) } };
  };
  const eteen = kaikki.filter((v) => (kymmen ? v >= luku : v > luku)), taakse = kaikki.filter((v) => v < luku).reverse();
  const jono = [...eteen.slice(0, 3).map(vuosi), ...taakse.slice(0, 2).map(vuosi), vuosikymmeneen(kymmen ? luku + 10 : vuosikymmen(luku)), ...eteen.slice(3, 7).map(vuosi), ...taakse.slice(2, 8).map(vuosi)];
  return { muoto: "aikamatka", savy: "aikamatka", otsikko: "Seuraava vuosi", kaikki: { href: "/aikamatka", teksti: `Kaikki vuodet (${kaikki.length})` }, ehdokkaat: (await Promise.all(jono)).flatMap((e) => e ?? []) };
}
