// ELOKUVAT yhteisellä rungolla (TOTEUTUSBRIEF "Kokoelmasivun runko ja pelikehys", vaihe 3, 19.10.2026).
// Sisältö ja ilme tulevat asetuksesta lib/kokoelmat/elokuvat.ts, visat osioihin quizzes.section_tags-
// tagista. Vanha sivukohtainen toteutus (CD "TN Elokuvat -teemasivu" 15.8.2026) poistettu.
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Runko3Sivu, { type Runko3Haku } from "@/components/tn20/runko3/Runko3Sivu";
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

/* Kokoelmarunko 3 (aalto 1, 24.12.2026): sisältö asetuksesta lib/kokoelmat/runko3/elokuvat.ts. */
export default function ElokuvatLanding({ searchParams }: { searchParams: Runko3Haku }) {
  return <Runko3Sivu asetus={ELOKUVAT3} searchParams={searchParams} />;
}
