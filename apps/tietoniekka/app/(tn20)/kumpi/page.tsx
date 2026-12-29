// KUMPI? 2.0 — pelimuodon hub /kumpi. Sama runko kuin Tupla tai kuitissa (Heikki 20.11.2026): HubHero (studiokuva +
// nimi + intro), teemat jaettuina riveinä (kuva 96 × 72, lajimerkkinä ryhmä, yksi tietorivi), ohjeet suljettuina.
// Aiheet = uuden pelin 18 aihetta (lib/kumpi15/aiheet.ts, Heikki 29.12.2026) ja Oma seura Jääkiekon jälkeen; ulkoasu on vanha,
// kunnes sivun uusi design on valmis. Päivän Kumpi? ja Putki ovat vielä vanhaa kymmenen kysymyksen peliä (22.11.2026), listan
// kahdeksi ensimmäiseksi riviksi kultareunuksella. Heroon ei nappia (Heikki 22.11.: rivi on informatiivisempi, ei toistoa).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import Crumbs from "@/components/tn20/Crumbs";
import HubHero from "@/components/tn20/korttirivi/HubHero";
import { RiviLinkki } from "@/components/tn20/korttirivi/KorttiRivi";
import NainPelaat from "@/components/tn20/ohjeet/NainPelaat";
import AikamatkaNosto from "@/components/tn20/aikamatka/AikamatkaNosto";
import OmaSeura from "@/components/tn20/kumpi/OmaSeura";
import { PaivanRivi, PutkiRivi } from "@/components/tn20/kumpi/Pelitavat";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta } from "@/lib/jakoMeta";
import { kaudella } from "@/lib/kausi";
import { RIVIKUVAT } from "@/lib/kumpi/teemat";
import { AIHEET, aiheHref } from "@/lib/kumpi15/aiheet";
import { PAREJA } from "@/lib/kumpi15/mitalit";
import { hubinTeemat } from "@/lib/kumpi/sivu";
import "@/components/tn20/kumpi/kumpi.css";

export const revalidate = 3600;

const KOROSTUS = "Kaksi vaihtoehtoa, vain toinen on oikein.";
const INTRO =
  "Kumpi kaupunki on vanhempi, kumpi järvi suurempi, kumpi pelasi enemmän Liiga-otteluita? Pelaa päivän kymmenen, valitse oma aiheesi tai lähde Putkeen, jossa kello käy ja yksi virhe riittää. Jääkiekosta voit valita myös oman seurasi.";

export const metadata: Metadata = {
  title: "Kumpi? – kaksi vaihtoehtoa, vain toinen on oikein",
  description: "Kumpi on vanhempi, kumpi suurempi, kumpi pelasi enemmän? Valitse aihe ja pelaa 15 paria Suomesta, luonnosta, urheilusta, jääkiekosta tai maailmalta.",
  alternates: { canonical: "/kumpi" },
  ...jakoMeta({
    title: "Kumpi? – kaksi vaihtoehtoa, vain toinen on oikein",
    description: "Valitse aihe: 15 paria ja kolme elämää.",
    url: "/kumpi",
    kuva: "/og/kumpi/hubi",
  }),
};

export default async function KumpiHub() {
  const hub = await hubinTeemat();
  if (!hub) notFound();
  return (
    <PeliKehys iho="tumma">
      <JsonLd data={peliLd({ name: "Kumpi?", url: "/kumpi", description: KOROSTUS })} />
      <Crumbs items={[{ label: "Kumpi?" }]} />
      <main id="main">
        <div className="hub">
          <HubHero
            kuva={{
              src: "/20/kumpi/studio.webp",
              srcSet: "/20/kumpi/studio-800.webp 800w, /20/kumpi/studio.webp 1672w",
              alt: "Juontajat Kumpi?-studiossa",
              width: 1672,
              height: 941,
            }}
            nimi="Kumpi?"
            korostus={KOROSTUS}
            intro={INTRO}
          />
          <ul className="sk-rivi sk-rivi--hub" aria-label="Pelitavat ja aiheet">
            <li className="sk-li"><PaivanRivi eager /></li>
            <li className="sk-li"><PutkiRivi eager /></li>
            {AIHEET.filter((a) => a.osat.some((o) => kaudella(o.kausi))).flatMap((a, i) => {
              const omaSeura = a.slug === "jaakiekko" && hub.seurat.length > 0;
              const merkki = omaSeura ? a.nimi : undefined;
              const kuva = !a.kokoelma ? RIVIKUVAT.yleistieto : a.slug === "nostalgia" ? RIVIKUVAT.nostalgia : `/20/rivi/kokoelma-${a.slug}.webp`;
              return [
                <li key={a.slug} className="sk-li">
                  <RiviLinkki k={{ href: aiheHref(a), kuva, kuvaton: a.nimi, merkki, nimi: omaSeura ? "Leijonat, NHL ja Liiga" : a.nimi, rivi: a.kuvaus }} eager={i < 1} />
                </li>,
                ...(omaSeura ? [<li key="oma-seura" className="sk-li"><OmaSeura seurat={hub.seurat} kuva={RIVIKUVAT["oma-seura"]} merkki={merkki} /></li>] : []),
              ];
            })}
          </ul>
          {/* Näin pelaat (Heikki 22.11.2026): jaettu NainPelaat, kolme korttia auki kaikissa pelimuodoissa. */}
          <NainPelaat
            className="hub-nain"
            kohdat={[
              { merkki: String(PAREJA), otsikko: "Viisitoista paria", teksti: "Kaksi vaihtoehtoa, vain toinen on oikein. Parit vaikeutuvat kolmessa erässä, ja väärä vastaus vie yhden kolmesta elämästä." },
              { merkki: "1", otsikko: "Päivän Kumpi?", teksti: "Samat kymmenen kysymystä kaikille kaikista aiheista. Sen voi pelata kerran päivässä, ja uusi kierros vaihtuu keskiyöllä." },
              { merkki: { kuvake: "kello" }, otsikko: "Putki", teksti: "Kysymyksiä tulee, kunnes vastaat väärin. Aikaa on kymmenen sekuntia, 21. kysymyksestä alkaen seitsemän." },
            ]}
          />
          {/* Aikamatka-nosto hubin lopussa (Heikki 7.12.2026). */}
          <AikamatkaNosto entry="kumpi:aikamatka" />
        </div>
      </main>
    </PeliKehys>
  );
}
