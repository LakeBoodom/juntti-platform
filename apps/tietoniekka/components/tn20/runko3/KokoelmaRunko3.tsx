// KOKOELMARUNKO 3 (CC_BRIEF_KOKOELMARUNKO_MUSIIKKI_PILOTTI, CD "Kokoelmasivun yhteinen runko" kierros 2, 24.12.2026).
// Hero ja sisäänheitto → pelit → mainospaikka 1 → Ajankohtaista → sisältöosiot (mainospaikat 2 ja 3) → suositukset →
// linkit muualle. Sisältö asetuksesta lib/kokoelmat/runko3/<slug>.ts, tyylit runko3.css.
// Asetus pelit.osionJalkeen: ensimmäinen sisältöosio ennen pelejä (Maantieto). Asetus karki: kärkiosio, sen alla valitsin
// (seurat tai lajit) ja vasta sitten pelit (Jääkiekko, Urheilu, Jalkapallo).
// Tunnusosalle on kaksi paikkaa: heti sisäänheiton alla (se, minkä takia kävijä tuli, esim. asetus `haku`) ja
// osioiden sisällysluettelo heti osioiden yläpuolella (aikajana tai sijoitusnauha).
// Mittaus: jokaisella lohkolla oma lähde kokoelma:<slug>:<lohko> (data-tn-entry → quiz_plays.entry, peli_tapahtumat.entry).
import "./runko3.css";
import type { CSSProperties, ReactNode } from "react";
import Crumbs from "@/components/tn20/Crumbs";
import { KokoelmaLd } from "@/components/tn20/KokoelmaLd";
import { katko, pisinSana } from "@/lib/kokoelmat/data";
import { pelienMaara, type Runko3Data } from "@/lib/kokoelmat/runko3/data";
import Aikajana from "./Aikajana";
import Haku from "./Haku";
import Lajivalitsin from "./Lajivalitsin";
import Mainospaikka, { Promokortti } from "./Mainospaikka";
import { Ajankohtaista, Muualla, Henkiloosio, Sisaltoosio, Suosittelevat, Vuosikymmenet } from "./Osat";
import { Haastepalkki, PelattuTila } from "./Pelattu";
import PaivanPelit from "./PaivanPelit";
import Pelikortit from "./Pelikortit";
import Seuravalitsin from "./Seuravalitsin";
import Sijoitusnauha from "./Sijoitusnauha";
import Sisaanheitto from "./Sisaanheitto";

export default function KokoelmaRunko3({ d, omatPelit }: { d: Runko3Data; /** Sivun omien pelien kortit pelit-osioon. */ omatPelit?: ReactNode }) {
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
  /* Aikajanan peräkkäiset yhden visan osiot tietokoneella pareittain vierekkäin (Juhlat: yksi visa juhlaa kohden). */
  const yksin = (i: number) => !!osiot[i]?.siru && osiot[i].visat.length === 1 && !mainos(i);
  const puolet = new Set<number>();
  osiot.forEach((_, i) => { if (!puolet.has(i) && yksin(i) && yksin(i + 1)) puolet.add(i).add(i + 1); });
  const lohkot = osiot.map((o, i) => {
    const Osio = o.henkilot ? Henkiloosio : Sisaltoosio;
    return <Osio key={o.slug} osio={o} puoli={puolet.has(i)} entry={lahde("osio")} mainos={mainos(i)} />;
  });
  const osioEnsin = !!a.karki || !!a.pelit.osionJalkeen;
  /* Aikajanan osiot ovat ensimmäisinä; nauha pysyy ylhäällä vain niiden ajan. */
  const sirut = osiot.flatMap((o) => (o.siru ? [{ slug: o.slug, ...o.siru }] : []));
  const ajankohtaista = d.ajankohtaista.length > 0 && <Ajankohtaista otsikko={a.ajankohtaista.otsikko} rivit={d.ajankohtaista} entry={lahde("ajankohtaista")} />;
  /* Ennen pelejä omana osionaan, ja jos pelejä ei ole, mainospaikan vieressä (puhelimessa sen yllä). */
  const ajanPaikka = !a.ajankohtaista.ensin ? "perassa" : pelienMaara(d.pelit) || omatPelit ? "yla" : "ensin";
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
        {a.paivanPelit && <PaivanPelit otsikko={a.paivanPelit.otsikko} pelit={d.paivanPelit} elavat={d.elavat} entry={lahde("tunnusosa")} />}
        {osioEnsin && <div id="osiot">{lohkot[0]}</div>}
        {/* Kärkiosio ennen valitsinta (Heikki 25.12.2026): kuvat kertovat heti, mistä sivulla on kyse. */}
        {a.lajit && <Lajivalitsin nimi={a.lajit.nimi} omatSivut={a.lajit.omatSivut} osiot={osiot.filter((o) => !o.henkilot).map((o) => ({ slug: o.slug, nimi: o.chip }))} entry={lahde("tunnusosa")} />}
        {d.seurat.length > 0 && <Seuravalitsin nimi={a.seurat!.nimi} ryhmat={d.seurat} entry={lahde("tunnusosa")} />}
        {ajanPaikka === "yla" && ajankohtaista}
        <Pelikortit kokoelma={k.slug} otsikko={a.pelit.otsikko} pelit={d.pelit} kaikki={a.pelit.kaikki} linkit={a.pelit.linkit} omat={omatPelit} entry={lahde("pelikortti")} />
        <div className="kr3-ajan-alue" data-tyhja={ajankohtaista && ajanPaikka !== "yla" ? undefined : ""}>
          {ajanPaikka === "ensin" && ajankohtaista}
          {paikka(0)}
          {ajanPaikka === "perassa" && ajankohtaista}
        </div>
        <div id={osioEnsin ? undefined : "osiot"}>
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
