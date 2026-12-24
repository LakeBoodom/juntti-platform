// KULTTUURI yhteisellä rungolla (TOTEUTUSBRIEF "Kokoelmasivun runko ja pelikehys", vaihe 3, 19.10.2026).
// Sisältö ja ilme tulevat asetuksesta lib/kokoelmat/kulttuuri.ts, visat osioihin quizzes.section_tags-
// tagista. Vanha sivukohtainen toteutus (CD "Tietoniekka - Kulttuuri", suodatinchipit) poistettu;
// vanhat ?suodata=-linkit ohjataan middlewaressa osion ankkuriin.
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Runko3Sivu, { type Runko3Haku } from "@/components/tn20/runko3/Runko3Sivu";
import { KULTTUURI3 } from "@/lib/kokoelmat/runko3/kulttuuri";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("kulttuuri");
  const title = pc?.seo_title ?? "Kulttuuri — Suomen tarinat, tekijät ja klassikot";
  const description =
    pc?.seo_description ??
    "Tietovisat taiteesta, musiikista, kirjallisuudesta, designista ja suomalaisista ilmiöistä.";
  const canonical = `${SITE_URL}/kokoelma/kulttuuri`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/kulttuuri" }) };
}

/* Kokoelmarunko 3 (aalto 1, 24.12.2026): sisältö asetuksesta lib/kokoelmat/runko3/kulttuuri.ts. */
export default function KulttuuriLanding({ searchParams }: { searchParams: Runko3Haku }) {
  return <Runko3Sivu asetus={KULTTUURI3} searchParams={searchParams} />;
}
