// ÄÄNIVISA /aanivisa/<ryhmä> (brief §2.3, 8.10.2026): viikon visa (intro → 10 ääntä → tulos).
// Ei arkistoa eikä vaikeustasoparametria. Viikkosetti vaihtuu maanantaina → ISR 10 min riittää.
// Tuotannossa ryhmä näkyy vasta, kun sillä on ≥ 10 aktiivista ääntä (muuten 404); previewssä myös
// active=false-äänet (lib/aanivisat/data.ts esikatselu()).
import "../../aanivisa.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AanivisaClient from "@/components/tn20/aanivisa/AanivisaClient";
import { aanivisaHref, ryhmaPolusta, AANI_RYHMAT, AANIVISA_KYSYMYKSIA } from "@/lib/aanivisat";
import { esikatselu, haeAaniviikko } from "@/lib/aanivisat/data";
import { jakoMeta } from "@/lib/jakoMeta";
import { esikatselu as esikatselukortti } from "@/lib/esikatselu";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export const revalidate = 600;

export function generateStaticParams() {
  return AANI_RYHMAT.map((r) => ({ ryhma: r.polku }));
}

type Props = { params: Promise<{ ryhma: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = ryhmaPolusta((await params).ryhma);
  if (!r) return {};
  const title = `${r.otsikko} – viikon äänivisa`;
  // Kuvaus ilman lajinimiä (brief §2.3).
  const description = `${r.kuvaus} Viikon äänivisa, uudet äänet joka maanantai.`;
  return {
    title: { absolute: `${title} | Tietoniekka` },
    description,
    alternates: { canonical: aanivisaHref(r) },
    ...(esikatselu() ? { robots: { index: false, follow: false } } : {}),
    /* Esikatselukortti (Jakotekstit v4 §4): "{ryhmä} – äänivisa", "Kuuntele ja tunnista kymmenen ääntä." */
    ...jakoMeta({ ...esikatselukortti({ nimi: r.otsikko, muoto: "aanivisa", n: AANIVISA_KYSYMYKSIA, koukku: r.koukku }), url: aanivisaHref(r), kuva: `/og/aanivisa/${r.polku}` }),
  };
}

export default async function AanivisaSivu({ params }: Props) {
  const r = ryhmaPolusta((await params).ryhma);
  if (!r) notFound();
  const viikko = await haeAaniviikko(r);
  if (!viikko || viikko.kysymykset.length === 0) notFound();
  return <AanivisaClient viikko={viikko} seuraavaPeli={<SeuraavaPeli peli={`aanivisa:${r.polku}`} />} jatko={<PelinJalkeen peli={`aanivisa:${r.polku}`} />} sivu={aanivisaHref(r)} />;
}
