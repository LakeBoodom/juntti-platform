// YHDISTÄ — luettelosivu /yhdista (pelimuotojen vaihe 4, 31.12.2026): yhteinen pohja components/tn20/luettelo/. Hakutekstit taulusta page_content.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Luettelo from "@/components/tn20/luettelo/Luettelo";
import { helsinginPaiva } from "@/lib/aika";
import { jakoMeta } from "@/lib/jakoMeta";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { ELAMIA, PAREJA } from "@/lib/kumpi15/mitalit";
import { getPageContent } from "@/lib/pageContent";
import { PROMOTEKSTIT } from "@/lib/promo/tekstit";
import { muodonAiheet } from "@/lib/tietopelit/aiheet";

export const revalidate = 300;

const KUVAUS = "Mikä kuuluu yhteen? Yhdistä parit ja kerää mitalit pronssista kultaan.";

export async function generateMetadata(): Promise<Metadata> {
  const sivu = await getPageContent("yhdista");
  const title = sivu?.seo_title ?? "Yhdistä – mikä kuuluu yhteen?";
  const description = sivu?.seo_description ?? KUVAUS;
  return { title, description, alternates: { canonical: "/yhdista" }, ...jakoMeta({ title, description, url: "/yhdista", kuva: "/og/yhdista/hubi" }) };
}

export default async function YhdistaLuettelo() {
  const { iso } = helsinginPaiva();
  const [sivu, aiheet] = await Promise.all([getPageContent("yhdista"), muodonAiheet("yhdista", iso)]);
  if (!aiheet.length) notFound();
  const teksti = sivu?.learn;
  return (
    <>
      <JsonLd data={peliLd({ name: "Yhdistä", url: "/yhdista", description: KUVAUS })} />
      <Luettelo
        muoto="yhdista" nimi="Yhdistä" lupaus={PROMOTEKSTIT.yhdista.lause} iso={iso} aiheet={aiheet}
        ohjeet={[
          { merkki: String(PAREJA), otsikko: "Yhdistä parit", teksti: "Valitse kohde ja sille kuuluva pari. Jokaisessa kolmesta erästä on viisi paria." },
          { merkki: String(ELAMIA), otsikko: "Kolme elämää", teksti: "Väärä pari vie yhden elämän, ja virheetön erä palauttaa yhden. Peli päättyy, kun elämät loppuvat." },
          { merkki: { kuvake: "nuoli" }, otsikko: "Pronssista kultaan", teksti: "Viidestä parista saat pronssin, kymmenestä hopean ja viidestätoista kullan. Erät vaikeutuvat matkan varrella." },
        ]}
      >
        {teksti ? (
          <section className="lu-teksti" aria-labelledby="lu-teksti">
            <h2 id="lu-teksti">{teksti.title}</h2>
            <p>{teksti.intro}</p>
            {teksti.sections.map((s) => <div key={s.h}><h3>{s.h}</h3>{s.p.map((p) => <p key={p}>{p}</p>)}</div>)}
          </section>
        ) : null}
      </Luettelo>
    </>
  );
}
