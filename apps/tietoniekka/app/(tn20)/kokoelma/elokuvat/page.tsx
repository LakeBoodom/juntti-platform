// ELOKUVAT kokoelmarungolla 3 (24.12.2026). Sisältö asetuksesta lib/kokoelmat/runko3/elokuvat.ts, visat ja osiot
// lib/kokoelmat/elokuvat.ts:stä.
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { ELOKUVAT3 } from "@/lib/kokoelmat/runko3/elokuvat";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("elokuvat");
  const title = pc?.seo_title ?? "Elokuvat — tietovisat valkokankaalta";
  const description =
    pc?.seo_description ??
    "Tietovisat blockbustereista, kotimaisista klassikoista ja elokuva-alan legendoista.";
  const canonical = `${SITE_URL}/kokoelma/elokuvat`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/elokuvat" }) };
}

export default function ElokuvatLanding({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={ELOKUVAT3} searchParams={searchParams} />;
}
