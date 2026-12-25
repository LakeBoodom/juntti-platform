// JALKAPALLO (/kokoelma/jalkapallo) kokoelmarungolla 3 (Heikki 25.12.2026). Sisältö lib/kokoelmat/runko3/jalkapallo.ts,
// visat osioihin quizzes.section_tags-tagista.
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { JALKAPALLO3 } from "@/lib/kokoelmat/runko3/jalkapallo";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("jalkapallo");
  const title = pc?.seo_title ?? "Jalkapallo — Valioliiga, suurseurat ja Mestarien liiga tietovisoina";
  const description =
    pc?.seo_description ??
    "Kaikki jalkapallosta: 20 Valioliigan seuravisaa, Euroopan suurseurat ja Mestarien liigan ikuiset illat — sekä suomalaiset eurokentillä.";
  const canonical = `${SITE_URL}/kokoelma/jalkapallo`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/jalkapallo" }) };
}

export default function JalkapalloLanding({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={JALKAPALLO3} searchParams={searchParams} />;
}
