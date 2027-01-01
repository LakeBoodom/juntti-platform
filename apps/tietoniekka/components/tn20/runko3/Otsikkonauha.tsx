// OTSIKKONAUHA (Claude Design "E · Otsikkonauha", Heikki 30.12.2026) — kokoelmasivun yläosa: nimi (sivun ainoa h1), myyntiteksti
// ja pelimuotorivi kokoelman värisellä nauhalla. Avausvisan kortti (Sisaanheitto) nousee nauhan alareunan päälle.
import "@/components/tn20/kokoelma/varafontti.css";
import "./otsikkonauha.css";
import type { CSSProperties, ReactNode } from "react";
import { katko } from "@/lib/kokoelmat/data";
import type { Runko3Data } from "@/lib/kokoelmat/runko3/data";
import { leveinRivi, nimenRivit, pelimuotorivi } from "@/lib/kokoelmat/runko3/nauha";
import { Haastepalkki } from "./Pelattu";

export default function Otsikkonauha({ d, children }: { d: Runko3Data; /** Avausvisan kortti. */ children: ReactNode }) {
  const { a, laskuri, haaste } = d;
  const rivit = nimenRivit(a.kokoelma.nimi);
  return (
    <>
      <header className="on-nauha">
        <div className="on-sisus">
          <div className="on-ylos">
            <h1 className="on-nimi" data-rivit={rivit.length} style={{ "--em": leveinRivi(rivit) } as CSSProperties}>
              {rivit.map((r, i) => <span key={r} data-pisteet={/[äöå]/i.test(r) || undefined}>{r}{i < rivit.length - 1 && " "}</span>)}
            </h1>
            <div className="on-teksti">
              <p className="on-myynti">{katko(a.koukku)}</p>
              {laskuri && <p className="kr3-laskuri-iso">{laskuri.paivia > 0 && <><b>{laskuri.paivia}</b>{" "}</>}<span>{katko(laskuri.teksti)}</span></p>}
              {haaste && <Haastepalkki {...haaste} />}
            </div>
          </div>
          {/* Päivän pelit ovat puhelimessa eri kohdassa kuin tietokoneella, joten kumpikin leveys näyttää oman rivinsä. */}
          {(["puhelin", "tietokone"] as const).map((leveys) => {
            const linkit = pelimuotorivi(d, leveys);
            return linkit.length > 0 && (
              <nav key={leveys} className={`on-muodot kr3-${leveys}`} aria-label={a.pelit.otsikko}>
                {linkit.map((l) => <a key={l.nimi} href={l.href}>{l.nimi}</a>)}
              </nav>
            );
          })}
        </div>
      </header>
      {children}
    </>
  );
}
