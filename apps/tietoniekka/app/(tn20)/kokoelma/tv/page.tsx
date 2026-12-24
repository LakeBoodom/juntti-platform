// TV JA SUORATOISTO — ensimmäinen kokoelmasivu yhteisellä rungolla (TOTEUTUSBRIEF "Kokoelmasivun runko
// ja pelikehys", vaihe 1, 19.10.2026). Sisältö ja ilme tulevat asetuksesta lib/kokoelmat/tv.ts, visat
// osioihin quizzes.section_tags-tagista. Vanha sivukohtainen toteutus (CD 19.8.2026) poistettu.
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Runko3Sivu, { type Runko3Haku } from "@/components/tn20/runko3/Runko3Sivu";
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

/* Kokoelmarunko 3 (aalto 1, 24.12.2026): sisältö asetuksesta lib/kokoelmat/runko3/tv.ts. */
export default function TvLanding({ searchParams }: { searchParams: Runko3Haku }) {
  return <Runko3Sivu asetus={TV3} searchParams={searchParams} />;
}
