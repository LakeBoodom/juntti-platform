// JÄRJESTÄ-HUB /peli/jarjesta (pelimuotosivujen yhtenäistäminen, osa C; CD "Järjestä yhtenäinen UX" v0.2 kierros 4,
// Heikki 3.11.2026). Esimerkki on itse peli: hero ja pelattava presidenttirivi (JarjestaHero), seuraava haaste ja
// muut pakat ryhmissä Tunnetut suomalaiset, Paikat ja luonto, Politiikka, Urheilu, TV ja elokuvat, Tiede ja teknologia.
// Presidenttirivi vaihtuu päivittäin ja on sama kaikille koko päivän (lib/jarjesta/siemen.ts): viisi seitsemästä
// varhaisimmasta presidentistä (Heikki 3.11.2026), koska koko joukosta arvottu rivi oli liian helppo. Otsikon alla ei tekstiä
// (UI-sääntö 9): Heikin poikkeus koskee vain heroa ja tehtävää.

import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Crumbs from "@/components/tn20/Crumbs";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import { koukkuTeksti } from "@/lib/koukku";
import { NAKYVAT, haePakka, pakkaHref } from "@/lib/jarjesta/pakat";
import { kaudella } from "@/lib/kausi";
import { euroviisutTila } from "@/lib/kokoelmat/luonnokset";
import { haePaivanRivi } from "@/lib/jarjesta/kierros";
import { paivaAvain } from "@/lib/jarjesta/siemen";
import { HENKILOPAKKA, HUB_HREF, IKA_PAKAT, kierronPakat, aloitaHref, hubPakka, seuraavaPakka, type HubPakka } from "@/lib/jarjesta/hub";
import JarjestaHero from "./JarjestaHero";
import "./jarjesta.css";
import AikamatkaNosto from "@/components/tn20/aikamatka/AikamatkaNosto";
import AlypelitNosto from "@/components/tn20/alypelit/AlypelitNosto";

/* Päivän rivi vaihtuu keskiyöllä → sivu uusitaan tunnin välein. */
export const revalidate = 3600;

const KUVAUS = "Järjestä presidentit, tunturit, kaupungit, elokuvat, tv-sarjat, keksinnöt ja urheilijat oikeaan järjestykseen. Uusi rivi joka päivä.";

export const metadata: Metadata = {
  title: "Järjestä – järjestyspelit ja ikäjärjestys | Tietoniekka",
  description: KUVAUS,
  alternates: { canonical: HUB_HREF },
  ...jakoMeta({ title: "Järjestä", description: KUVAUS, url: HUB_HREF, kuva: "/og/sivu/ikajarjestys" }),
};

const ENSIMMAINEN = "presidentit";
/* Kaudet ovat peräkkäin 1919–1956, joten vuosikymmenet eivät paljasta järjestystä. Nimet kuten fact_entities.name. */
const ENSIMMAISEN_NIMET = ["K. J. Ståhlberg", "Lauri Kristian Relander", "P. E. Svinhufvud", "Kyösti Kallio", "Risto Ryti", "C. G. E. Mannerheim", "J. K. Paasikivi"];
const SEURAAVA_NIMI = "Suomen tunturit";

function Ikonit({ pakat }: { pakat: HubPakka[] }) {
  return (
    <ul className="jh-ikonit">
      {pakat.map((p) => (
        <li key={p.slug}>
          <a className="jh-ikoni" href={aloitaHref(p)} data-tn-entry={`jarjesta:${p.slug}`}>
            {p.kolmikko ? (
              <span className="jh-ikoni-kehys jh-ikoni-kolmikko">
                {p.kolmikko.map((k) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={k} src={k} alt="" width={40} height={40} loading="lazy" decoding="async" />
                ))}
              </span>
            ) : (
              <span className="jh-ikoni-kehys" data-tunnus={p.tunnus || undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.kuva} alt="" width={104} height={104} loading="lazy" decoding="async" />
              </span>
            )}
            <span className="jh-ikoni-nimi">{p.hubNimi ?? p.nimi}</span>
            <span className="jh-ikoni-meta">{p.meta}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/* Pakat CD:n järjestyksessä. Presidentit on hubin ensimmäinen haaste, joten sillä ei ole omaa pyörylää. */
const RYHMAT = [
  { ryhma: "paikat", nimi: "Paikat ja luonto", pakat: ["tunturit-korkeus", "vuoret-korkeus", "jarvet-pinta-ala", "kansallispuistot-pinta-ala", "kaupungit-asukasluku", "maakunnat-pinta-ala"] },
  { ryhma: "politiikka", nimi: "Politiikka", pakat: ["paaministerit", "paaministerit-kesto", "puolueet-ika", "eduskuntaryhmat", "vaalipiirit-paikat", "eduskunta-pisimpaan"] },
  /* Kokoelmien uudet pakat (Heikki 24.12.2026). */
  { ryhma: "urheilu", nimi: "Urheilu", pakat: ["olympiamitalit", "f1-voitot", "urheiluhetket", "jalkapallo-maaottelut", "jalkapallo-maaottelumaalit", "jalkapallo-mestaruudet", "koripallomestaruudet", "pesapallomestaruudet"] },
  { ryhma: "tv-elokuvat", nimi: "TV ja elokuvat", pakat: ["tv-sarjat-alkamisvuosi", "tv-sarjat-kaudet", "elokuvat-ilmestymisvuosi", "elokuvat-oscarit", "elokuvat-lipputulot"] },
  { ryhma: "tiede", nimi: "Tiede ja teknologia", pakat: ["keksinnot", "yritykset-perustamisvuosi", "tieteen-kaannekohdat"] },
] as const;
const jarjestys = (pakat: readonly string[], slug: string) => (pakat.includes(slug) ? pakat.indexOf(slug) : pakat.length);

/* Euroviisut (Heikki 8.12.2026): oma ryhmä, johon kokoelman Järjestä-banneri voi viitata (#euroviisut). Näkyy vain, kun
   Euroviisut on auki (tuotannossa julkaisukytkimen jälkeen, esikatselussa aina). */
const EUROVIISUPAKAT = ["euroviisut-suomen-edustajat", "euroviisut-suomen-sijoitukset", "euroviisut-voittajat"];

export default async function JarjestaHub() {
  const euroviisut = (await euroviisutTila()).auki
    ? EUROVIISUPAKAT.map((slug) => NAKYVAT.find((p) => p.slug === slug)).filter((p) => !!p).map(hubPakka)
    : [];
  const joulu = NAKYVAT.filter((p) => p.collection.slug === "juhlat" && kaudella(p.kausi)).map(hubPakka);
  const pakka = haePakka(ENSIMMAINEN)!;
  const kortti = esikatselu({ nimi: pakka.kortti.otsikko, muoto: "jarjesta", lause: pakka.pelilause, koukku: koukkuTeksti(pakka.koukku) });
  const rivi = await haePaivanRivi(ENSIMMAINEN, paivaAvain(), ENSIMMAISEN_NIMET);
  const seuraava = seuraavaPakka(ENSIMMAINEN);
  const lisaa = kierronPakat().filter((p) => p.slug !== ENSIMMAINEN).map(hubPakka);

  return (
    <PeliKehys iho="tumma">
      <JsonLd data={peliLd({ name: "Järjestä", url: HUB_HREF, description: KUVAUS })} />
      <Crumbs items={[{ label: "Järjestä" }]} />
      <main className="jh">
        {rivi.length > 0 ? (
          <JarjestaHero rivi={rivi} slug={pakka.slug} suunta={pakka.direction} href={pakkaHref(pakka)} seuraava={aloitaHref(seuraava)} jakoNimi={pakka.kortti.otsikko} jakokortti={{ otsikko: kortti.title, kuvaus: kortti.description, kuva: `/og/jarjesta/${pakka.slug}` }} />
        ) : (
          <section className="jh-hero" aria-labelledby="jh-h1">
            <header className="jh-intro">
              <h1 id="jh-h1" className="jh-h1">Järjestä</h1>
            </header>
            <a className="tn-cta-lime jh-cta" href={aloitaHref(hubPakka(pakka))}>Aloita</a>
          </section>
        )}

        <a className="jh-seuraava" href={aloitaHref(seuraava)} data-tn-entry={`jarjesta:seuraava:${seuraava.slug}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="jh-seuraava-kuva" src={seuraava.kuva} alt="" width={72} height={72} loading="lazy" decoding="async" />
          <span className="jh-seuraava-teksti">
            <span className="jh-kicker">Seuraava haaste</span>
            <span className="jh-seuraava-nimi">{SEURAAVA_NIMI}</span>
          </span>
          <span className="jh-seuraava-nappi">Pelaa seuraava</span>
        </a>

        <section className="jh-lisaa" aria-labelledby="jh-lisaa-h">
          <h2 id="jh-lisaa-h" className="jh-lisaa-h">Uskallatko kokeilla seuraavaa?</h2>
          <div className="jh-ryhmat">
            {/* Joulu ja uusivuosi (Heikki 13.12.2026): kausipakat ensimmäisenä, vain kauden aikana (lib/jouluJulkaisu.ts). */}
            {joulu.length > 0 && (
              <div id="joulu" className="jh-ryhma" style={{ "--pk-acc": "#FF8A80" } as CSSProperties}>
                <h3 className="jh-ryhma-h">Joulu ja uusivuosi</h3>
                <Ikonit pakat={joulu} />
              </div>
            )}
            {/* CD: Euroviisut ensimmäisenä ja kokoelman värillä (#FB7185). */}
            {euroviisut.length > 0 && (
              <div id="euroviisut" className="jh-ryhma" style={{ "--pk-acc": "#FB7185" } as CSSProperties}>
                <h3 className="jh-ryhma-h">Euroviisut</h3>
                <Ikonit pakat={euroviisut} />
              </div>
            )}
            <div id="henkilot" className="jh-ryhma">
              <h3 className="jh-ryhma-h">{HENKILOPAKKA.nimi}</h3>
              <Ikonit pakat={IKA_PAKAT} />
            </div>
            {RYHMAT.map((r) => (
              <div key={r.ryhma} className="jh-ryhma">
                <h3 className="jh-ryhma-h">{r.nimi}</h3>
                <Ikonit pakat={lisaa.filter((p) => p.ryhma === r.ryhma).sort((x, y) => jarjestys(r.pakat, x.slug) - jarjestys(r.pakat, y.slug))} />
              </div>
            ))}
          </div>
        </section>
        {/* Aikamatka-nosto hubin lopussa (Heikki 7.12.2026): Järjestä ja Aikamatka ovat molemmat vuosipelejä. */}
        {/* Älypelit 1.0: hallittu siirtymä, vanhat pakat pysyvät. Nosto näkyy vasta julkaisukytkimen jälkeen tuotannossa. */}
        <AlypelitNosto peli="rakenna-rivi" aihe="presidentit" entry="jarjesta:alypelit" />
        <AikamatkaNosto entry="jarjesta:aikamatka" />
      </main>
    </PeliKehys>
  );
}
