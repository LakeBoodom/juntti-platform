// KUMPI? · KOLME ELÄMÄÄ — aiheen peli /kumpi/[teema]: 15 paria kolmessa erässä (Heikki 29.12.2026, kaikki kokoelmat).
// Vanha teemaosoite (/kumpi/tv-sarjat) ohjautuu aiheen osoitteeseen. ?pakka= on aiheen erikoispakka (Harry Potter Kulttuurissa).
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { PAKAT, VANHAT_OSOITTEET, aiheHref, aiheSlugilla, aiheTeemalle, pelinOsoite, type Aihe } from "@/lib/kumpi15/aiheet";
import PelinSivu from "@/components/tn20/kumpi15/PelinSivu";

export const dynamic = "force-dynamic";

type Haku = Record<string, string | string[] | undefined>;
type Props = { params: Promise<{ teema: string }>; searchParams: Promise<Haku> };

function sivunAihe(slug: string, haku: Haku): Aihe | null {
  const p = typeof haku.pakka === "string" ? PAKAT[haku.pakka] : undefined;
  if (p?.aihe === slug) return p.pakka;
  return aiheSlugilla(slug) ?? (VANHAT_OSOITTEET[slug] ? aiheTeemalle(slug) : null);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const slug = (await params).teema, haku = await searchParams;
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
  const slug = (await params).teema, haku = await searchParams;
  const a = sivunAihe(slug, haku);
  if (!a) notFound();
  if (aiheHref(a).split("?")[0] !== `/kumpi/${slug}`) permanentRedirect(typeof haku.sarja === "string" ? pelinOsoite(a, { sarja: haku.sarja }) : aiheHref(a));
  return <PelinSivu aihe={a} sarja={haku.sarja} valinta={haku.valinta} />;
}
