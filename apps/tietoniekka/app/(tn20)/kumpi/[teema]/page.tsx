// KUMPI? — teeman peli /kumpi/[teema]. Kokoelmat vaihtuvat uuteen peliin yksi kerrallaan (Heikki 29.12.2026, UUDET_KOKOELMAT
// tiedostossa lib/kumpi15/aiheet.ts); muut teemat pelataan vanhalla kymmenen kysymyksen kierroksella (Kumpi? 2.0).
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { kaudella } from "@/lib/kausi";
import { teemaNakyvissa, teemaSlugilla } from "@/lib/kumpi/teemat";
import { PAKAT, aiheHref, onUusi, pelinOsoite, uusiAihe, type Aihe } from "@/lib/kumpi15/aiheet";
import KierrosSivu from "@/components/tn20/kumpi/KierrosSivu";
import PelinSivu from "@/components/tn20/kumpi15/PelinSivu";

export const dynamic = "force-dynamic";

type Haku = Record<string, string | string[] | undefined>;
type Props = { params: Promise<{ teema: string }>; searchParams: Promise<Haku> };

/** Uuden pelin aihe osoitteesta; ?pakka= on aiheen erikoispakka (Harry Potter Kulttuurissa). */
function uudenAihe(slug: string, haku: Haku): Aihe | null {
  const p = typeof haku.pakka === "string" ? PAKAT[haku.pakka] : undefined;
  return p?.aihe === slug && onUusi(p.pakka) ? p.pakka : uusiAihe(slug);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const slug = (await params).teema, haku = await searchParams;
  const a = uudenAihe(slug, haku);
  if (a) {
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
  const t = teemaSlugilla(slug);
  if (!t || !teemaNakyvissa(t)) return {};
  const polku = `/kumpi/${t.slug}`;
  return {
    ...(t.julkaistu !== false && kaudella(t.kausi) ? {} : { robots: { index: false, follow: true } }),
    title: `Kumpi? ${t.nimi}`,
    description: `Kumpi? ${t.nimi}: kaksi vaihtoehtoa, vain toinen on oikein. Kymmenen kysymyksen kierros.`,
    alternates: { canonical: polku },
    ...jakoMeta({
      title: `Kumpi? ${t.nimi}`,
      description: "Kaksi vaihtoehtoa, vain toinen on oikein.",
      url: jakoOsoite(polku, haku, ["sarja", "v", "oikein"]),
      kuva: `/og/kumpi/${t.slug}`,
    }),
  };
}

export default async function KumpiTeemaSivu({ params, searchParams }: Props) {
  const slug = (await params).teema, sp = await searchParams;
  const a = uudenAihe(slug, sp);
  if (a) {
    /* Vanha teemaosoite (esim. /kumpi/tv-sarjat) → aiheen osoite, linkin sarja mukana. */
    if (aiheHref(a).split("?")[0] !== `/kumpi/${slug}`) {
      permanentRedirect(typeof sp.sarja === "string" ? pelinOsoite(a, { sarja: sp.sarja }) : aiheHref(a));
    }
    return <PelinSivu aihe={a} sarja={sp.sarja} valinta={sp.valinta} />;
  }
  const t = teemaSlugilla(slug);
  if (!t || !teemaNakyvissa(t)) notFound();
  return <KierrosSivu teema={t} polku={`/kumpi/${t.slug}`} sarja={sp.sarja} oikein={sp.oikein} versio={sp.v} valinta={sp.valinta} />;
}
