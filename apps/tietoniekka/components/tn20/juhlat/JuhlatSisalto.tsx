// JUHLAT-SIVUN SISÄLTÖ (CD "Juhlat ja pyhät – uudistus", Heikki 14.12.2026 + korjauskierros samana päivänä).
//   joulukausi 1.12.–6.1.: pelit → visapaketti → joulun visat → lasten saareke → "Joulun jälkeen" (2 juhlaa) → ympäri vuoden → sirut
//   muulloin:              "Tulossa" (2 juhlaa) → ympäri vuoden → joulu yhtenä avattavana korttina → sirut
// Kaikki visalinkit ovat aina palvelimen HTML:ssä. Yksi kuvakortti, muut visat neutraaleina riveinä: pelit tunnistaa väristä.
import { katko } from "@/lib/kokoelmat/data";
import type { RunkoVisa } from "@/lib/kokoelmat/tyypit";
import type { Joulupelit } from "@/lib/joulupelit";
import type { LastenListaKortti } from "@/lib/lapset/data";
import type { SivuPaketti } from "@/lib/lapset/paketti";
import { korttiHref, metarivi, sarjaNimi, type PakettiRivi } from "@/lib/visapaketit";
import Kausipelit from "@/components/tn20/kausipelit/Kausipelit";
import { LastenPakettiRivi, LastenVisaKortti } from "@/components/tn20/lapset/LastenKortit";
import { KorttiA } from "@/components/tn20/runko/KokoelmaRunko";
import Tanaan from "./Tanaan";
import "./juhlat.css";

export type JuhlaKortti = { slug: string; pvm: string; nimi: string; visa: RunkoVisa };
export type Siru = { slug: string; nimi: string; href: string };
export type Joulukausi = {
  pelit: Joulupelit | null;
  paketti: PakettiRivi | null;
  aikuiset: RunkoVisa[];
  lapset: LastenListaKortti[];
  lastenPaketti: SivuPaketti | null;
  lapsetHref: string;
  visoja: number;
  /** Päivän joulupelin osoite (TÄNÄÄN-merkki). */
  tanaan: string | null;
};

const nuoli = <span className="jv-nuoli" aria-hidden="true">→</span>;
/** Piilossa, kunnes Jouluhaaste asettaa kortille data-pelattu-attribuutin. */
const tehty = <span className="jv-tehty"><span aria-hidden="true">✓</span><span className="jv-sr">Pelattu</span></span>;

function VisaRivi({ v, tanaan }: { v: RunkoVisa; tanaan?: boolean }) {
  return (
    <li>
      <a className="jv-rivi" data-visa-id={v.id} href={v.href}>
        <span className="jv-teksti">
          <span className="jv-nimi">{v.nimi}</span>
          {v.meta && <span className="tn-card-meta">{v.meta}</span>}
        </span>
        {tehty}
        {nuoli}
      </a>
      {tanaan && <Tanaan />}
    </li>
  );
}

/** "Laskiainen – pulkkamäestä pullapöytään" → "Pulkkamäestä pullapöytään": juhlan nimi on jo kortin otsikkona. */
function visanLisa(juhla: string, visa: string): string | null {
  if (visa === juhla) return null;
  const osa = visa.split(" – ");
  const alku = (s: string) => s.toLowerCase().replace(/\s/g, "");
  if (osa.length > 1 && alku(osa[0]) === alku(juhla)) return osa[1].charAt(0).toUpperCase() + osa.slice(1).join(" – ").slice(1);
  return visa;
}

function JuhlaKortit({ otsikko, juhlat, eka }: { otsikko: string; juhlat: JuhlaKortti[]; eka?: boolean }) {
  if (!juhlat.length) return null;
  return (
    <section className="rk-osio" data-eka={eka || undefined} aria-labelledby="jv-seuraavat-h">
      <h2 id="jv-seuraavat-h" className="rk-h2 rk-h2--pieni">{otsikko}</h2>
      <ul className="jv-lista jv-lista--2">
        {juhlat.map((j) => {
          const lisa = visanLisa(j.nimi, j.visa.nimi);
          return (
            <li key={j.slug}>
              <a className="jv-rivi jv-juhlakortti" data-visa-id={j.visa.id} href={j.visa.href}>
                <span className="jv-pvm">{j.pvm}</span>
                <span className="jv-teksti">
                  <span className="jv-juhla">{katko(j.nimi)}</span>
                  {lisa && <span className="tn-card-meta">{katko(lisa)}</span>}
                </span>
                {nuoli}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Paketti({ p, tanaan }: { p: PakettiRivi; tanaan: boolean }) {
  return (
    <div className="rk-osio jv-paketti">
      <div>
        <a className="jv-paketti-kortti" href={korttiHref(p)}>
          <span className="jv-paketti-teksti">
            <span className="jv-paketti-laji">Visapaketti</span>
            <span className="jv-paketti-nimi">{katko(p.sarja ? sarjaNimi(p.sarja) : p.otsikko)}</span>
            <span className="tn-card-meta">{metarivi(p, p.kierroksia, p.kysymyksia).join(" · ")}</span>
          </span>
          <span className="tn-card-cta">Pelaa →</span>
        </a>
        {tanaan && <Tanaan />}
      </div>
    </div>
  );
}

function Joulu({ j }: { j: Joulukausi }) {
  const [nosto, ...loput] = j.aikuiset;
  return (
    <>
      {j.pelit && <div className="rk-osio" data-eka=""><Kausipelit pelit={j.pelit} paikka="juhlat" tanaan={j.tanaan} /></div>}
      {j.paketti && <Paketti p={j.paketti} tanaan={j.tanaan === korttiHref(j.paketti)} />}
      {nosto && (
        <section id="osio-joulu" className="rk-osio" aria-labelledby="jv-visat-h">
          <div className="rk-osio-otsake">
            <h2 id="jv-visat-h" className="rk-h2">Joulun visat</h2>
            <span className="rk-osio-maara" data-haaste-visat="">0/{j.visoja} pelattu</span>
          </div>
          <div className="jv-visat">
            <div className="jv-nosto">
              <KorttiA v={{ ...nosto, muoto: "A", nro: 0 }} />
              {j.tanaan === nosto.href && <Tanaan />}
            </div>
            <ul className="jv-lista">{loput.map((v) => <VisaRivi key={v.id} v={v} tanaan={j.tanaan === v.href} />)}</ul>
          </div>
        </section>
      )}
      {j.lapset.length > 0 && (
        <section className="rk-osio" aria-labelledby="jv-lapset-h">
          <div className="lps-saareke jv-lapset">
            <div className="jv-lapset-yla">
              <h2 id="jv-lapset-h">Lasten jouluvisat</h2>
              <a href={j.lapsetHref}>Kaikki lasten visat <span aria-hidden="true">→</span></a>
            </div>
            <ul className="lps-visat">
              {j.lapset.map((v) => (
                <li key={v.slug}>
                  <LastenVisaKortti v={v} yhdenAiheen merkki={tehty} />
                  {j.tanaan === `/visa/${v.slug}` && <Tanaan />}
                </li>
              ))}
            </ul>
            {j.lastenPaketti && <LastenPakettiRivi p={j.lastenPaketti} />}
          </div>
        </section>
      )}
    </>
  );
}

export default function JuhlatSisalto({ joulu, seuraavat, ympariVuoden, sirut, joulunVisat, viimeJuhla }: {
  /** null = joulukauden ulkopuolella */
  joulu: Joulukausi | null;
  seuraavat: JuhlaKortti[];
  ympariVuoden: RunkoVisa[];
  sirut: Siru[];
  /** Kauden ulkopuolella joulun visat avattavana korttina. */
  joulunVisat: RunkoVisa[];
  /** Joulu on viimeisin juhla (7.1. alkaen seuraavaan juhlaan asti): kortti saa otsikon. */
  viimeJuhla: boolean;
}) {
  return (
    <>
      {joulu && <Joulu j={joulu} />}
      <JuhlaKortit otsikko={joulu ? "Joulun jälkeen" : "Tulossa"} juhlat={seuraavat} eka={!joulu} />
      {ympariVuoden.length > 0 && (
        <section className="rk-osio" aria-labelledby="jv-aina-h">
          <h2 id="jv-aina-h" className="rk-h2 rk-h2--pieni">Ympäri vuoden</h2>
          <ul className="jv-lista jv-lista--2">{ympariVuoden.map((v) => <VisaRivi key={v.id} v={v} />)}</ul>
        </section>
      )}
      {!joulu && joulunVisat.length > 0 && (
        <section id="joulu" className="rk-osio" aria-label={viimeJuhla ? undefined : "Joulu"} aria-labelledby={viimeJuhla ? "jv-viime-h" : undefined}>
          {viimeJuhla && <h2 id="jv-viime-h" className="rk-h2 rk-h2--pieni">Viime juhla</h2>}
          <details className="jv-avattava">
            <summary className="jv-rivi">
              <span className="jv-teksti">
                <span className="jv-juhla">Joulu</span>
                <span className="tn-card-meta">{joulunVisat.length} visaa</span>
              </span>
              <span className="jv-avaa" aria-hidden="true" />
            </summary>
            <ul className="jv-lista jv-lista--2 jv-avattu">{joulunVisat.map((v) => <VisaRivi key={v.id} v={v} />)}</ul>
          </details>
        </section>
      )}
      <nav id="juhlat" className="rk-osio" aria-labelledby="jv-kaikki-h">
        <h2 id="jv-kaikki-h" className="rk-h2 rk-h2--pieni">Kaikki juhlat</h2>
        <ul className="jv-sirut">{sirut.map((s) => <li key={s.slug}><a href={s.href}>{s.nimi}</a></li>)}</ul>
      </nav>
    </>
  );
}

/** Juhlan laskuri heroon (sama ulkoasu kuin Vaalilaskuri). Juhlapäivänä tervehdys. */
export function Juhlalaskuri({ paivia, ill, tervehdys }: { paivia: number; ill: string; tervehdys: string }) {
  return (
    <p className="rk-laskuri">
      {paivia > 0 && <span className="rk-laskuri-luku">{paivia}</span>}{" "}
      <span className="rk-laskuri-teksti">{paivia > 0 ? `${paivia === 1 ? "päivä" : "päivää"} ${ill}` : tervehdys}</span>
    </p>
  );
}
