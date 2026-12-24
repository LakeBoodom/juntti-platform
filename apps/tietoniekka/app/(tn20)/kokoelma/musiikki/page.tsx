// MUSIIKKI kokoelmarungolla 3 (24.12.2026). Sisältö asetuksesta lib/kokoelmat/runko3/musiikki.ts, visat ja osiot
// lib/kokoelmat/musiikki.ts:stä.
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { MUSIIKKI3 } from "@/lib/kokoelmat/runko3/musiikki";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("musiikki");
  const title = pc?.seo_title ?? "Musiikki ja artistit — tietovisat";
  const description =
    pc?.seo_description ??
    "Artistivisat suomirapista stadionien supertähtiin — testaa kuinka tarkasti kuuntelet.";
  const canonical = `${SITE_URL}/kokoelma/musiikki`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/musiikki" }) };
}

export default function MusiikkiLanding({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={MUSIIKKI3} searchParams={searchParams} />;
}
