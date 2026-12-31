// KAIKKI KOKOELMAT /kokoelmat hub-rungolla (Heikki 12.11.2026, vaihe 2): hero ilman kuvaa (nimi + nykyinen yksi rivi),
// aiheet jaettuina riveinä (kuva, nimi, visamäärä kannasta) ja Pelimuodot omana osionaan samoina riveinä.
// Navigaation "Kaikki kokoelmat →" -kohde (CD:n navigaatiosääntö 17.8.2026: valikkolinkit vievät todellisille sivuille).
// Lista lib/nav.ts-kokoonpanosta (sama kuin valikoissa), luvut kannasta (getCounts), rivikuvat public/20/rivi/ (288 × 216).
import type { Metadata } from "next";
import { KokoelmaLd } from "@/components/tn20/KokoelmaLd";
import Crumbs from "@/components/tn20/Crumbs";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import HubHero from "@/components/tn20/korttirivi/HubHero";
import HubRivit, { type RiviKortti } from "@/components/tn20/korttirivi/KorttiRivi";
import { jakoMeta } from "@/lib/jakoMeta";
import { getCounts } from "@/lib/kokoelmaMaarat";
import { NAV_COLLECTIONS, navModes, navHref } from "@/lib/nav";
import { euroviisutTila } from "@/lib/kokoelmat/luonnokset";
import { ETUSIVUN_PELIMUODOT } from "@/lib/pelimuodot";

export const metadata: Metadata = {
  title: "Kaikki kokoelmat – tietovisat aiheittain | Tietoniekka",
  description: "Valitse aihe: TV ja suoratoisto, urheilu, jääkiekko, jalkapallo, elokuvat, musiikki, maantieto, Suomen kaupungit, tunnetut henkilöt, kulttuuri, historia, luonto, tiede ja teknologia, juhlat sekä vaalit ja politiikka.",
  alternates: { canonical: "/kokoelmat" },
  ...jakoMeta({
    title: "Kaikki kokoelmat – tietovisat aiheittain",
    description: "Valitse aihe ja pelaa: urheilu, elokuvat, musiikki, historia, luonto, tunnetut henkilöt ja paljon muuta.",
    url: "/kokoelmat",
    kuva: "/og/sivu/kokoelmat",
  }),
};

export const revalidate = 300; // SEO-erä A4 (2.10.2026): ISR 5 min

/** Pelimuodon rivikuva (scripts/rivikuvat.py). Uusi pelimuoto ilman kuvaa saa kuvattoman rivin (nimi kuva-alueella). */
const PELIMUOTOKUVAT: Record<string, Pick<RiviKortti, "kuva" | "sovitus">> = {
  "/peli/tupla-tai-kuitti": { kuva: "/20/rivi/peli-tupla-logo.webp", sovitus: "logo" },
  "/peli/tietopelit": { kuva: "/20/rivi/peli-tietopelit.webp" },
  "/yhdista": { kuva: "/20/rivi/peli-yhdista.svg" },
  "/peli/karttapelit": { kuva: "/20/rivi/peli-karttapelit.webp" },
  "/peli/mika-maa": { kuva: "/20/rivi/peli-mika-maa.webp" },
  "/saaniekka": { kuva: "/20/rivi/peli-saaniekka.webp" },
  "/peli/vaalipiiriketju": { kuva: "/20/rivi/peli-vaalipiiriketju.webp" },
  "/peli/jarjesta": { kuva: "/20/rivi/peli-jarjesta.webp" },
  "/megavisat": { kuva: "/20/rivi/peli-megavisat.webp" },
  "/kokoelma/kuvavisat": { kuva: "/20/rivi/peli-kuvavisat.webp" },
  "/aanivisa/suomen-linnut": { kuva: "/20/rivi/peli-aanivisat.webp" },
  "/visapaketit": { kuva: "/20/rivi/peli-visapaketit.webp" },
  "/kumpi": { kuva: "/20/rivi/peli-kumpi.webp" },
  "/peli/junankuljettaja": { kuva: "/20/junankuljettaja/rivi.svg" },
};

/** Pelimuodot samassa järjestyksessä kuin etusivun Valitse peli -osiossa (Heikki 12.11.2026), ei aakkosin.
 *  Karttapelit-hub asettuu etusivun Rajanaapurit-kortin paikalle; etusivulla puuttuvat (Visapaketit) loppuun. */
const ETUSIVUN_VASTINE: Record<string, string> = { "/peli/karttapelit": "/peli/rajanaapurit" };
const etusivunPaikka = (href: string) => {
  const i = ETUSIVUN_PELIMUODOT.findIndex((p) => p.href === (ETUSIVUN_VASTINE[href] ?? href));
  return i < 0 ? ETUSIVUN_PELIMUODOT.length : i;
};

export default async function KokoelmatPage() {
  const [counts, euroviisut] = await Promise.all([getCounts(), euroviisutTila()]);
  counts.euroviisut = euroviisut.maara;
  /* Euroviisut on NAV_COLLECTIONS-listassa julkaisukytkimen mukaan (lib/nav.ts). */
  const kokoelmat = NAV_COLLECTIONS;
  const aiheet: RiviKortti[] = kokoelmat.map((c) => {
    const n = counts[c.slug] ?? 0;
    return { href: navHref(c), kuva: `/20/rivi/kokoelma-${c.slug}.webp`, kuvaton: c.label, nimi: c.label, rivi: n > 0 ? `${n} visaa` : null };
  });
  const pelimuodot: RiviKortti[] = navModes().sort((a, b) => etusivunPaikka(a.href) - etusivunPaikka(b.href)).map((m) => ({
    href: m.href, kuva: PELIMUOTOKUVAT[m.href]?.kuva ?? null, sovitus: PELIMUOTOKUVAT[m.href]?.sovitus, kuvaton: m.label, nimi: m.label, rivi: m.desc,
  }));

  return (
    <PeliKehys iho="tumma">
      <KokoelmaLd avain="kokoelmat" nimi="Kaikki kokoelmat" polku="/kokoelmat" />
      <Crumbs items={[{ label: "Kokoelmat" }]} />
      <main>
        <div className="hub">
          <HubHero nimi="Kaikki kokoelmat" intro="Jääkiekosta ja elokuvista historiaan, luontoon ja tunnettuihin suomalaisiin – satoja ilmaisia tietovisoja aiheittain. Valitse aihe, josta tiedät eniten, tai se, josta haluat oppia lisää." />
          <HubRivit kortit={aiheet} nimi="Kokoelmat" eager={6} />
          <section className="hub-osio" aria-labelledby="hub-pelimuodot">
            <h2 className="hub-h2" id="hub-pelimuodot">Pelimuodot</h2>
            <HubRivit kortit={pelimuodot} nimi="Pelimuodot" eager={0} />
          </section>
        </div>
      </main>
    </PeliKehys>
  );
}
