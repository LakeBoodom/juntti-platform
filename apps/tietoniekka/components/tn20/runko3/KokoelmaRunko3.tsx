// KOKOELMARUNKO 3 (CC_BRIEF_KOKOELMARUNKO_MUSIIKKI_PILOTTI, CD "Kokoelmasivun yhteinen runko" kierros 2, 24.12.2026).
// Järjestys on sama puhelimessa ja tietokoneella (Heikki 30.12.2026): hero ja sisäänheitto → ensimmäinen osio → valitsin → kokoelman omat
// pelit → toinen osio → Ajankohtaista → loput osiot, joiden väleissä ovat toisen aiheen promot → suositukset → linkit muualle. Alkuosa pysyy siis
// kokoelman omassa aiheessa. Poikkeavat paikat asetuksesta (`karki`, `jarjestys`), ei kokoelmakohtaista koodia. Puhelimessa promo on 300 × 250
// (Mainospaikka), tietokoneella (≥ 768 px) koko leveyden kaista (Kaista.tsx), ja osioiden rivit ovat siellä aina täysiä (rivit.ts).
// Sisältö asetuksesta lib/kokoelmat/runko3/<slug>.ts, tyylit runko3.css.
// Tunnusosat: haku heti sisäänheiton alla, valitsin ja vuosikymmenet ensimmäisen osion alla, aikajana aikakausiosioiden ympärillä ja
// sijoitusnauha ennen toista osiota.
// Mittaus: jokaisella lohkolla oma lähde kokoelma:<slug>:<lohko> (data-tn-entry → quiz_plays.entry, peli_tapahtumat.entry).
import "./runko3.css";
import "./runko3-tietokone.css";
import { Fragment, type CSSProperties } from "react";
import Crumbs from "@/components/tn20/Crumbs";
import { KokoelmaLd } from "@/components/tn20/KokoelmaLd";
import { katko, pisinSana } from "@/lib/kokoelmat/data";
import type { Runko3Data } from "@/lib/kokoelmat/runko3/data";
import { laskeRivit } from "@/lib/kokoelmat/runko3/rivit";
import Aikajana from "./Aikajana";
import Haku from "./Haku";
import Kaista from "./Kaista";
import Lajivalitsin from "./Lajivalitsin";
import Mainospaikka, { Promokortti } from "./Mainospaikka";
import { Ajankohtaista, Muualla, Henkiloosio, Sisaltoosio, Suosittelevat, Vuosikymmenet } from "./Osat";
import { Haastepalkki, PelattuTila } from "./Pelattu";
import PaivanPelit from "./PaivanPelit";
import Pelikortit from "./Pelikortit";
import Seuravalitsin from "./Seuravalitsin";
import Sijoitusnauha from "./Sijoitusnauha";
import Sisaanheitto from "./Sisaanheitto";

export default function KokoelmaRunko3({ d }: { d: Runko3Data }) {
  const { a, osiot } = d;
  const k = a.kokoelma;
  const lahde = (lohko: string) => `kokoelma:${k.slug}:${lohko}`;
  const paikka = (i: number) => {
    const promo = d.promot[i];
    if (!promo) return undefined;
    const entry = lahde(`promo:${promo.avain}`);
    return <Mainospaikka entry={entry}><Promokortti promo={promo} elavat={d.elavat} entry={entry} /></Mainospaikka>;
  };
  const siruja = osiot.filter((o) => o.siru).length;
  /* Ajankohtaista on viimeistään sivun viimeisen osion jälkeen. */
  const ajanPaikka = d.ajankohtaista.length ? Math.min(a.jarjestys?.ajankohtaista ?? 1, osiot.length - 1) : -1;
  /** Osion i jälkeen: puhelimessa mainospaikka, tietokoneella kaista. */
  const promo = (i: number) => {
    const n = d.promopaikat.indexOf(i);
    return n < 0 ? null : <>{paikka(n)}{d.kaistat[n] && <Kaista kaista={d.kaistat[n]} elavat={d.elavat} iso={d.iso} lahde={(avain) => lahde(`promo:${avain}`)} />}</>;
  };
  /* Tietokoneen rivi ei jatku pelien, Ajankohtaisen, promokaistan eikä aikajanan lopun yli. */
  let ryhma = 0;
  const rivit = laskeRivit(osiot.map((o, i) => {
    if (i === 1 || (i > 0 && (d.promopaikat.includes(i - 1) || ajanPaikka === i - 1 || i === siruja || o.henkilot || osiot[i - 1].henkilot))) ryhma++;
    return { maara: o.henkilot ? Infinity : o.visat.length, otsikko: o.otsikko, ryhma };
  }));
  const paivanPelit = (kopio: "puhelin" | "tietokone") => a.paivanPelit && <PaivanPelit otsikko={a.paivanPelit.otsikko} pelit={d.paivanPelit} entry={lahde("tunnusosa")} kopio={kopio} />;
  /** Ensimmäisen osion alla. */
  const alku = (
    <>
      {paivanPelit("puhelin")}
      {d.vuosikymmenet.length > 0 && <Vuosikymmenet lista={d.vuosikymmenet} entry={lahde("vuosikymmen")} />}
      {a.lajit && <Lajivalitsin nimi={a.lajit.nimi} omatSivut={a.lajit.omatSivut} osiot={osiot.filter((o) => !o.henkilot).map((o) => ({ slug: o.slug, nimi: o.chip }))} entry={lahde("tunnusosa")} />}
      {d.seurat.length > 0 && <Seuravalitsin nimi={a.seurat!.nimi} ryhmat={d.seurat} entry={lahde("tunnusosa")} />}
      <Pelikortit otsikko={a.pelit.otsikko} pelit={d.pelit} linkit={d.pelilinkit} entry={lahde("pelikortti")} />
    </>
  );
  const lohkot = osiot.map((o, i) => (
    <Fragment key={o.slug}>
      {o.henkilot ? <Henkiloosio osio={o} entry={lahde("osio")} /> : <Sisaltoosio osio={o} rivi={rivit[i]} entry={lahde("osio")} />}
      {i === 0 && siruja > 0 && alku}
      {i === ajanPaikka && <Ajankohtaista otsikko={a.ajankohtaista.otsikko} rivit={d.ajankohtaista} entry={lahde("ajankohtaista")} />}
      {promo(i)}
    </Fragment>
  ));
  /* Aikajanan osiot ovat ensimmäisinä; nauha pysyy ylhäällä vain niiden ajan. */
  const sirut = osiot.flatMap((o) => (o.siru ? [{ slug: o.slug, ...o.siru }] : []));
  return (
    <main className="kr3" style={{ "--kr3-k": a.aksentti } as CSSProperties} data-tn-entry="kokoelma">
      <KokoelmaLd avain={k.slug} nimi={k.nimi} polku={`/kokoelma/${k.slug}`} />
      <Crumbs items={[{ label: "Kokoelmat", href: "/kokoelmat" }, { label: k.nimi }]} />
      <PelattuTila>
        <div className="kr3-hero">
          <div>
            {/* Aihesana ja koukku samassa h1:ssä (brief §8): aihe on tyylitelty yläotsikoksi. */}
            <h1 className="kr3-h1" style={{ "--lw": pisinSana(a.koukku) } as CSSProperties}><span className="kr3-aihe">{k.nimi}</span>{" "}{a.koukku}</h1>
            {d.laskuri && <p className="kr3-laskuri-iso">{d.laskuri.paivia > 0 && <><b>{d.laskuri.paivia}</b>{" "}</>}<span>{katko(d.laskuri.teksti)}</span></p>}
            {d.haaste && <Haastepalkki {...d.haaste} />}
          </div>
          {d.sisaanheitto && (
            <Sisaanheitto kokoelma={k.slug} visa={d.sisaanheitto} jatkot={d.jatkot} lahteet={{ eka: lahde("sisaanheitto"), jatko: lahde("seuraava") }} />
          )}
        </div>
        {a.haku && <Haku {...a.haku} ryhmat={a.haku.mista === "henkilot" ? osiot.filter((o) => o.henkilot).map((o) => ({ slug: o.slug, nimi: o.chip })) : []} entry={lahde("tunnusosa")} />}
        {paivanPelit("tietokone")}
        {/* Aikajanalla ensimmäinen osio on nauhan alla, joten koko alku on siellä. */}
        {!siruja && <><div id="osiot" className="kr3-osiot">{lohkot[0]}</div>{alku}</>}
        <div id={siruja ? "osiot" : undefined} className="kr3-osiot">
          {siruja > 0 && <Aikajana sirut={sirut} nimi={a.aikajananNimi} entry={lahde("tunnusosa")}>{lohkot.slice(0, siruja)}</Aikajana>}
          {d.sijoitukset.length > 0 && <Sijoitusnauha nimi={a.sijoitukset!.nimi} vuodet={d.sijoitukset} entry={lahde("tunnusosa")} />}
          {lohkot.slice(siruja || 1)}
        </div>
        <Suosittelevat kortit={d.suositukset} entry={lahde("suositus")} />
        <Muualla {...a.muualla} />
      </PelattuTila>
    </main>
  );
}
