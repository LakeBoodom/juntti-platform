// NOSTALGIA kokoelmarungolla 3 (24.12.2026). Sisältö asetuksesta lib/kokoelmat/runko3/nostalgia.ts, visat ja osiot
// lib/kokoelmat/nostalgia.ts:stä. Tuotannossa 404, kunnes Heikki julkaisee (lib/nostalgiaJulkaisu.ts).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakoMeta } from "@/lib/jakoMeta";
import { nostalgiaNakyvissa } from "@/lib/nostalgiaJulkaisu";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { NOSTALGIA3 } from "@/lib/kokoelmat/runko3/nostalgia";

export const revalidate = 300;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";
const esikatselu = () => process.env.VERCEL_ENV !== "production";

const SEO_TITLE = "Nostalgia – Muistojen Suomi, tietovisat ja pelit";
const KUVAUS = "Muistatko 80- ja 90-luvun Suomen? Tietovisoja vanhoista tv-sarjoista, mainoksista, herkuista, musiikista ja kadonneesta arjesta.";

export async function generateMetadata(): Promise<Metadata> {
  const canonical = `${SITE_URL}/kokoelma/nostalgia`;
  return {
    title: { absolute: SEO_TITLE },
    description: KUVAUS,
    alternates: { canonical },
    robots: esikatselu() ? { index: false } : undefined,
    ...jakoMeta({ title: SEO_TITLE, description: KUVAUS, url: canonical, kuva: "/og-image.png" }),
  };
}

export default function NostalgiaSivu({ searchParams }: { searchParams: SivunParametrit }) {
  if (!nostalgiaNakyvissa()) notFound();
  return <Runko3Sivu asetus={NOSTALGIA3} searchParams={searchParams} />;
}
