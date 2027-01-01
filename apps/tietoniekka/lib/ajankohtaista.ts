// AJANKOHTAISTA (pelimuotojen vaihe 4, 31.12.2026): mitä aiheita Tietopelit-hubin kärki ja luettelosivut nostavat. Ei uutta taulua:
// kausikalenteri on Pinnalla nyt -taulu `countdowns` (ylläpidossa Countdownit). Järjestys:
// 1. käsinnosto: rivillä on alku- ja loppupäivä ja tagina kokoelman slug (esim. "euroviisut"),
// 2. kalenterin tapahtuma, jonka kokoelma on tässä tiedostossa (TAPAHTUMAT), 3. koodissa oleva kausi (joulu),
// 4. uusimpien visojen kokoelmat. Kärki ei siis ole koskaan tyhjä.
import { JOULUKAUSI, JOULUPELIT_JULKAISTU } from "@/lib/jouluJulkaisu";
import { kaudella } from "@/lib/kausi";
import { KOKOELMA_KORTIT, kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import { kerranPaivassa } from "@/lib/paivavalimuisti";
import { getSiteId } from "@/lib/queries";
import { getSupabase } from "@/lib/supabase";
import { paivaIndeksi as paivia } from "@/lib/tahdet/yhteiset";

export type Ajankohtainen = {
  /** Kokoelman slug: sama aihe Kumpi?-, Yhdistä- ja Järjestä-peleissä. */
  kokoelma: string;
  otsikko: string;
  /** false = uusin aihe, ei tapahtumaa. */
  nyt: boolean;
};

/** Kalenterin tapahtuma → kokoelma. Vuosittainen rivi (kuukausi ja päivä) on ajankohtainen `ennen` päivää ennen ja `jalkeen` päivää
 *  jälkeen. Jos rivillä on alku- ja loppupäivä, ne ratkaisevat. */
const TAPAHTUMAT: { alku: string; kokoelma: string; ennen: number; jalkeen: number }[] = [
  { alku: "euroviisu", kokoelma: "euroviisut", ennen: 14, jalkeen: 1 },
  { alku: "mm-kisat", kokoelma: "jaakiekko", ennen: 7, jalkeen: 30 },
  { alku: "mm-futis", kokoelma: "jalkapallo", ennen: 7, jalkeen: 1 },
  { alku: "festarikesa", kokoelma: "musiikki", ennen: 0, jalkeen: 0 },
  { alku: "vappu", kokoelma: "juhlat", ennen: 14, jalkeen: 1 },
  { alku: "juhannus", kokoelma: "juhlat", ennen: 14, jalkeen: 1 },
];
const KAUDET = JOULUPELIT_JULKAISTU ? [{ kokoelma: "juhlat", otsikko: "Joulu ja uusivuosi", kausi: JOULUKAUSI }] : [];
/** Viimeinen vara, jos kanta ei vastaa. */
const VARA = ["jaakiekko", "elokuvat", "musiikki"];

type Tapahtuma = { slug: string; month: number; day: number; starts_on: string | null; ends_on: string | null; tag: string | null };

const auki = (slug: string | null) => !!slug && KOKOELMA_KORTIT.some((k) => k.slug === slug && k.avoin !== false);
const nimi = (slug: string) => kokoelmaKortti(slug)?.nimi ?? slug;

/** Vuosittaisen päivän lähin esiintymä: päivien erotus tästä päivästä (miinus = jo ollut). */
function erotus(iso: string, kk: number, pv: number): number {
  const vuosi = Number(iso.slice(0, 4));
  const p = (n: number) => String(n).padStart(2, "0");
  return [vuosi - 1, vuosi, vuosi + 1].map((v) => paivia(`${v}-${p(kk)}-${p(pv)}`) - paivia(iso)).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
}

const valilla = (r: Tapahtuma, iso: string) => !!r.starts_on && iso >= r.starts_on && iso <= (r.ends_on ?? r.starts_on);
const onKasinnosto = (r: Tapahtuma) => !!r.tag && !!r.starts_on && !!r.ends_on && auki(r.tag);
/** Ylläpidossa käsin nostetut kokoelmat tälle päivälle. */
const kasinnostetut = (rivit: Tapahtuma[], iso: string) => rivit.flatMap((r) => (onKasinnosto(r) && valilla(r, iso) ? [r.tag!] : []));

/** Kalenterin rivit tälle päivälle, käsinnostot ensin. */
export function kalenterinAiheet(rivit: Tapahtuma[], iso: string): string[] {
  const muut: { kokoelma: string; ero: number }[] = [];
  for (const r of rivit) {
    if (onKasinnosto(r)) continue;
    const t = TAPAHTUMAT.find((x) => r.slug.startsWith(x.alku));
    if (!t || !auki(t.kokoelma)) continue;
    const ero = r.starts_on ? paivia(r.starts_on) - paivia(iso) : erotus(iso, r.month, r.day);
    if (r.starts_on ? valilla(r, iso) : ero <= t.ennen && -ero <= t.jalkeen) muut.push({ kokoelma: t.kokoelma, ero: Math.abs(ero) });
  }
  return [...kasinnostetut(rivit, iso), ...muut.sort((a, b) => a.ero - b.ero).map((m) => m.kokoelma)];
}

/** Kokoelmat, joihin on viimeksi julkaistu visoja, uusin ensin. */
async function uusimmat(siteId: string): Promise<string[]> {
  const { data } = (await getSupabase()?.from("quizzes").select("collection").eq("site_id", siteId).eq("status", "published").not("published_at", "is", null).order("published_at", { ascending: false }).limit(120)) ?? { data: null };
  return [...new Set(((data ?? []) as { collection: string | null }[]).map((r) => r.collection))].filter((s): s is string => auki(s));
}

const haeKannasta = (iso: string) => kerranPaivassa(["ajankohtaista-v2", iso], async () => {
  const siteId = await getSiteId();
  const { data } = (siteId && (await getSupabase()?.from("countdowns").select("slug, month, day, starts_on, ends_on, tag").eq("site_id", siteId))) || { data: null };
  const rivit = data as Tapahtuma[] | null;
  return siteId && rivit ? { kasin: kasinnostetut(rivit, iso), kalenteri: kalenterinAiheet(rivit, iso), uusimmat: await uusimmat(siteId) } : null;
});
/** Päivän käsinnostot ilman kalenterin tapahtumia (kokoelmabanneri, jolla on omat ajankohtaisikkunat). */
export const kasinnostot = async (iso: string): Promise<string[]> => (await haeKannasta(iso))?.kasin ?? [];

/** Päivän aiheet tärkeysjärjestyksessä: ensin ajankohtaiset, sitten uusimmat. Sama kokoelma vain kerran. */
export async function ajankohtaiset(iso: string): Promise<Ajankohtainen[]> {
  const kannasta = await haeKannasta(iso);
  const kaudet = KAUDET.filter((k) => kaudella(k.kausi, iso));
  const otsikko = (slug: string) => kaudet.find((k) => k.kokoelma === slug)?.otsikko ?? nimi(slug);
  const lista = [
    ...[...(kannasta?.kalenteri ?? []), ...kaudet.map((k) => k.kokoelma)].map((kokoelma) => ({ kokoelma, otsikko: otsikko(kokoelma), nyt: true })),
    ...[...(kannasta?.uusimmat ?? []), ...VARA].map((kokoelma) => ({ kokoelma, otsikko: nimi(kokoelma), nyt: false })),
  ];
  return lista.filter((a, i) => lista.findIndex((b) => b.kokoelma === a.kokoelma) === i);
}
