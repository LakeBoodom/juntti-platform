// YHDISTÄ — aiheen peli /yhdista/[aihe]. Kolme erää arvotaan palvelimella siemenestä: ?sarja=<siemen> antaa saman pelin
// (jaettu linkki), ilman sitä arvotaan uusi. Selaimeen lähtevät vain arvotut erät.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import YhdistaPeli from "@/components/tn20/yhdista/YhdistaPeli";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { aiheSlugilla } from "@/lib/kumpi15/aiheet";
import { sarjaSiemen } from "@/lib/kumpi15/sivu";
import { arvoYhdista, pelattavatAiheet, yhdistaHref } from "@/lib/yhdista/sivu";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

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
  const { sarja, valinta } = await searchParams, siemen = sarjaSiemen(a, sarja);
  const [erat, aiheet] = await Promise.all([arvoYhdista(a, siemen), pelattavatAiheet()]);
  if (!erat || !aiheet.includes(a)) notFound();
  const polku = yhdistaHref(a);
  /* Tuloksen kortissa valittu ensimmäinen kortti (k = kohde, f = fakta ja paikka): vain saman sarjan osoitteessa. */
  const v = siemen === sarja && typeof valinta === "string" ? /^([kf])(\d)$/.exec(valinta) : null, puoli = v?.[1] === "k" ? "kohde" as const : "fakta" as const;
  const alkuValinta = v && Number(v[2]) < erat[0][puoli === "kohde" ? "kohteet" : "faktat"].length ? { puoli, paikka: Number(v[2]) } : null;
  return (
    <>
      <JsonLd data={peliLd({ name: `Yhdistä: ${a.nimi}`, url: polku, description: `Yhdistä: ${a.nimi}. 15 paria, kolme elämää.` })} />
      <YhdistaPeli
        key={siemen}
        erat={erat}
        aihe={{ slug: a.slug, nimi: a.nimi, kuvio: a.kuvio }}
        siemen={siemen}
        polku={polku}
        jatko={<PelinJalkeen peli={`yhdista:${a.slug}`} />}
        alkuValinta={alkuValinta}
        seuraava={<SeuraavaPeli peli={`yhdista:${a.slug}`} />}
      />
    </>
  );
}
