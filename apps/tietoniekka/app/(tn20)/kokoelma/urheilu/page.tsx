// URHEILU (/kokoelma/urheilu) kokoelmarungolla 3 (Heikki 25.12.2026). Sisältö lib/kokoelmat/runko3/urheilu.ts,
// visat osioihin quizzes.section_tags-tagista.
import type { Metadata } from "next";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import { URHEILU3 } from "@/lib/kokoelmat/runko3/urheilu";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("urheilu");
  const title = pc?.seo_title ?? "Urheilu — Formula 1, ralli, golf, tennis ja urheiluhistoria";
  const description =
    pc?.seo_description ??
    "Kaasua, mailoja ja mitaleita: viisi lajilohkoa, joissa testataan sekä kuningasluokan tieto että suomalaisten suuret hetket. Jääkiekolla ja jalkapallolla on omat teemasivunsa.";
  const canonical = `${SITE_URL}/kokoelma/urheilu`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/urheilu" }) };
}

export default function UrheiluLanding({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={URHEILU3} searchParams={searchParams} />;
}
