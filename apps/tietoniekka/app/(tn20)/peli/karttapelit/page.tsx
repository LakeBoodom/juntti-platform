// KARTTAPELIT-HUBI /peli/karttapelit (pelimuotojen vaihe 5, 31.12.2026): perhehubi yhteisellä pohjalla (components/tn20/hubi/Hubipohja.tsx).
// Päivän karttapeli herossa, uusi peli kärjessä ja muut listassa, jokainen vain kerran. Pelit tulevat perheen pelilistasta
// (lib/peliperheet.ts), ja banneri ja kortit näyttävät pelin nyt auki olevan tehtävän (lib/promo/karttapelit.ts). Sivu tulee välimuistista, ja selain lukee Karttapassin.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Crumbs from "@/components/tn20/Crumbs";
import { HubiAiheet, HubiHero, HubiOsio, HubiSuositukset, HubiTupla, MuutPelit } from "@/components/tn20/hubi/Hubipohja";
import KarttapelitHub, { KarttaKarki, Karttakortit, KarttapelitPaluu } from "@/components/tn20/karttapelit/KarttapelitHub";
import Karttalaatat from "@/components/tn20/karttapelit/Laatat";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import { helsinginPaiva } from "@/lib/aika";
import { jakoMeta } from "@/lib/jakoMeta";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { JK_LAHDE } from "@/lib/junankuljettaja/vuoro";
import { KARTTAPELIT, KARTTAPELIT_KARKI, KARTTAPELIT_SIVU, paivanNosto } from "@/lib/karttapelit";
import { kelikameraArkisto, kelikameraKierros } from "@/lib/kelikamera/data";
import { KK_JULKAISU, seuraavaKameraTeksti } from "@/lib/kelikamera/kelikamera";
import { kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import type { Suosituskortti } from "@/lib/kokoelmat/runko3/data";
import { KL_LAHDE } from "@/lib/kuntaliitos/reitti";
import { perheenPelit } from "@/lib/peliperheet";
import { karttahubinKarki, karttahubinKortti } from "@/lib/promo/karttapelit";
import { USA_LAHDE } from "@/lib/rajanaapurit/osavaltiot";
import { RN_LAHDE } from "@/lib/rajanaapurit/reitti";
import { SN_HUBI } from "@/lib/saaniekka/nimet";
import { teema, TUPLA_SIVU } from "@/lib/tuplaTaiKuitti";
import { EV_SIVU } from "@/lib/vihjepeli/euroviisumaa";
import "../alypelit/alypelit.css";

/* Päivä vaihtuu Suomen keskiyöllä: sivu uusitaan 5 minuutin välein (selain päivittää lisäksi itse, KarttapelitHub). */
export const revalidate = 300;

const PELIT = perheenPelit("karttapelit");
const OTSIKKO = "Karttapelit – Suomen maantieto pelaten";
const KUVAUS = `Arvaa paikka kelikamerasta${PELIT.includes("kartanlukija") ? ", tienviitoista" : ", säästä"} tai kartalta. Uudet päiväpelit joka päivä.`;

export const metadata: Metadata = {
  title: `${OTSIKKO} | Tietoniekka`,
  description: KUVAUS,
  alternates: { canonical: KARTTAPELIT_SIVU },
  ...jakoMeta({ title: OTSIKKO, description: KUVAUS, url: KARTTAPELIT_SIVU, kuva: "/og/sivu/karttapelit" }),
};

const VIIKONPAIVA = ["Su", "Ma", "Ti", "Ke", "To", "Pe", "La"];
const LAHTEET = { rajanaapurit: RN_LAHDE, kuntaliitos: KL_LAHDE, osavaltiot: USA_LAHDE };
const MUUT = "muut-karttapelit";

const SUOSITUKSET: Suosituskortti[] = [
  { avain: "kumpi", merkki: "Tietopelit", vari: "#e8a320", nimi: "Kumpi?", href: "/kumpi", kuva: "/20/kumpi/studio-800.webp" },
  { avain: "kerrostalokyttaaja", merkki: "Älypelit", vari: "#e8a320", nimi: "Kerrostalo\u00ADkyttääjä", href: "/peli/alypelit/kerrostalokyttaaja", kuva: "/20/kerrostalo/mikko-kurkkii.webp" },
];

export default async function KarttapelitSivu() {
  const iso = helsinginPaiva().iso;
  const kamerat = iso >= KK_JULKAISU || process.env.VERCEL_ENV !== "production";
  const [kierros, arkisto] = await Promise.all([kamerat ? kelikameraKierros(iso) : null, kelikameraArkisto(iso)]);
  const kortit = (await Promise.all(PELIT.map((p) => karttahubinKortti(p, iso, kierros)))).flatMap((k) => k ?? []);
  /* Kelikamera on päivän peli vain päivänä, jona kamera on uusi. */
  const nostoPeli = paivanNosto(iso, kortit.map((k) => k.peli).filter((p) => p !== "kelikamera" || kierros?.iso === iso));
  const nosto = kortit.find((k) => k.peli === nostoPeli) ?? kortit[0];
  if (!nosto) notFound();
  const karki = KARTTAPELIT_KARKI && KARTTAPELIT_KARKI.peli !== nosto.peli ? await karttahubinKarki(KARTTAPELIT_KARKI.peli) : null;
  /* Osavaltionaapurit on Rajanaapureiden Yhdysvaltain kartta: oma kortti Rajanaapureiden perässä, passissa sama rivi. */
  const osavaltiot = await karttahubinKortti("osavaltiot", iso, null);
  const muut = kortit.flatMap((k) => (k.peli === "rajanaapurit" && osavaltiot ? [k, osavaltiot] : [k])).filter((k) => k !== nosto && k.peli !== karki?.avain);
  const pelit = kortit.map(({ peli, nimi, href }) => ({ peli, nimi, href }));
  /* Kelikameran pelattavat kierrokset: jos pelaaja on pelannut ne kaikki aiemmin, passin tavoite on yhtä pienempi. */
  const kk = kierros ? { kierrokset: [...new Set([kierros.iso, ...arkisto.map((a) => a.iso)])], seuraava: seuraavaKameraTeksti(iso) } : null;
  const aiemmat = arkisto.filter((a) => !a.uusin);
  const [, kuu, pv] = iso.split("-").map(Number);
  const nimet = pelit.map((p) => p.nimi);
  const kokoelmat = ["matkakohteet", "saa"].flatMap((s) => { const k = kokoelmaKortti(s); return k ? [{ nimi: k.nimi, href: k.href }] : []; });
  const tupla = teema("maantieto");
  return (
    <main className="aly hb">
      <JsonLd data={peliLd({ name: "Karttapelit", url: KARTTAPELIT_SIVU, description: KUVAUS })} />
      <Crumbs items={[{ label: "Karttapelit" }]} />
      <HubiHero
        nimi="Karttapelit" koukku="Tunnista maa, löydä reitti ja arvaa paikka Suomessa ja maailmalla"
        teksti={`${nimet.slice(0, -1).join(", ")} ja ${nimet[nimet.length - 1]}. Pelilautana Suomi, maailman maat ja Yhdysvaltain osavaltiot. Pelit sopivat myös maantiedon opetteluun.`}
        laatat={<Karttalaatat pelit={pelit.map((p) => p.peli)} />}
        paivan={<KarttapelitHub paiva={iso} paivaTeksti={`${VIIKONPAIVA[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${pv}.${kuu}.`} nosto={nosto} pelit={pelit} kk={kk} muut={MUUT} />}
      />
      <div className="hb-sivu">
        <KarttapelitPaluu pelit={pelit} kk={kk} />
        {karki && <HubiOsio id="karki" otsikko={karki.nimi} merkki={KARTTAPELIT_KARKI?.merkki} entry="karttapelit:karki"><KarttaKarki promo={karki} /></HubiOsio>}
        <HubiOsio id={MUUT} otsikko="Muut karttapelit" entry="karttapelit:lista">
          <Karttakortit kortit={muut} kk={kk} />
        </HubiOsio>
        {aiemmat.length > 0 && (
          <HubiOsio id="aiemmat-paikat" otsikko="Pelaa aiemmat paikat" merkki="Kelikamera" entry="karttapelit:kelikamera-arkisto">
            <HubiAiheet nimi="Kelikameran aiemmat paikat" aiheet={aiemmat.map((a) => ({ nimi: `${VIIKONPAIVA[new Date(`${a.iso}T12:00:00Z`).getUTCDay()]} ${a.paiva}`, href: a.href }))} />
          </HubiOsio>
        )}
        <HubiOsio id="samasta-aiheesta" otsikko="Samasta aiheesta" entry="karttapelit:samasta-aiheesta">
          <HubiAiheet nimi="Samasta aiheesta" aiheet={[
            ...kokoelmat, { nimi: "Sääpelit", href: SN_HUBI }, { nimi: "Mikä maa? Euroviisut", href: EV_SIVU },
          ]} />
        </HubiOsio>
        <HubOhjeet
          className="hb-ohjeet"
          kohdat={[{
            otsikko: "Näin pelaat",
            sisalto: (
              <ul>
                <li><b>Tunnista paikka.</b> Tunnista maa tai löydä paikka Suomesta. Käytä vihjeitä, jos tarvitset apua.</li>
                <li><b>Löydä reitti.</b> Kulje maasta, kunnasta tai asemalta seuraavalle. Valitse viikon haaste tai oma alueesi.</li>
                <li><b>Kerää Karttapassi.</b> Jokaisesta loppuun pelatusta pelistä saat merkinnän.</li>
                <li><b>Pidä putki käynnissä.</b> Yksikin loppuun pelattu karttapeli päivässä riittää.</li>
              </ul>
            ),
          }, {
            otsikko: "Lähteet ja rajaukset",
            sisalto: (
              <ul>
                {KARTTAPELIT.map((k) => (
                  <li key={k.peli}><b>{k.peli === "osavaltiot" ? "Osavaltionaapurit" : k.laji}.</b> {k.huomautus} {LAHTEET[k.peli]}</li>
                ))}
                <li><b>Junankuljettaja.</b> Reitit ja asemien järjestys ovat yhden aikataulun mukaisen junan pysähdyksiä, joten kaikki radan asemat eivät ole mukana. {JK_LAHDE}</li>
              </ul>
            ),
          }]}
        />
      </div>
      <HubiSuositukset kortit={SUOSITUKSET} entry="karttapelit:suosittelevat" />
      {tupla && <HubiTupla aihe={tupla.nimi} href={`${TUPLA_SIVU}/${tupla.slug}`} entry="karttapelit:promo:tupla" />}
      <div className="hb-sivu"><MuutPelit oma="karttapelit" entry="karttapelit:muut-pelit" /></div>
    </main>
  );
}
