// JUHLAT-SIVUN SISÄLTÖ (CD "Juhlat ja pyhät – uudistus" vaihe 1, Heikki 14.12.2026): yksi juhla kerrallaan.
//   kaudella: pelit → visapaketti → juhlan visat (yksi kuvakortti + loput riveinä) → lasten visat → muut juhlat listana
//   muulloin: kaikki juhlat listana, lähin ensin
// Aiemmin jokaisella juhlalla oli oma osio ja kuvakortti (mobiilissa ~8 000 px). Kaikki visalinkit ovat edelleen
// palvelimen HTML:ssä. Kuva vain yhdellä visalla: pelit tunnistaa väristä, joten visat pysyvät neutraaleina.
import { katko, type RunkoData } from "@/lib/kokoelmat/data";
import type { RunkoVisa } from "@/lib/kokoelmat/tyypit";
import type { Joulupelit } from "@/lib/joulupelit";
import { korttiHref, metarivi, sarjaNimi, type PakettiRivi } from "@/lib/visapaketit";
import Kausipelit from "@/components/tn20/kausipelit/Kausipelit";
import { KorttiA } from "@/components/tn20/runko/KokoelmaRunko";
import RunkoMetapeli from "@/components/tn20/runko/RunkoMetapeli";
import "./juhlat.css";

/** Listan juhla: päivä, nimi ja visat. Yli kahden visan juhla (joulu) on avattava rivi. */
export type ListanJuhla = { slug: string; pvm: string; nimi: string; visat: RunkoVisa[] };
export type JuhlanVisat = { slug: string; otsikko: string; aikuiset: RunkoVisa[]; lapset: RunkoVisa[]; lastenOtsikko: string };

const nuoli = <span className="jv-nuoli" aria-hidden="true">→</span>;

function VisaRivi({ v }: { v: RunkoVisa }) {
  return (
    <li>
      <a className="jv-rivi" data-visa-id={v.id} href={v.href}>
        <span className="jv-teksti">
          <span className="jv-nimi">{katko(v.nimi)}</span>
          {v.meta && <span className="tn-card-meta">{v.meta}</span>}
        </span>
        {nuoli}
      </a>
    </li>
  );
}

/** "Laskiainen – pulkkamäestä pullapöytään" → "Pulkkamäestä pullapöytään": juhlan nimi on jo rivin otsikkona. */
function visanLisa(juhla: string, visa: string): string | null {
  if (visa === juhla) return null;
  const osa = visa.split(" – ");
  const alku = (s: string) => s.toLowerCase().replace(/\s/g, "");
  if (osa.length > 1 && alku(osa[0]) === alku(juhla)) return osa[1].charAt(0).toUpperCase() + osa.slice(1).join(" – ").slice(1);
  return visa;
}

function JuhlaRivi({ j }: { j: ListanJuhla }) {
  const otsake = (lisa: string | null) => (
    <>
      <span className="jv-pvm">{j.pvm}</span>
      <span className="jv-teksti">
        <span className="jv-juhla">{katko(j.nimi)}</span>
        {lisa && <span className="tn-card-meta">{katko(lisa)}</span>}
      </span>
    </>
  );
  if (j.visat.length > 2) {
    return (
      <li>
        <details className="jv-avattava">
          <summary className="jv-rivi">{otsake(`${j.visat.length} visaa`)}<span className="jv-avaa" aria-hidden="true" /></summary>
          <ul className="jv-avattu">{j.visat.map((v) => <VisaRivi key={v.id} v={v} />)}</ul>
        </details>
      </li>
    );
  }
  return (
    <>
      {j.visat.map((v) => (
        <li key={v.id}>
          <a className="jv-rivi" data-visa-id={v.id} href={v.href}>{otsake(visanLisa(j.nimi, v.nimi))}{nuoli}</a>
        </li>
      ))}
    </>
  );
}

function Paketti({ p }: { p: PakettiRivi }) {
  return (
    <div className="rk-osio jv-paketti">
      <a className="jv-paketti-kortti" href={korttiHref(p)}>
        <span className="jv-paketti-teksti">
          <span className="jv-paketti-laji">Visapaketti</span>
          <span className="jv-paketti-nimi">{katko(p.sarja ? sarjaNimi(p.sarja) : p.otsikko)}</span>
          <span className="tn-card-meta">{metarivi(p, p.kierroksia, p.kysymyksia).join(" · ")}</span>
        </span>
        <span className="tn-card-cta">Pelaa →</span>
      </a>
    </div>
  );
}

export default function JuhlatSisalto({ d, pelit, juhla, muut, muutOtsikko }: {
  d: RunkoData;
  pelit: Joulupelit | null;
  juhla: JuhlanVisat | null;
  muut: ListanJuhla[];
  muutOtsikko: string;
}) {
  const [nosto, ...loput] = juhla?.aikuiset ?? [];
  return (
    <>
      {/* "2/13 pelattu" palaavalle pelaajalle (täyttää .rk-osio-maara-kentän). */}
      <RunkoMetapeli paalla={false} esikatselu={false} mastery={d.k.mastery.name} ikoni={d.k.mastery.icon} visaIdt={d.jarjestys.map((v) => v.id)} />
      {pelit && <div className="rk-osio" data-eka=""><Kausipelit pelit={pelit} paikka="juhlat" /></div>}
      {d.paketti && <Paketti p={d.paketti} />}
      {juhla && nosto && (
        <section id={`osio-${juhla.slug}`} className="rk-osio" data-osio={juhla.slug} aria-labelledby="jv-visat-h">
          <div className="rk-osio-otsake">
            <h2 id="jv-visat-h" className="rk-h2">{juhla.otsikko}</h2>
            <span className="rk-osio-maara" />
          </div>
          <div className="jv-visat">
            <KorttiA v={{ ...nosto, muoto: "A", nro: 0 }} />
            <ul className="jv-lista">{loput.map((v) => <VisaRivi key={v.id} v={v} />)}</ul>
          </div>
        </section>
      )}
      {juhla && juhla.lapset.length > 0 && (
        <section className="rk-osio" data-osio={`${juhla.slug}-lapset`} aria-labelledby="jv-lapset-h">
          <div className="rk-osio-otsake">
            <h2 id="jv-lapset-h" className="rk-h2 rk-h2--pieni">{juhla.lastenOtsikko}</h2>
            <span className="rk-osio-maara" />
          </div>
          <ul className="jv-lista jv-lista--2">{juhla.lapset.map((v) => <VisaRivi key={v.id} v={v} />)}</ul>
        </section>
      )}
      <section id="juhlat" className="rk-osio" data-eka={!pelit || undefined} aria-labelledby="jv-muut-h">
        <h2 id="jv-muut-h" className="rk-h2 rk-h2--pieni">{muutOtsikko}</h2>
        <ul className="jv-lista jv-lista--2">{muut.map((j) => <JuhlaRivi key={j.slug} j={j} />)}</ul>
      </section>
    </>
  );
}

/** Lähimmän juhlan laskuri heroon (sama ulkoasu kuin Vaalilaskuri). Juhlapäivänä tervehdys. */
export function Juhlalaskuri({ paivia, ill, pvm, tervehdys }: { paivia: number; ill: string; pvm: string; tervehdys: string }) {
  return (
    <p className="rk-laskuri">
      {paivia > 0 ? (
        <>
          <span className="rk-laskuri-luku">{paivia}</span>
          <span className="rk-laskuri-teksti">
            {paivia === 1 ? "päivä" : "päivää"} {ill}
            <span className="rk-laskuri-pvm">{pvm}</span>
          </span>
        </>
      ) : (
        <span className="rk-laskuri-teksti">{tervehdys}</span>
      )}
    </p>
  );
}
