// KUMPI? · KOLME ELÄMÄÄ — aiheen peli /kumpi/[aihe]. Vanhat teemaosoitteet ohjataan next.config.mjs:ssä
// (lib/kumpi/aiheet.ts → VANHAT_OSOITTEET). ?pakka=harry-potter = Kulttuurin erikoispakka.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { PAKAT, aiheHref, aiheSlugilla, type Aihe } from "@/lib/kumpi/aiheet";
import PelinSivu from "@/components/tn20/kumpi/PelinSivu";

export const dynamic = "force-dynamic";

type Haku = Record<string, string | string[] | undefined>;
type Props = { params: Promise<{ aihe: string }>; searchParams: Promise<Haku> };

function sivunAihe(slug: string, haku: Haku): Aihe | null {
  const pakka = typeof haku.pakka === "string" ? PAKAT[haku.pakka] : undefined;
  return pakka?.aihe === slug ? pakka.pakka : aiheSlugilla(slug);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const slug = (await params).aihe, haku = await searchParams;
  const a = sivunAihe(slug, haku);
  if (!a) return {};
  return {
    title: `Kumpi? ${a.nimi}`,
    description: `${a.kuvaus}. Kaksi vaihtoehtoa, yksi oikea: 15 paria ja kolme elämää.`,
    alternates: { canonical: aiheHref(a) },
    ...jakoMeta({
      title: `Kumpi? ${a.nimi}`,
      description: "Kaksi vaihtoehtoa, yksi oikea. Kolme elämää: yltätkö kultaan asti?",
      url: jakoOsoite(`/kumpi/${slug}`, haku, ["pakka", "sarja", "oikein"]),
      kuva: `/og/kumpi/${a.slug}`,
    }),
  };
}

export default async function KumpiAihe({ params, searchParams }: Props) {
  const haku = await searchParams;
  const a = sivunAihe((await params).aihe, haku);
  if (!a) notFound();
  return <PelinSivu aihe={a} sarja={haku.sarja} valinta={haku.valinta} />;
}
