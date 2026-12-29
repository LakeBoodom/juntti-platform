// KUMPI? · KOLME ELÄMÄÄ — Päivän Kumpi? /kumpi/paivan: sama 15 parin peli kaikille koko Helsingin kalenteripäivän
// (siemen = päivämäärä, aiheena Yleisvisa). Tulos säilyy selaimessa, ja saman päivän uusi käynti näyttää sen.
import type { Metadata } from "next";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { helsinginPaiva } from "@/lib/aika";
import { PAIVAN_AIHE } from "@/lib/kumpi/sivu";
import PelinSivu from "@/components/tn20/kumpi/PelinSivu";

export const dynamic = "force-dynamic";

const POLKU = "/kumpi/paivan";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return {
    title: "Päivän Kumpi?",
    description: "Päivän Kumpi?: 15 paria, kolme elämää ja sama peli kaikille. Uusi peli joka päivä.",
    alternates: { canonical: POLKU },
    ...jakoMeta({
      title: "Päivän Kumpi?",
      description: "15 paria, kolme elämää ja sama peli kaikille. Uusi peli joka päivä.",
      url: jakoOsoite(POLKU, await searchParams, ["oikein"]),
      kuva: "/og/kumpi/paivan",
    }),
  };
}

export default function PaivanKumpi() {
  return <PelinSivu aihe={PAIVAN_AIHE} pvm={helsinginPaiva().iso} />;
}
