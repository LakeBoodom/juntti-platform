// AIKAMATKA: /aikamatka/<vuosi> ja /aikamatka/<alku>-luku (Heikki 7.12.2026).
//
// /aikamatka/1994 = vuoden visa (takaisin-vuoteen-1994) samalla pelinäkymällä kuin /visa/<slug>: aloitusnäkymä ja
// hakukoneelle näkyvä sisältö, ?aloita=1 (hubin Pelaa-nappi) vie suoraan 1. kysymykseen. Pelin alle palvelimella
// renderöity "Syntyneet vuonna 1994" -lista henkilösivuille (ei vuoden kohokohtia: ne paljastaisivat visan vastaukset).
// Hakutulosotsikko "Takaisin vuoteen 1994 – tietovisa vuoden tapahtumista | Tietoniekka" (konsepti §6).
//
// /aikamatka/1990-luku = vuosikymmensivu: H1 "Takaisin 1990-luvulle" ja vuosikymmenen vuodet hubin riveinä.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PeliPage, { generateMetadata as peliMetadata } from "../../peli/page";
import Crumbs from "@/components/tn20/Crumbs";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import HubHero from "@/components/tn20/korttirivi/HubHero";
import HubRivit, { type RiviKortti } from "@/components/tn20/korttirivi/KorttiRivi";
import { jakoMeta } from "@/lib/jakoMeta";
import { haeHakemisto } from "@/lib/henkilot";
import {
  AIKAMATKA_JULKAISTU, AIKAMATKA_POLKU, aikamatkaNakyvissa, haeVuodet, vuosiPolku, vuosiSlug, vuosikymmen, vuosikymmenPolku,
  vuosikymmenTiedot, vuosikymmenelle,
} from "@/lib/aikamatka";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ vuosi: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

/** "1994" → vuosi, "1990-luku" → vuosikymmen; muuten null. */
function tulkitse(osa: string): { vuosi: number } | { alku: number } | null {
  const v = /^(\d{4})$/.exec(osa);
  if (v) return { vuosi: Number(v[1]) };
  const k = /^(\d{3}0)-luku$/.exec(osa);
  if (k && vuosikymmenTiedot(Number(k[1]))) return { alku: Number(k[1]) };
  return null;
}

const eiIndeksia = AIKAMATKA_JULKAISTU ? {} : { robots: { index: false, follow: false } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = tulkitse((await params).vuosi);
  if (!t) return {};
  if ("alku" in t) {
    const title = `Takaisin ${vuosikymmenelle(t.alku)} – vuosien tietovisat | Tietoniekka`;
    const description = `${vuosikymmenTiedot(t.alku)!.kuvaus}. Valitse vuosi ja pelaa sen tapahtumista.`;
    const url = vuosikymmenPolku(t.alku);
    return {
      title: { absolute: title }, description, alternates: { canonical: url },
      ...jakoMeta({ title: `Takaisin ${vuosikymmenelle(t.alku)}`, description, url, kuva: "/og/sivu/aikamatka" }),
      ...eiIndeksia,
    };
  }
  const base = await peliMetadata({ searchParams: Promise.resolve({ visa: vuosiSlug(t.vuosi) }) });
  const url = vuosiPolku(t.vuosi);
  return {
    ...base,
    title: { absolute: `Takaisin vuoteen ${t.vuosi} – tietovisa vuoden tapahtumista | Tietoniekka` },
    alternates: { canonical: url },
    ...(base.openGraph ? { openGraph: { ...base.openGraph, url } } : {}),
    ...eiIndeksia,
  };
}

export default async function AikamatkaVuosi({ params, searchParams }: Props) {
  if (!aikamatkaNakyvissa()) notFound();
  const t = tulkitse((await params).vuosi);
  if (!t) notFound();
  if ("alku" in t) return <Vuosikymmen alku={t.alku} />;

  /* Pelisivulle vain visa + sallitut pelin parametrit (aloita, tulos, haaste, k, j …); toisen pelin parametrit pois. */
  const { mega: _m, kuvavisa: _k, quiz_id: _q, viikkovisa: _v, visa: _s, ...sp } = await searchParams;
  void _m; void _k; void _q; void _v; void _s;
  const peli = await PeliPage({ searchParams: Promise.resolve({ ...sp, visa: vuosiSlug(t.vuosi) }) });

  const syntyneet = (await haeHakemisto())
    .filter((r) => r.synt?.y === t.vuosi)
    .sort((a, b) => a.synt!.m - b.synt!.m || a.synt!.d - b.synt!.d);

  return (
    <>
      {peli}
      {syntyneet.length ? (
        <section className="tn-seo-related tn-seo-ssr" data-tn-entry="aikamatka:syntyneet">
          <div className="tn-seo-in">
            <h2>Syntyneet vuonna {t.vuosi}</h2>
            <ul>
              {syntyneet.map((r) => (
                <li key={r.href}>
                  <a href={r.href}>{r.name}</a>
                  <span> · {r.meta}</span>
                </li>
              ))}
            </ul>
            <a className="tn-seo-hub" href={AIKAMATKA_POLKU}>
              Aikamatka →
            </a>
          </div>
        </section>
      ) : null}
    </>
  );
}

async function Vuosikymmen({ alku }: { alku: number }) {
  const d = vuosikymmenTiedot(alku)!;
  const vuodet = (await haeVuodet()).filter((v) => vuosikymmen(v.vuosi) === alku);
  if (!vuodet.length) notFound();
  const rivit: RiviKortti[] = vuodet.map((v) => ({
    href: vuosiPolku(v.vuosi),
    kuva: null,
    kuvaton: String(v.vuosi),
    nimi: `Takaisin vuoteen ${v.vuosi}`,
    rivi: `${v.kysymyksia} kysymystä`,
  }));
  return (
    <PeliKehys iho="tumma">
      <Crumbs items={[{ label: "Aikamatka", href: AIKAMATKA_POLKU }, { label: d.nimi }]} />
      <main>
        <div className="hub">
          <HubHero nimi={`Takaisin ${vuosikymmenelle(alku)}`} intro={`${d.kuvaus}.`} />
          <HubRivit kortit={rivit} nimi={d.nimi} eager={4} />
        </div>
      </main>
    </PeliKehys>
  );
}
