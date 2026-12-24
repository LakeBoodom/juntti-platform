// KOKOELMARUNKO 3 (CC_BRIEF_KOKOELMARUNKO_MUSIIKKI_PILOTTI, CD "Kokoelmasivun yhteinen runko" kierros 2, 24.12.2026).
// Hero ja sisäänheitto → pelit → mainospaikka 1 → Ajankohtaista → sisältöosiot (mainospaikat 2 ja 3) → suositukset →
// linkit muualle. Sisältö asetuksesta lib/kokoelmat/runko3/<slug>.ts, tyylit runko3.css.
// Tunnusosalle on kaksi paikkaa: `valinta` heti sisäänheiton alla (se, minkä takia kävijä tuli, esim. seuravalitsin) ja
// `sisallys` heti osioiden yläpuolella (osioiden sisällysluettelo, esim. aikajana).
// Mittaus: jokaisella lohkolla oma lähde kokoelma:<slug>:<lohko> (data-tn-entry → quiz_plays.entry, peli_tapahtumat.entry).
import "./runko3.css";
import type { CSSProperties, ReactNode } from "react";
import Crumbs from "@/components/tn20/Crumbs";
import { KokoelmaLd } from "@/components/tn20/KokoelmaLd";
import { katko, pisinSana } from "@/lib/kokoelmat/data";
import type { Runko3Data } from "@/lib/kokoelmat/runko3/data";
import Mainospaikka, { Promokortti } from "./Mainospaikka";
import { Ajankohtaista, Muualla, Henkiloosio, Sisaltoosio, Suosittelevat, Vuosikymmenet } from "./Osat";
import { PelattuTila } from "./Pelattu";
import PaivanPelit from "./PaivanPelit";
import Pelikortit from "./Pelikortit";
import Sisaanheitto from "./Sisaanheitto";

export default function KokoelmaRunko3({ d, valinta, sisallys }: { d: Runko3Data; valinta?: ReactNode; sisallys?: ReactNode }) {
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
          </div>
          {d.sisaanheitto && (
            <Sisaanheitto kokoelma={k.slug} visa={d.sisaanheitto} jatkot={d.jatkot} lahteet={{ eka: lahde("sisaanheitto"), jatko: lahde("seuraava") }} />
          )}
        </div>
        {valinta}
        {d.vuosikymmenet.length > 0 && <Vuosikymmenet lista={d.vuosikymmenet} entry={lahde("vuosikymmen")} />}
        {a.paivanPelit && <PaivanPelit otsikko={a.paivanPelit.otsikko} pelit={d.paivanPelit} entry={lahde("tunnusosa")} />}
        <Pelikortit otsikko={a.pelit.otsikko} pelit={d.pelit} kaikki={a.pelit.kaikki} entry={lahde("pelikortti")} />
        <div className="kr3-ajan-alue" data-tyhja={d.ajankohtaista.length ? undefined : ""}>
          {paikka(0)}
          {d.ajankohtaista.length > 0 && <Ajankohtaista rivit={d.ajankohtaista} entry={lahde("ajankohtaista")} />}
        </div>
        {sisallys}
        <div id="osiot">
          {osiot.map((o, i) => {
            const Osio = o.henkilot ? Henkiloosio : Sisaltoosio;
            return <Osio key={o.slug} osio={o} entry={lahde("osio")} mainos={i === 1 && i !== viimeinen ? paikka(1) : i === viimeinen ? paikka(2) : undefined} />;
          })}
        </div>
        <Suosittelevat kortit={d.suositukset} kuva={a.juontajat} entry={lahde("suositus")} />
        <Muualla {...a.muualla} />
      </PelattuTila>
    </main>
  );
}
