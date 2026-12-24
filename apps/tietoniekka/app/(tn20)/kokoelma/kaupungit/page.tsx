// SUOMEN KAUPUNGIT (/kokoelma/kaupungit) kokoelmarungolla 3 (Heikki 24.12.2026). Sisältö lib/kokoelmat/runko3/kaupungit.ts,
// visat osioihin quizzes.section_tags-tagista.
import type { Metadata } from "next";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { jakoMeta } from "@/lib/jakoMeta";
import { KAUPUNGIT3 } from "@/lib/kokoelmat/runko3/kaupungit";
import { getPageContent } from "@/lib/pageContent";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("kaupungit");
  const title = pc?.seo_title ?? "Suomen kaupungit — matkusta halki Suomen tietovisoina";
  const description =
    pc?.seo_description ?? "Oma visa joka kaupungille Hangosta Lapin tuntureille. Kuinka hyvin tunnet Suomen kaupungit?";
  const canonical = `${SITE_URL}/kokoelma/kaupungit`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/kaupungit" }) };
}

export default function KaupungitLanding({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={KAUPUNGIT3} searchParams={searchParams} />;
}
