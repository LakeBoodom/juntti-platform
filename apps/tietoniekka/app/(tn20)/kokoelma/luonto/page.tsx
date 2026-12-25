// LUONTO (/kokoelma/luonto) kokoelmarungolla 3 (Heikki 25.12.2026). Sisältö lib/kokoelmat/runko3/luonto.ts.
// luonto2.css on yhä visasivun käytössä (VisaAla, VisaPromot), ei tämän sivun.
import type { Metadata } from "next";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import { luonto3 } from "@/lib/kokoelmat/runko3/luonto";

export const revalidate = 300;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("luonto");
  const title = pc?.seo_title ?? "Suomen luonto — eläimet, kasvit ja ilmiöt";
  const description = pc?.seo_description ?? "Tietovisat suurpedoista lintuihin, soista revontuliin. Tunnetko lähimetsäsi?";
  const canonical = `${SITE_URL}/kokoelma/luonto`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/luonto" }) };
}

export default function LuontoSivu({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={luonto3} searchParams={searchParams} />;
}
