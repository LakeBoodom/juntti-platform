// TIEDE JA TEKNOLOGIA kokoelmarungolla 3 (24.12.2026). Sisältö asetuksesta lib/kokoelmat/runko3/tiede.ts, visat ja osiot
// lib/kokoelmat/tiede.ts:stä.
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { TIEDE3 } from "@/lib/kokoelmat/runko3/tiede";

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export const metadata: Metadata = {
  title: "Tiede ja teknologia — tietovisat",
  description:
    "20 tietovisaa kehosta avaruuteen: aivot, genetiikka, aurinkokunta, dinosaurukset, keksinnöt ja tiedemyytit. Ilmaisia visoja ilman kirjautumista.",
  alternates: { canonical: `${SITE_URL}/kokoelma/tiede` },
  ...jakoMeta({
    url: `${SITE_URL}/kokoelma/tiede`,
    title: "Tiede ja teknologia — tietovisat",
    description: "Maailma on kummallisempi kuin luulet. Visat kehosta avaruuteen.",
    kuva: "/og/kokoelma/tiede",
  }),
};

export default function TiedeLanding({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={TIEDE3} searchParams={searchParams} />;
}
