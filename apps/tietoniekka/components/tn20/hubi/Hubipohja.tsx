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

export function HubiHero({ nimi, koukku, teksti, paivan, kuva, laatat, laajuus }: {
  nimi: string;
  koukku: string;
  teksti: string;
  /** Tilarivi ja päivän peli. */
  paivan?: ReactNode;
  /** Juontajakuva päivän pelin paikalla hubissa, jossa ei ole päivän peliä (Porukalle). Läpinäkyvä, suoraan heron pohjalla. */
  kuva?: { src: string; srcSet: string; leveys: number; korkeus: number };
  /** Pelien laatat (SVG 80 × 64), näkyvät tietokoneella. */
  laatat?: ReactNode;
  /** Montako pelimuotoa ja peliä (luvut datasta). */
  laajuus?: string;
}) {
  return (
    <header className="hb-hero">
      <div className="hb-hero-sis" data-kuva={kuva ? "" : undefined}>
        <div className="hb-alku"><p className="hb-yla">{nimi}</p><h1 className="hb-koukku">{koukku}</h1></div>
        {paivan && <div className="hb-paivan">{paivan}</div>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {kuva && <img className="hb-juontajat" src={kuva.src} srcSet={kuva.srcSet} sizes="(min-width: 940px) 460px, 220px" alt="" width={kuva.leveys} height={kuva.korkeus} fetchPriority="high" />}
        <div className="hb-loppu"><p className="hb-teksti">{teksti}</p>{laajuus && <p className="hb-laajuus">{laajuus}</p>}{laatat && <div className="hb-laatat" aria-hidden="true">{laatat}</div>}</div>
      </div>
    </header>
  );
}

export function HubiOsio({ id, otsikko, merkki, entry, children }: { id: string; otsikko: string; /** Pieni kultainen merkintä otsikon perässä ("Uusi joka päivä"). */ merkki?: string; /** Mittauksen lähde. */ entry?: string; children: ReactNode }) {
  const h = <h2 id={`${id}-h`}>{otsikko}</h2>;
  return <section id={id} className="hb-osio" aria-labelledby={`${id}-h`} data-tn-entry={entry}>{merkki ? <div className="hb-osio-paa">{h}<span className="hb-merkki">{merkki}</span></div> : h}{children}</section>;
}

/** Aiherivi: puhelimessa sivuun vieritettävä, tietokoneella rivittyvä. */
export const HubiAiheet = ({ aiheet, nimi }: { aiheet: { nimi: string; href: string }[]; /** Ruudunlukijalle. */ nimi: string }) =>
  <ul className="hb-aiheet" aria-label={nimi}>{aiheet.map((a) => <li key={a.href}><a href={a.href}>{a.nimi}</a></li>)}</ul>;

export const HubiLinkki = ({ href, children }: { href: string; children: ReactNode }) => <a className="hb-linkki" href={href}>{children}</a>;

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
