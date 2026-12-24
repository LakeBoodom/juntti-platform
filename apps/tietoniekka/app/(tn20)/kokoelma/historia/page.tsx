// HISTORIA kokoelmarungolla 3 (24.12.2026). Sisältö asetuksesta lib/kokoelmat/runko3/historia.ts, visat ja osiot
// lib/kokoelmat/historia.ts:stä.
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { HISTORIA3 } from "@/lib/kokoelmat/runko3/historia";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("historia");
  const title = pc?.seo_title ?? "Suomen historia — aikajana ja tietovisat";
  const description =
    pc?.seo_description ??
    "Kivikaudesta nykypäivään. Jokainen aikakausi on oma visansa — pelaa järjestyksessä tai poimi jakso, joka kiinnostaa.";
  const canonical = `${SITE_URL}/kokoelma/historia`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/historia" }) };
}

export default function HistoriaLanding({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={HISTORIA3} searchParams={searchParams} />;
}
