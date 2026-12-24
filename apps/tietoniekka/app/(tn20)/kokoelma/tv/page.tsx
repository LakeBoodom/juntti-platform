// TV JA SUORATOISTO kokoelmarungolla 3 (24.12.2026). Sisältö asetuksesta lib/kokoelmat/runko3/tv.ts, visat ja osiot
// lib/kokoelmat/tv.ts:stä.
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { TV3 } from "@/lib/kokoelmat/runko3/tv";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("tv");
  const title = pc?.seo_title ?? "TV ja suoratoisto — sarjavisat";
  const description = pc?.seo_description ?? "Tietovisat sarjoista joita katsottiin liian myöhään ja muistetaan liian hyvin.";
  const canonical = `${SITE_URL}/kokoelma/tv`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/tv" }) };
}

export default function TvLanding({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={TV3} searchParams={searchParams} />;
}
