// VAALIT JA POLITIIKKA (/kokoelma/vaalit) kokoelmarungolla 3 (Heikki 24.12.2026). Sisältö lib/kokoelmat/runko3/vaalit.ts,
// visat ja henkilöt lib/vaalit/data.ts. ISR 1 h: lähtölaskenta vaihtuu keskiyöllä.
import type { Metadata } from "next";
import Runko3Sivu, { type SivunParametrit } from "@/components/tn20/runko3/Runko3Sivu";
import { jakoMeta } from "@/lib/jakoMeta";
import { VAALIT3 } from "@/lib/kokoelmat/runko3/vaalit";
import { VAALIPAIVA } from "@/lib/vaalit/data";

export const revalidate = 3600;

const POLKU = "/kokoelma/vaalit";
const OTSIKKO = "Vaalit ja politiikka – tietovisat ja pelit eduskunnasta | Tietoniekka";
/* Hakukonekuvaus (Heikki 20.11.2026): sama linja kuin heron ingressi, ei kysymystä eikä vanhenevia lukuja;
   vaalipäivä tulee VAALIPAIVA-vakiosta, joten se pysyy laskurin kanssa samana. */
const KUVAUS = `Eduskuntavaalit, puoluejohtajat, pääministerit ja presidentit Ståhlbergista Stubbiin: Suomen politiikan visat ja pelit. Laskuri eduskuntavaaleihin ${VAALIPAIVA.d}.${VAALIPAIVA.m}.${VAALIPAIVA.y}.`;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: OTSIKKO,
    description: KUVAUS,
    alternates: { canonical: POLKU },
    ...jakoMeta({ title: "Vaalit ja politiikka", description: KUVAUS, url: POLKU, kuva: "/og/kokoelma/vaalit" }),
  };
}

export default function VaalitLanding({ searchParams }: { searchParams: SivunParametrit }) {
  return <Runko3Sivu asetus={VAALIT3} searchParams={searchParams} />;
}
