// EUROVIISUT (/kokoelma/euroviisut) kokoelmarungolla 3 (Heikki 25.12.2026). Sisältö lib/kokoelmat/runko3/euroviisut.ts.
// Tuotannossa 404, kunnes julkaistuja visoja on ≥ 3; esikatselussa näkyy aina.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { jakoMeta } from "@/lib/jakoMeta";
import { EUROVIISUT } from "@/lib/kokoelmat/euroviisut";
import { esikatselu, euroviisutTila } from "@/lib/kokoelmat/luonnokset";
import { euroviisut3 } from "@/lib/kokoelmat/runko3/euroviisut";

export const revalidate = 300;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const title = "Euroviisut – tietovisat Suomen viisutaipaleesta ja UMK:sta";
  const canonical = `${SITE_URL}/kokoelma/euroviisut`;
  return {
    title,
    description: EUROVIISUT.ingress,
    alternates: { canonical },
    robots: esikatselu() ? { index: false } : undefined,
    ...jakoMeta({ title, description: EUROVIISUT.ingress, url: canonical, kuva: "/og-image.png" }),
  };
}

export default async function EuroviisutSivu({ searchParams }: { searchParams: SivunParametrit }) {
  if (!(await euroviisutTila()).auki) notFound();
  return <Runko3Sivu asetus={euroviisut3} searchParams={searchParams} />;
}
