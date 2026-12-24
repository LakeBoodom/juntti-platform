// MUSIIKKI yhteisellä rungolla (TOTEUTUSBRIEF "Kokoelmasivun runko ja pelikehys", vaihe 3, 19.10.2026).
// Sisältö ja ilme tulevat asetuksesta lib/kokoelmat/musiikki.ts, visat osioihin quizzes.section_tags-
// tagista. Vanha sivukohtainen toteutus (CD "TN Musiikki -teemasivu" 19.8.2026) poistettu.
import "../../runko.css";
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import KokoelmaRunko from "@/components/tn20/runko/KokoelmaRunko";
import { haeRunkoData } from "@/lib/kokoelmat/data";
import { MUSIIKKI } from "@/lib/kokoelmat/musiikki";
import KokoelmaRunko3 from "@/components/tn20/runko3/KokoelmaRunko3";
import { haeRunko3 } from "@/lib/kokoelmat/runko3/data";
import { MUSIIKKI3 } from "@/lib/kokoelmat/runko3/musiikki";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("musiikki");
  const title = pc?.seo_title ?? "Musiikki ja artistit — tietovisat";
  const description =
    pc?.seo_description ??
    "Artistivisat suomirapista stadionien supertähtiin — testaa kuinka tarkasti kuuntelet.";
  const canonical = `${SITE_URL}/kokoelma/musiikki`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/musiikki" }) };
}

const TUOTANTO = process.env.VERCEL_ENV === "production";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function MusiikkiLanding({ searchParams }: Props) {
  /* Vain esikatselussa: ?promot=aikamatka,kerrostalokyttaaja,kelikamera pakottaa mainospaikat. Tuotannossa parametria ei
     lueta, joten sivu pysyy staattisena. */
  const promot = TUOTANTO ? undefined : (await searchParams).promot;
  /* Kokoelmarunko 3 (Heikki hyväksyi julkaisun 24.12.2026). Vanha runko on varalla, jos sisäänheittovisaa ei löydy. */
  const d3 = await haeRunko3(MUSIIKKI3, typeof promot === "string" ? promot.split(",") : undefined);
  if (d3) return <KokoelmaRunko3 d={d3} />;
  const d = await haeRunkoData(MUSIIKKI);
  if (!d) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;
  return <KokoelmaRunko d={d} />;
}
