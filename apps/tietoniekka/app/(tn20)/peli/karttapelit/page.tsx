// KARTTAPELIT /peli/karttapelit hub-rungolla (Heikki 12.11.2026, vaiheet 2–3; aiemmin CD-handoff "Rajanaapurit: Yhdysvallat" 4a).
// 1) hero = kuva + nimi + koukku + myyntiteksti (brief 13.11.). Kuva: Laura ja Mikko maailmankartan edessä (Heikki 13.11.).
// 2) ei nostoa (vaihe 3): päivittäin vaihtuva Mikä maa? on listan ensimmäinen rivi merkillä "Päivän peli", sitten kartat:
//    Maailma, Suomi, Yhdysvallat (merkki = pelin nimi, rivi = viikon reitin koukku, kuva = /og/reitti/<peli>/rivi).
// Heron nappi "Arvaa päivän maa" → Mikä maa? (Heikki 13.11.). 3) Näin pelaat sekä Lähteet ja rajaukset suljettuina. Aluevalinta (maanosa, maakunta) on pelien omalla aloitussivulla.
// Kokoava sivu, joten ylänavigaatio ja murupolku (lib/nav.ts PELIMUOTOHUBIT).

import type { Metadata } from "next";
import Crumbs from "@/components/tn20/Crumbs";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import HubHero from "@/components/tn20/korttirivi/HubHero";
import HubRivit, { type RiviKortti } from "@/components/tn20/korttirivi/KorttiRivi";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import NainPelaat from "@/components/tn20/ohjeet/NainPelaat";
import { KL_KUNTIA, KL_YRITYKSET } from "@/lib/kuntaliitos";
import { helsinginPaiva } from "@/lib/aika";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta } from "@/lib/jakoMeta";
import { KARTTAPELIT, KARTTAPELIT_SIVU, karttapelinKoukku, karttapelinRivikuva } from "@/lib/karttapelit";
import { KL_LAHDE } from "@/lib/kuntaliitos/reitti";
import { RN_LAHDE } from "@/lib/rajanaapurit/reitti";
import { USA_LAHDE } from "@/lib/rajanaapurit/osavaltiot";
import { maanantai } from "@/lib/reittipeli/viikonReitit";
import { maaKierros } from "@/lib/vihjepeli/data";
import { MAA_JULKAISU } from "@/lib/vihjepeli/aiheet/maa";
import { MM_SIVU } from "@/lib/vihjepeli/mikamaa";
import { ETUSIVUN_PELIMUODOT } from "@/lib/pelimuodot";
import { JK_OLETUSTASO, JK_SIVU } from "@/lib/junankuljettaja";
import { kelikameraKierros } from "@/lib/kelikamera/data";
import { KK_JULKAISU, KK_NIMI, KK_SIVU } from "@/lib/kelikamera/kelikamera";
import { SN_NIMI, SN_SIVU } from "@/lib/saaniekka/saa";
import { JK_LAHDE, paivanValinta } from "@/lib/junankuljettaja/vuoro";

/* Viikon reitti vaihtuu maanantaina ja Mikä maa? -päivä keskiyöllä → sivu uusitaan 10 minuutin välein. */
export const revalidate = 600;

const KUVAUS = "Rakenna reitti naapurista naapuriin maailmankartalla, Suomen kunnissa ja Yhdysvaltain osavaltioissa. Uusi viikon reitti joka maanantai.";

export const metadata: Metadata = {
  title: "Karttapelit – Rajanaapurit ja Kuntaliitos | Tietoniekka",
  description: KUVAUS,
  alternates: { canonical: KARTTAPELIT_SIVU },
  ...jakoMeta({ title: "Karttapelit", description: KUVAUS, url: KARTTAPELIT_SIVU, kuva: "/og/sivu/karttapelit" }),
};

const LAHTEET = { rajanaapurit: RN_LAHDE, kuntaliitos: KL_LAHDE, osavaltiot: USA_LAHDE };

/* Hero-tekstit: CC-brief "Hub-sivujen hero-tekstien yhtenäistys" (Heikki hyväksyi 13.11.2026). Herossa ei ohjeita eikä päivitysrytmiä. */
const KOROSTUS = "Luuletko tuntevasi kartan?";
const INTRO = "Arvaa maa pelkkien vihjeiden perusteella tai rakenna reitti naapurista naapuriin – maailmalla, Suomen kunnissa ja Yhdysvaltain osavaltioissa. Kartta näyttää selvältä, kunnes pitää muistaa, kuka rajautuu kenenkin kanssa. Löydätkö perille?";
/** Mikä maa? -rivin tietorivi = etusivun pelikortin rivi (sama teksti kaikkialla). */
const MM_RIVI = ETUSIVUN_PELIMUODOT.find((p) => p.slug === "mika-maa")?.etusivu_rivi ?? null;
const KK_RIVI = "Kelikamerapeli: tunnista paikka tiekameran kuvasta";

export default async function KarttapelitSivu() {
  const iso = helsinginPaiva().iso;
  const viikko = maanantai(iso);
  /* Mikä maa? tuotannossa julkaisupäivästä (MAA_JULKAISU). Kierros haetaan, jotta rivi näkyy vain kun päivän maa on olemassa. */
  const mm = iso >= MAA_JULKAISU || process.env.VERCEL_ENV !== "production" ? await maaKierros(iso, null) : null;
  const paivan: RiviKortti[] = mm ? [{ href: MM_SIVU, kuva: "/20/rivi/peli-mika-maa.webp", kuvaton: "Mikä maa?", merkki: "Päivän peli", nimi: "Mikä maa?", rivi: MM_RIVI }] : [];
  /* Kelikamera (CC-brief 11.12.2026): Mikä maa? -rivin alle, rivikuvana uusimman kuvan 288 × 216 -kopio (ei paljasta paikkaa). */
  const kk = iso >= KK_JULKAISU || process.env.VERCEL_ENV !== "production" ? await kelikameraKierros(iso) : null;
  if (kk) paivan.push({ href: KK_SIVU, kuva: kk.kuva.rivi, kuvaton: KK_NIMI, merkki: "Tiistai ja torstai", nimi: KK_NIMI, rivi: KK_RIVI });
  paivan.push({ href: SN_SIVU, kuva: "/20/rivi/peli-saaniekka.webp", kuvaton: SN_NIMI, merkki: "Päivän peli", nimi: SN_NIMI, rivi: "Missä Suomessa oli kylmintä tai tuulisinta?" });
  const kartat: RiviKortti[] = KARTTAPELIT.map((k) => ({
    href: k.href,
    kuva: karttapelinRivikuva(k, viikko),
    kuvaton: k.nimi,
    merkki: k.laji,
    nimi: k.nimi,
    rivi: karttapelinKoukku(k, viikko) ?? k.kuvaus,
  }));
  /* Junankuljettaja (CD kierros 1, 4c): rivissä päivän vuoro keskitasolla, kuva sama kaikille vuoroille (ei paljasta reittiä). */
  const juna: RiviKortti = {
    href: JK_SIVU, kuva: "/20/junankuljettaja/rivi.svg", kuvaton: "Rautatiet", merkki: "Junankuljettaja", nimi: "Rautatiet",
    rivi: `${paivanValinta(iso, JK_OLETUSTASO).reitti.otsikko} asema kerrallaan`,
  };
  return (
    <PeliKehys iho="tumma">
      <JsonLd data={peliLd({ name: "Karttapelit", url: KARTTAPELIT_SIVU, description: KUVAUS })} />
      <Crumbs items={[{ label: "Karttapelit" }]} />
      <main>
        <div className="hub">
          <HubHero
            kuva={{
              src: "/20/karttapelit/hero.webp",
              srcSet: "/20/karttapelit/hero-800.webp 800w, /20/karttapelit/hero.webp 1600w",
              alt: "Laura ja Mikko esittelevät maailmankarttaa studiossa",
              width: 1600,
              height: 900,
            }}
            nimi="Karttapelit"
            korostus={KOROSTUS}
            intro={INTRO}
            cta={mm ? <a className="hub-cta tn-cta-lime" href={MM_SIVU} data-tn-entry="karttapelit:hero">Arvaa päivän maa <span aria-hidden="true">→</span></a> : undefined}
          />
          <HubRivit kortit={[...paivan, ...kartat, juna]} nimi="Karttapelit" />
          {/* Näin pelaat (Heikki 22.11.2026): jaettu NainPelaat auki; lähteet jäävät suljetuksi osioksi korttien alle. */}
          <NainPelaat
            className="hub-nain"
            kohdat={[
              { merkki: String(KL_KUNTIA - 2), otsikko: "Kuusi palaa väliin", teksti: "Saat lähdön, maalin ja kuusi palaa sekaisin. Järjestä ne niin, että jokainen rajautuu seuraavaan." },
              { merkki: String(KL_YRITYKSET), otsikko: "Kolme tarkistusta", teksti: "Näet, montako rajaa on väärin, mutta et sitä, mitkä." },
              { merkki: "1", otsikko: "Uutta joka päivä", teksti: `Mikä maa?, ${SN_NIMI} ja Junankuljettaja vaihtuvat joka päivä${kk ? ", Kelikamera tiistaisin ja torstaisin" : ""} ja viikon reitit maanantaisin.` },
            ]}
          />
          <HubOhjeet
            kohdat={[{
              otsikko: "Lähteet ja rajaukset",
              sisalto: (
                <ul>
                  {KARTTAPELIT.map((k) => (
                    <li key={k.peli}><b>{k.laji === k.nimi ? k.nimi : `${k.laji}: ${k.nimi}`}.</b> {k.huomautus} {LAHTEET[k.peli]}</li>
                  ))}
                  <li><b>Junankuljettaja.</b> Reitit ja asemien järjestys ovat yhden aikataulun mukaisen junan pysähdyksiä, joten kaikki radan asemat eivät ole mukana. {JK_LAHDE}</li>
                </ul>
              ),
            }]}
          />
        </div>
      </main>
    </PeliKehys>
  );
}
