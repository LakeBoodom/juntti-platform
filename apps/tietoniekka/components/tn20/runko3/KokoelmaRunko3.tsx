// KOKOELMARUNKO 3 (CC_BRIEF_KOKOELMARUNKO_MUSIIKKI_PILOTTI, CD "Kokoelmasivun yhteinen runko" kierros 2, 24.12.2026).
// Hero ja sisäänheitto → pelit → mainospaikka 1 → Ajankohtaista → sisältöosiot (mainospaikat 2 ja 3) → suositukset →
// linkit muualle. Puhelimessa pelit tulevat vasta ensimmäisen sisältöosion jälkeen. Tietokoneella (≥ 768 px, 25.12.2026) promot ovat omilla kaistoillaan osioiden välissä (Kaista.tsx) ja
// osioiden rivit ovat aina täysiä (lib/kokoelmat/runko3/rivit.ts). Sisältö asetuksesta lib/kokoelmat/runko3/<slug>.ts, tyylit runko3.css.
// Asetus pelit.osionJalkeen: ensimmäinen sisältöosio ennen pelejä (Maantieto). Asetus karki: kärkiosio, sen alla valitsin
// (seurat tai lajit) ja vasta sitten pelit (Jääkiekko, Urheilu, Jalkapallo).
// Tunnusosalle on kaksi paikkaa: heti sisäänheiton alla (se, minkä takia kävijä tuli, esim. asetus `haku`) ja
// osioiden sisällysluettelo heti osioiden yläpuolella (aikajana tai sijoitusnauha).
// Mittaus: jokaisella lohkolla oma lähde kokoelma:<slug>:<lohko> (data-tn-entry → quiz_plays.entry, peli_tapahtumat.entry).
import "./runko3.css";
import "./runko3-tietokone.css";
import { Fragment, type CSSProperties } from "react";
import Crumbs from "@/components/tn20/Crumbs";
import { KokoelmaLd } from "@/components/tn20/KokoelmaLd";
import { katko, pisinSana } from "@/lib/kokoelmat/data";
import type { Runko3Data } from "@/lib/kokoelmat/runko3/data";
import { kaistojenPaikat, laskeRivit } from "@/lib/kokoelmat/runko3/rivit";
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
  const viimeinen = osiot.length - 1;
  const mainos = (i: number) => (i === 1 && i !== viimeinen ? paikka(1) : i === viimeinen ? paikka(2) : undefined);
  const osioEnsin = !!a.karki || !!a.pelit.osionJalkeen;
  const siruja = osiot.filter((o) => o.siru).length;
  /* Tietokone: kaista osion i jälkeen (−1 = ennen osioita). Rivi ei jatku kaistan, pelien eikä aikajanan lopun yli. */
  const paikat = kaistojenPaikat(osiot.length, d.kaistat.length);
  const kaista = (i: number) => {
    const k = d.kaistat[paikat.indexOf(i)];
    return paikat.includes(i) && k ? <Kaista kaista={k} elavat={d.elavat} iso={d.iso} lahde={(avain) => lahde(`promo:${avain}`)} /> : null;
  };
  let ryhma = 0;
  const rivit = laskeRivit(osiot.map((o, i) => {
    if (i > 0 && (paikat.includes(i - 1) || (i === 1 && (osioEnsin || a.ajankohtaista.tietokoneellaOsionJalkeen)) || i === siruja || o.henkilot || osiot[i - 1].henkilot)) ryhma++;
    return { maara: o.henkilot ? Infinity : o.visat.length, otsikko: o.otsikko, ryhma };
  }));
  const ajanSiirto = !!a.ajankohtaista.tietokoneellaOsionJalkeen;
  const ajan = (luokka?: string) => d.ajankohtaista.length > 0 && <Ajankohtaista otsikko={a.ajankohtaista.otsikko} rivit={d.ajankohtaista} entry={lahde("ajankohtaista")} luokka={luokka} />;
  const ajankohtaista = ajan(ajanSiirto ? "kr3-puhelin" : undefined);
  /* Puhelimessa ensimmäinen visaosio on aina ennen pelejä (Heikki 27.12.2026: "Ensin visat, sitten pelit"). Tietokoneella
     järjestys on ennallaan, joten osio on sivulla kahdessa kohdassa ja kumpikin leveys näyttää omansa. */
  const pelit = (kopio?: "puhelin" | "tietokone") => <Pelikortit otsikko={a.pelit.otsikko} pelit={d.pelit} linkit={d.pelilinkit} entry={lahde("pelikortti")} kopio={kopio} />;
  const paivanPelit = (kopio: "puhelin" | "tietokone") => a.paivanPelit && <PaivanPelit otsikko={a.paivanPelit.otsikko} pelit={d.paivanPelit} entry={lahde("tunnusosa")} kopio={kopio} />;
  const lohkot = osiot.map((o, i) => (
    <Fragment key={o.slug}>
      {o.henkilot
        ? <Henkiloosio osio={o} entry={lahde("osio")} mainos={mainos(i)} />
        : <Sisaltoosio osio={o} rivi={rivit[i]} entry={lahde("osio")} mainos={mainos(i)} />}
      {i === 0 && paivanPelit("puhelin")}
      {i === 0 && !osioEnsin && pelit("puhelin")}
      {i === 0 && ajanSiirto && ajan("kr3-tietokone")}
      {kaista(i)}
    </Fragment>
  ));
  /* Aikajanan osiot ovat ensimmäisinä; nauha pysyy ylhäällä vain niiden ajan. */
  const sirut = osiot.flatMap((o) => (o.siru ? [{ slug: o.slug, ...o.siru }] : []));
  /* Ennen pelejä omana osionaan, ja jos pelejä ei ole, mainospaikan vieressä (puhelimessa sen yllä). */
  const ajanPaikka = !a.ajankohtaista.ensin ? "perassa" : d.pelit.length ? "yla" : "ensin";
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
        {d.vuosikymmenet.length > 0 && <Vuosikymmenet lista={d.vuosikymmenet} entry={lahde("vuosikymmen")} />}
        {paivanPelit("tietokone")}
        {osioEnsin && <div id="osiot" className="kr3-osiot">{lohkot[0]}</div>}
        {/* Kärkiosio ennen valitsinta (Heikki 25.12.2026): kuvat kertovat heti, mistä sivulla on kyse. */}
        {a.lajit && <Lajivalitsin nimi={a.lajit.nimi} omatSivut={a.lajit.omatSivut} osiot={osiot.filter((o) => !o.henkilot).map((o) => ({ slug: o.slug, nimi: o.chip }))} entry={lahde("tunnusosa")} />}
        {d.seurat.length > 0 && <Seuravalitsin nimi={a.seurat!.nimi} ryhmat={d.seurat} entry={lahde("tunnusosa")} />}
        {ajanPaikka === "yla" && ajankohtaista}
        {pelit(osioEnsin ? undefined : "tietokone")}
        <div className="kr3-ajan-alue" data-tyhja={ajankohtaista && ajanPaikka !== "yla" ? undefined : ""}>
          {ajanPaikka === "ensin" && ajankohtaista}
          {paikka(0)}
          {ajanPaikka === "perassa" && ajankohtaista}
        </div>
        <div id={osioEnsin ? undefined : "osiot"} className="kr3-osiot">
          {kaista(-1)}
          {sirut.length > 0 && <Aikajana sirut={sirut} nimi={a.aikajananNimi} entry={lahde("tunnusosa")}>{lohkot.slice(0, sirut.length)}</Aikajana>}
          {d.sijoitukset.length > 0 && <Sijoitusnauha nimi={a.sijoitukset!.nimi} vuodet={d.sijoitukset} entry={lahde("tunnusosa")} />}
          {lohkot.slice(osioEnsin ? 1 : sirut.length)}
        </div>
        <Suosittelevat kortit={d.suositukset} entry={lahde("suositus")} />
        <Muualla {...a.muualla} />
      </PelattuTila>
    </main>
  );
}
