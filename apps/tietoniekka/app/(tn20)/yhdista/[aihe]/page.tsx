// YHDISTÄ — aiheen peli /yhdista/[aihe]. Kolme erää arvotaan palvelimella siemenestä: ?sarja=<siemen> antaa saman pelin
// (jaettu linkki), ilman sitä arvotaan uusi. Selaimeen lähtevät vain arvotut erät.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import YhdistaPeli from "@/components/tn20/yhdista/YhdistaPeli";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { aiheSlugilla } from "@/lib/kumpi15/aiheet";
import { MUITA_AIHEITA, muutAiheet } from "@/lib/kumpi15/muutAiheet";
import { sarjaSiemen } from "@/lib/kumpi15/sivu";
import { seuraavatPelit } from "@/lib/pelimuodot";
import { pelimuodonEhdokas } from "@/lib/seuraavaksi/hae";
import { arvoYhdista, pelattavatAiheet, yhdistaHref } from "@/lib/yhdista/sivu";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ aihe: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const a = aiheSlugilla((await params).aihe);
  if (!a) return {};
  const title = `Yhdistä: ${a.nimi}`;
  return {
    title,
    description: `Mikä kuuluu yhteen? ${a.nimi}: 15 paria kolmessa erässä ja kolme elämää. Yhdistä parit ja kerää mitalit pronssista kultaan.`,
    alternates: { canonical: yhdistaHref(a) },
    ...jakoMeta({ title, description: "Mikä kuuluu yhteen? Yhdistä parit ja kerää mitalit pronssista kultaan.", url: jakoOsoite(yhdistaHref(a), await searchParams, ["sarja", "oikein"]), kuva: `/og/yhdista/${a.slug}` }),
  };
}

export default async function YhdistaAihe({ params, searchParams }: Props) {
  const a = aiheSlugilla((await params).aihe);
  if (!a) notFound();
  const siemen = sarjaSiemen(a, (await searchParams).sarja);
  const [erat, aiheet] = await Promise.all([arvoYhdista(a, siemen), pelattavatAiheet()]);
  if (!erat || !aiheet.includes(a)) notFound();
  const polku = yhdistaHref(a);
  return (
    <>
      <JsonLd data={peliLd({ name: `Yhdistä: ${a.nimi}`, url: polku, description: `Yhdistä: ${a.nimi}. 15 paria, kolme elämää.` })} />
      <YhdistaPeli
        key={siemen}
        erat={erat}
        aihe={{ slug: a.slug, nimi: a.nimi, kuvio: a.kuvio }}
        siemen={siemen}
        polku={polku}
        seuraavat={seuraavatPelit("yhdista", a.kokoelma ?? undefined).map((p, i) => ({ paikka: i + 1, ehdokkaat: [pelimuodonEhdokas(p, `yhdista:${p.slug}`)] }))}
        aiheet={muutAiheet(a, aiheet).slice(0, MUITA_AIHEITA).map((x) => ({ nimi: x.nimi, href: yhdistaHref(x), kuvio: x.kuvio }))}
      />
    </>
  );
}
