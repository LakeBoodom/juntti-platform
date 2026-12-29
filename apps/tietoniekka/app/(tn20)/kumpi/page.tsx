// KUMPI? · KOLME ELÄMÄÄ — aiheen valinta /kumpi (Heikki 29.12.2026). Pelin valikko, ei listaussivu: Päivän Kumpi? ja 18
// aihelaattaa, joiden napautus aloittaa pelin suoraan. Ei Näin pelaat -osiota eikä ohjetekstejä. Hakuotsikko, -kuvaus ja
// laattojen alla oleva teksti tulevat page_content-taulusta.
import type { Metadata } from "next";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import Crumbs from "@/components/tn20/Crumbs";
import AikamatkaNosto from "@/components/tn20/aikamatka/AikamatkaNosto";
import Aihelaatat from "@/components/tn20/kumpi/Aihelaatat";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta } from "@/lib/jakoMeta";
import { AIHEET, HARRY_POTTER, aiheHref } from "@/lib/kumpi/aiheet";
import { getPageContent } from "@/lib/pageContent";
import "@/components/tn20/kumpi/kumpi3.css";

export const revalidate = 3600;

const KUVAUS = "Kaksi vaihtoehtoa, yksi oikea. Kolme elämää: yltätkö kultaan asti?";

/** Vanha teksti (ennen 29.12.2026) kertoo poistuneesta Putkesta ja vanhoista teemoista: näytetään vasta päivitetty. */
const TEKSTI_ALKAEN = "2026-12-29";
async function sivunTeksti() {
  const sivu = await getPageContent("kumpi");
  return (sivu?.learn?.last_reviewed ?? "") >= TEKSTI_ALKAEN ? sivu : null;
}

export async function generateMetadata(): Promise<Metadata> {
  const sivu = await sivunTeksti();
  const title = sivu?.seo_title ?? "Kumpi? – kaksi vaihtoehtoa, yksi oikea";
  const description = sivu?.seo_description ?? KUVAUS;
  return { title, description, alternates: { canonical: "/kumpi" }, ...jakoMeta({ title, description, url: "/kumpi", kuva: "/og/kumpi/hubi" }) };
}

export default async function KumpiAiheet() {
  const teksti = (await sivunTeksti())?.learn;
  return (
    <PeliKehys iho="tumma" className="k3">
      <JsonLd data={peliLd({ name: "Kumpi?", url: "/kumpi", description: KUVAUS })} />
      <Crumbs items={[{ label: "Kumpi?" }]} />
      <main id="main" className="k3-valikko">
        <h1 className="k3-logo">Kumpi<span>?</span></h1>
        <Aihelaatat aiheet={AIHEET.map((a) => ({ slug: a.slug, nimi: a.nimi, href: aiheHref(a), kuvio: a.kuvio }))} />
        <ul className="k3-erikoiset">
          <li><a href="/kumpi/seura">Jääkiekko: oma seura</a></li>
          <li><a href={aiheHref(HARRY_POTTER)}>Kulttuuri: Harry Potter</a></li>
        </ul>
        {/* Aikamatka-nosto sivun lopussa (Heikki 7.12.2026). */}
        <AikamatkaNosto entry="kumpi:aikamatka" />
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
