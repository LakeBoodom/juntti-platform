// MAANTIETO (/kokoelma/matkakohteet) kokoelmarungolla 3 (24.12.2026). Sisältö asetuksesta lib/kokoelmat/runko3/maantieto.ts,
// visat ja osiot lib/kokoelmat/matkakohteet.ts:stä (quizzes.section_tags). Kokoelma-arvo kannassa on 'matkakohteet' → URL säilyy.
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { MAANTIETO3 } from "@/lib/kokoelmat/runko3/maantieto";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("matkakohteet");
  const title = pc?.seo_title ?? "Maantieto — Maailman ääriltä kotia kohti";
  const description =
    pc?.seo_description ??
    "Tietovisoja vuorista, meristä, joista, saarista ja kaupungeista — myös niistä, jotka luulet tuntevasi.";
  const canonical = `${SITE_URL}/kokoelma/matkakohteet`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/matkakohteet" }) };
}

export default function MaantietoSivu({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={MAANTIETO3} searchParams={searchParams} />;
}
