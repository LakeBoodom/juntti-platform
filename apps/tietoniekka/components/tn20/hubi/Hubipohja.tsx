// HUBIPOHJA: perhehubien yhteinen runko (vaiheet 3–6). Hub antaa koukun, tekstin, laatat ja päivän pelin; osiot, listat ja
// Muut pelit ovat samat kaikissa. Uusi hubi ei tuo omia versioita näistä.
import type { ReactNode } from "react";
import Mainospaikka from "@/components/tn20/runko3/Mainospaikka";
import { Suosittelevat } from "@/components/tn20/runko3/Osat";
import TuplaLevea from "@/components/tn20/runko3/TuplaLevea";
import TuplaPromo from "@/components/tn20/runko3/TuplaPromo";
import "@/components/tn20/runko3/runko3.css";
import "@/components/tn20/runko3/runko3-tietokone.css";
import type { Suosituskortti } from "@/lib/kokoelmat/runko3/data";
import { PELIPERHEET, type PerheAvain } from "@/lib/peliperheet";
import Perhekortti from "./Perhekortti";
import "./hubi.css";
import "./hubipohja.css";

export function HubiHero({ nimi, koukku, teksti, paivan, laatat }: {
  nimi: string;
  koukku: string;
  teksti: string;
  /** Tilarivi ja päivän peli. */
  paivan: ReactNode;
  /** Pelien laatat (SVG 80 × 64), näkyvät tietokoneella. */
  laatat: ReactNode;
}) {
  return (
    <header className="hb-hero">
      <div className="hb-hero-sis">
        <div className="hb-alku"><p className="hb-yla">{nimi}</p><h1 className="hb-koukku">{koukku}</h1></div>
        <div className="hb-paivan">{paivan}</div>
        <div className="hb-loppu"><p className="hb-teksti">{teksti}</p><div className="hb-laatat" aria-hidden="true">{laatat}</div></div>
      </div>
    </header>
  );
}

export function HubiOsio({ id, otsikko, entry, children }: { id: string; otsikko: string; /** Mittauksen lähde. */ entry?: string; children: ReactNode }) {
  return <section id={id} className="hb-osio" aria-labelledby={`${id}-h`} data-tn-entry={entry}><h2 id={`${id}-h`}>{otsikko}</h2>{children}</section>;
}

/** Neljä muuta perhettä. */
export function MuutPelit({ oma, entry }: { oma: PerheAvain; entry?: string }) {
  return <HubiOsio id="muut-pelit" otsikko="Muut pelit" entry={entry}><div className="hb-perheet">{PELIPERHEET.filter((p) => p.avain !== oma).map((p) => <Perhekortti key={p.avain} perhe={p} />)}</div></HubiOsio>;
}

/** Laura ja Mikko suosittelevat pienellä juontajakuvalla. */
export function HubiSuositukset({ kortit, entry }: { kortit: Suosituskortti[]; entry: string }) {
  return <div className="kr3"><Suosittelevat kortit={kortit} entry={entry} pieni /></div>;
}

/** Promopaikka: Tupla tai kuitti kirjastosta, puhelimessa mainos 300 × 250, tietokoneella leveä tai kapea. */
export function HubiTupla({ aihe, href, entry }: { aihe: string; href: string; entry: string }) {
  return (
    <div className="kr3">
      <Mainospaikka entry={entry}><TuplaPromo aihe={aihe} href={href} muoto="mainos" /></Mainospaikka>
      <div className="hb-promokaista">
        <div className="kr3-kaista" data-muoto="levea"><div className="kr3-levea" data-koko="levea" data-tn-entry={entry} data-promo="tupla"><TuplaLevea aihe={aihe} href={href} /><TuplaPromo aihe={aihe} href={href} muoto="kapea" /></div></div>
      </div>
    </div>
  );
}
