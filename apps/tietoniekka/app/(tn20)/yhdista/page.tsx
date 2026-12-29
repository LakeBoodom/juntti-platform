// YHDISTÄ — aiheen valinta /yhdista (Heikki 29.12.2026): Yleisvisa ylimpänä ja laatta jokaiselle pelattavalle kokoelmalle.
// Napautus aloittaa pelin suoraan. Ei Näin pelaat -osiota eikä ohjetekstejä. Hakutekstit taulusta page_content.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import Crumbs from "@/components/tn20/Crumbs";
import AikamatkaNosto from "@/components/tn20/aikamatka/AikamatkaNosto";
import Aihelaatat from "@/components/tn20/kumpi15/Aihelaatat";
import { PelinLogo } from "@/components/tn20/kumpi15/PeliPalkki";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import { pelattavatAiheet, yhdistaHref } from "@/lib/yhdista/sivu";
import "@/components/tn20/kumpi15/kumpi3.css";
import "@/components/tn20/yhdista/yhdista.css";

export const revalidate = 3600;

const KUVAUS = "Mikä kuuluu yhteen? Yhdistä parit ja kerää mitalit pronssista kultaan.";

export async function generateMetadata(): Promise<Metadata> {
  const sivu = await getPageContent("yhdista");
  const title = sivu?.seo_title ?? "Yhdistä – mikä kuuluu yhteen?";
  const description = sivu?.seo_description ?? KUVAUS;
  return { title, description, alternates: { canonical: "/yhdista" }, ...jakoMeta({ title, description, url: "/yhdista", kuva: "/og/yhdista/hubi" }) };
}

export default async function YhdistaAiheet() {
  const [sivu, aiheet] = await Promise.all([getPageContent("yhdista"), pelattavatAiheet()]);
  if (!aiheet.length) notFound();
  const teksti = sivu?.learn;
  return (
    <PeliKehys iho="tumma" className="k3 yh">
      <JsonLd data={peliLd({ name: "Yhdistä", url: "/yhdista", description: KUVAUS })} />
      <Crumbs items={[{ label: "Yhdistä" }]} />
      <main id="main" className="k3-valikko">
        <h1 className="k3-logo"><PelinLogo peli="yhdista" /></h1>
        <Aihelaatat peli="yhdista" aiheet={aiheet.map((a) => ({ slug: a.slug, nimi: a.nimi, href: yhdistaHref(a), kuvio: a.kuvio }))} />
        <div className="yh-nosto"><AikamatkaNosto entry="yhdista:aikamatka" /></div>
        {teksti ? (
          <section className="k3-teksti" aria-labelledby="k3-teksti">
            <h2 id="k3-teksti">{teksti.title}</h2>
            <p>{teksti.intro}</p>
            {teksti.sections.map((s) => <div key={s.h}><h3>{s.h}</h3>{s.p.map((p) => <p key={p}>{p}</p>)}</div>)}
          </section>
        ) : null}
      </main>
    </PeliKehys>
  );
}
