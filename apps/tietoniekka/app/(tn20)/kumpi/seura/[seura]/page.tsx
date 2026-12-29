// KUMPI? · KOLME ELÄMÄÄ — seuran peli /kumpi/seura/[seura]: Jääkiekon sisällä oleva seuravalinta. Tänne tullaan
// seuralistasta, jääkiekkokokoelmasta ja seuran visasivulta.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { aiheHref, seuraAihe } from "@/lib/kumpi15/aiheet";
import PelinSivu from "@/components/tn20/kumpi15/PelinSivu";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ seura: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const slug = (await params).seura;
  const a = seuraAihe(slug);
  if (!a) return {};
  return {
    title: `Kumpi? ${a.nimi}`,
    description: `${a.kuvaus}. Kumpi pelasi enemmän, kumpi teki enemmän maaleja? 15 paria ja kolme elämää.`,
    alternates: { canonical: aiheHref(a) },
    ...jakoMeta({
      title: `Kumpi? ${a.nimi}`,
      description: "Kaksi vaihtoehtoa, yksi oikea. Kolme elämää: yltätkö kultaan asti?",
      url: jakoOsoite(aiheHref(a), await searchParams, ["sarja", "oikein"]),
      kuva: `/og/kumpi/seura-${slug}`,
    }),
  };
}

export default async function KumpiSeura({ params, searchParams }: Props) {
  const a = seuraAihe((await params).seura);
  if (!a) notFound();
  const haku = await searchParams;
  return <PelinSivu aihe={a} sarja={haku.sarja} valinta={haku.valinta} />;
}
