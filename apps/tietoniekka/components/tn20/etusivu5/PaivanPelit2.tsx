"use client";
// PÄIVÄN VISA 2.0 — etusivun Päivän pelit (CD Etusivu.dc.html, toteutusbrief 9.12.2026 vaihe 3).
// Pelaamaton: Päivän visa pääpaikalla (Putki + tuloskortti ilman leimaa + "Pelaa päivän visa") ja muut päiväpelit
// kompaktina rivinä. Pelattu: Putki, tulosrivi (leima + "Katso vastaukset") ja muut päiväpelit isoina kortteina.
// Synttärisankarin erillinen kortti ei ole tässä: henkilö on Päivän visan kysymys 4 (brief §4).
// Pelattu-tila luetaan selaimesta (tn_pv2_<pvm>). Ettei sivu hyppää paluukäynnillä, pieni skripti asettaa
// data-pelattu-attribuutin ennen piirtoa; CSS näyttää oikean muodon heti, React täydentää leiman ja putken.
import { useEffect, useState, type CSSProperties } from "react";
import Loppi from "@/components/tn20/tanaan/Loppi";
import Putki from "@/components/tn20/tanaan/Putki";
import { PeliIkoniSvg } from "@/components/tn20/runko/PeliIkoni";
import type { PeliIkoni } from "@/lib/pelimuodot";
import { luePutki, lueEteneminen, type Putki as PutkiData } from "@/lib/tanaan/tallennus";
import { pvmPieni } from "@/lib/tanaan/pvm";
import "./paivanpelit2.css";

type Peli = { nimi: string; lyhyt: string; href: string; ikoni: PeliIkoni; vari: string };

const pisin = (t: string) => Math.max(4, ...t.split(/[\s­]+/).map((w) => w.length));

export default function PaivanPelit2({ pvm, tanaan, pitka, juhla, loppi, julkaisija, href, mikaMaaHref }: {
  pvm: string;
  tanaan: string;
  /** "Keskiviikko 9.12." osion otsikkoriville */
  pitka: string;
  juhla: string | null;
  loppi: string[];
  julkaisija: string;
  /** Pelin osoite (esikatselussa ?pvm=) */
  href: string;
  mikaMaaHref: string;
}) {
  const [putki, setPutki] = useState<PutkiData>({ pituus: 0, viimeisin: null, tanaan });
  const [oikein, setOikein] = useState<number | null>(null);
  const [pelattu, setPelattu] = useState(false);
  useEffect(() => {
    const e = lueEteneminen(pvm);
    setPelattu(!!e?.valmis);
    setOikein(e?.valmis ? e.oikein ?? null : null);
    setPutki(luePutki());
  }, [pvm]);

  const pelit: Peli[] = [
    { nimi: "Mikä maa?", lyhyt: "Mikä maa?", href: mikaMaaHref, ikoni: "kartta", vari: "a" },
    { nimi: "Junankuljettaja", lyhyt: "Junan­kuljettaja", href: "/peli/junankuljettaja", ikoni: "ketju", vari: "b" },
    { nimi: "Päivän Kumpi?", lyhyt: "Päivän Kumpi?", href: "/kumpi/paivan", ikoni: "kumpi", vari: "c" },
  ];
  /* Ennen piirtoa: pelattu-tila localStoragesta (sama avain kuin pelissä). */
  const skripti = `(function(){try{var e=JSON.parse(localStorage.getItem(${JSON.stringify(`tn_pv2_${pvm}`)})||"null");if(e&&e.valmis===true)document.getElementById("tn-pv2").setAttribute("data-pelattu","")}catch(_){}})();`;

  return (
    <section id="tn-pv2" className="tn-es-pp tn-pv2" aria-labelledby="tn-es-pp-h" data-tn-entry="etusivu:paivan-pelit" data-pelattu={pelattu ? "" : undefined} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: skripti }} />
      <div className="tn-es-pp-paa">
        <h2 id="tn-es-pp-h" className="tn-es-h2 tn-es-h2--iso">Päivän pelit</h2>
        <span className="tn-es-pp-pvm">{pitka}</span>
      </div>

      {/* Pelaamaton */}
      <div className="tn-pv2-main tn-pv2-uusi">
        <div className="tn-pv2-card">
          <Putki putki={putki} />
          <Loppi pvm={pvm} juhla={juhla} rivit={loppi} leima={null} julkaisija={julkaisija} />
          <div className="tn-pv2-act">
            <a className="tn-cta-lime tn-pv2-cta" href={href} data-tn-entry="etusivu:paivan-visa">
              Pelaa päivän visa <Nuoli />
            </a>
          </div>
        </div>
        <ul className="tn-pv2-side" aria-label="Muut päivän pelit">
          {pelit.map((p) => (
            <li key={p.href}>
              <a className="tn-pv2-mini" href={p.href}>
                <span className="tn-pv2-gi" aria-hidden="true"><PeliIkoniSvg ikoni={p.ikoni} /></span>
                <span className="tn-pv2-mt">{p.lyhyt}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Pelattu */}
      <div className="tn-pv2-pelattu">
        <Putki putki={putki} />
        <div className="tn-pv2-done">
          <div className="tn-pv2-dl"><span className="tn-pv2-dk">Päivän visa · {pvmPieni(pvm)}</span></div>
          <span className="tn-pv2-stamp" aria-label={oikein != null ? `Tulos ${oikein}/7` : "Pelattu"}>{oikein != null ? `${oikein}/7` : "✓"}</span>
          <a className="tn-pv2-sec" href={href}>Katso vastaukset</a>
        </div>
        <ul className="tn-pv2-big" aria-label="Muut päivän pelit">
          {pelit.map((p) => (
            <li key={p.href}>
              <a className={`tn-pv2-g ${p.vari}`} href={p.href}>
                <span className="tn-pv2-gi" aria-hidden="true"><PeliIkoniSvg ikoni={p.ikoni} /></span>
                <span className="tn-pv2-gt" style={{ "--lw": pisin(p.lyhyt) } as CSSProperties}>{p.lyhyt}</span>
                <span className="tn-pv2-gb" aria-hidden="true">Pelaa</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Nuoli() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
