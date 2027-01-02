// TUPLA TAI KUITTI — pelisivun server-loader (esikatselu 25.9.2026).
// Arpoo kymmenen kysymyksen sarjan siemenestä palvelimella ja antaa sen clientille.
//   /peli/tupla-tai-kuitti/sm-liiga            päivän sarja (sama kaikille tänään)
//   /peli/tupla-tai-kuitti/sm-liiga?sarja=x7k2 tietty sarja (uusi arvonta, haastelinkki)
// Esikatseluvaiheessa ei linkitetä mistään eikä indeksoida.

import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { esikatselu, tehtavalause } from "@/lib/esikatselu";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { helsinginPaiva } from "@/lib/aika";
import { teema as haeTeema } from "@/lib/tuplaTaiKuitti";
import { haeTuplaSarja } from "@/lib/tupla/sarja";
import TuplaClient from "./TuplaClient";
import "../tupla.css";
import { haeKysymysKoukku } from "@/lib/koukku";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ teema: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const t = haeTeema((await params).teema);
  /* og:url = jaettu haastelinkki (?sarja=), jotta kaveri saa saman sarjan (Heikki 23.10.2026). */
  const sp = await searchParams;
  return {
    title: t ? `Tupla tai kuitti – ${t.nimi} | Tietoniekka` : "Tupla tai kuitti | Tietoniekka",
    description: t?.kuvaus,
    // Sarjaparametrit (?sarja=) ovat saman sivun muunnelmia
    alternates: t ? { canonical: `/peli/tupla-tai-kuitti/${t.slug}` } : undefined,
    /* Esikatselukortti (v4 §4): "{teema} – kaikki tai ei mitään"; tulos on viestissä, ei kortissa. */
    ...jakoMeta({
      ...(t ? esikatselu({ nimi: t.nimi, muoto: "tupla", koukku: (await haeKysymysKoukku(t.koukku))?.kysymys }) : { title: "Tupla tai kuitti", description: tehtavalause("tupla") }),
      url: t ? jakoOsoite(`/peli/tupla-tai-kuitti/${t.slug}`, sp, ["sarja", "tulos", "syy", "oikein"]) : "/peli/tupla-tai-kuitti",
      kuva: t ? `/og/tupla/${t.slug}` : "/og/sivu/tupla-tai-kuitti",
    }),
  };
}

const SIEMEN = /^[a-z0-9-]{3,40}$/;

export default async function TuplaSivu({ params, searchParams }: Props) {
  const t = haeTeema((await params).teema);
  if (!t) notFound();
  const sp = await searchParams;
  const pyydetty = typeof sp.sarja === "string" && SIEMEN.test(sp.sarja) ? sp.sarja : null;
  const paiva = helsinginPaiva().iso;
  const siemen = pyydetty ?? `${t.slug}-${paiva}`;

  const sarja = await haeTuplaSarja(t, siemen, paiva);
  if (!sarja) notFound();

  const [, kk, pv] = paiva.split("-").map(Number);
  const kaverinOikein = pyydetty && typeof sp.oikein === "string" && /^(10|[0-9])$/.test(sp.oikein) ? Number(sp.oikein) : null;
  /* Vastaus edellisen pelin tuloksesta (?valinta=1–4), ei kaverin haastelinkistä. */
  const alkuValinta = pyydetty && sp.oikein === undefined && typeof sp.valinta === "string" && /^[1-4]$/.test(sp.valinta) ? Number(sp.valinta) - 1 : null;
  return (
    <>
      <JsonLd data={peliLd({ name: `Tupla tai kuitti – ${t.nimi}`, url: `/peli/tupla-tai-kuitti/${t.slug}`, description: t.kuvaus ?? "Tupla tai kuitti -pelimuoto Tietoniekassa." })} />
      {/* Haastetun polku (v4 §5): kaverin oikeat peräkkäin (?oikein=) vain saman sarjan linkissä. */}
      <TuplaClient teema={t} sarja={sarja} siemen={siemen} paivanSarja={!pyydetty} paivays={`${pv}.${kk}.`} kaverinOikein={kaverinOikein} alkuValinta={alkuValinta} seuraavaPeli={<SeuraavaPeli peli={`tupla:${t.slug}`} />} jatko={<PelinJalkeen peli={`tupla:${t.slug}`} />} />
    </>
  );
}
