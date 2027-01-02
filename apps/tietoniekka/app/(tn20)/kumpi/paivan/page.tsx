// KUMPI? 2.0 vaihe 2 — Päivän Kumpi? /kumpi/paivan (Heikki 17.11.2026). Sama kymmenen kysymyksen kierros kaikille koko
// Helsingin kalenteripäivän: siemen = päivämäärä, teema Yleistieto. Tulos säilyy selaimessa, ja saman päivän uusi käynti
// näyttää tuloksen (KumpiKierros, lib/kumpi/tallennus.ts).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { helsinginPaiva } from "@/lib/aika";
import { arvoPaivan, paivanSiemen, PELITAPOJEN_TEEMA } from "@/lib/kumpi/sivu";
import KumpiKierros from "@/components/tn20/kumpi/KumpiKierros";
import "@/components/tn20/kumpi/kumpi.css";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export const dynamic = "force-dynamic";

const POLKU = "/kumpi/paivan";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return {
    title: "Päivän Kumpi?",
    description: "Päivän Kumpi?: kymmenen kysymystä, kaksi vaihtoehtoa, vain toinen on oikein. Sama kierros kaikille, uusi joka päivä.",
    alternates: { canonical: POLKU },
    ...jakoMeta({
      title: "Päivän Kumpi?",
      description: "Kaksi vaihtoehtoa, vain toinen on oikein. Uusi kierros joka päivä.",
      url: jakoOsoite(POLKU, await searchParams, ["oikein"]),
      kuva: "/og/kumpi/paivan",
    }),
  };
}

export default async function PaivanKumpi({ searchParams }: Props) {
  const { iso } = helsinginPaiva();
  const { valinta, pvm } = await searchParams;
  const kysymykset = await arvoPaivan(iso);
  if (!kysymykset) notFound();
  return (
    <>
      <JsonLd data={peliLd({ name: "Päivän Kumpi?", url: POLKU, description: "Kaksi vaihtoehtoa, vain toinen on oikein. Uusi kierros joka päivä." })} />
      <KumpiKierros
        kysymykset={kysymykset}
        teema={{ slug: PELITAPOJEN_TEEMA, nimi: "Päivän peli" }}
        siemen={paivanSiemen(iso)}
        polku={POLKU}
        pelitapa="paivan"
        pvm={iso}
        /* Hubin avoin kortti: vastaus koskee vain sen päivän kierrosta, jonka kortti näytti. */
        alkuValinta={pvm === iso && (valinta === "1" || valinta === "2") ? (Number(valinta) - 1) as 0 | 1 : null}
        seuraavaPeli={<SeuraavaPeli peli="muu:paivan-kumpi" />}
        jatko={<PelinJalkeen peli="muu:paivan-kumpi" />}
      />
    </>
  );
}
