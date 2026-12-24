// JUHLAT JA PYHÄT (/kokoelma/juhlat) kokoelmarungolla 3 (Heikki 24.12.2026). Kaudet, koukut ja sisäänheitot
// lib/kokoelmat/runko3/juhlat.ts, juhlat ja niiden päivät lib/juhlat.ts. ISR 1 h: kausi ja laskuri vaihtuvat keskiyöllä.
import type { Metadata } from "next";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { jakoMeta } from "@/lib/jakoMeta";
import { JUHLAT_SIVU } from "@/lib/juhlat";
import { juhlat3 } from "@/lib/kokoelmat/runko3/juhlat";

export const revalidate = 3600;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export const metadata: Metadata = {
  title: "Juhlat — tietovisat vuoden juhliin ja perinteisiin",
  description:
    "Tietovisat halloweenista jouluun ja vappuun: juhlien historia, perinteet ja herkut. Ilmaisia visoja ilman kirjautumista.",
  alternates: { canonical: `${SITE_URL}${JUHLAT_SIVU}` },
  ...jakoMeta({
    url: `${SITE_URL}${JUHLAT_SIVU}`,
    title: "Juhlat — tietovisat vuoden juhliin",
    description: "Visat vuoden juhliin ja perinteisiin.",
    kuva: "/og/kokoelma/juhlat",
  }),
};

export default function JuhlatLanding({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={juhlat3} searchParams={searchParams} />;
}
