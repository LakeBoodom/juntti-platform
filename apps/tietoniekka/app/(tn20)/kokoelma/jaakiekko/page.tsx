// JÄÄKIEKKO (/kokoelma/jaakiekko) kokoelmarungolla 3 (Heikki 25.12.2026). Sisältö lib/kokoelmat/runko3/jaakiekko.ts,
// visat osioihin quizzes.section_tags-tagista.
import type { Metadata } from "next";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import { JAAKIEKKO3 } from "@/lib/kokoelmat/runko3/jaakiekko";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("jaakiekko");
  const title = pc?.seo_title ?? "Jääkiekko — Liiga, Leijonat ja NHL tietovisoina";
  const description =
    pc?.seo_description ??
    "Kaikki jääkiekosta: Liigan seuravisat ja derbyt, Leijonien kultavuodet ja suomalaisten NHL-historia.";
  const canonical = `${SITE_URL}/kokoelma/jaakiekko`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/jaakiekko" }) };
}

export default function JaakiekkoLanding({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={JAAKIEKKO3} searchParams={searchParams} />;
}
