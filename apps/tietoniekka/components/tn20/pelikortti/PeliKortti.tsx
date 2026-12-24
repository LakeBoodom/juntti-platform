// PELIKORTTI — pelimuodon hyväksytty kuvakortti: etusivun Valitse peli ja kokoelmasivujen Pelit-osio (Heikki 24.12.2026:
// sama komponentti, samat tekstit). Kortin tiedot rekisteristä ETUSIVUN_PELIMUODOT (lib/pelimuodot.ts); `href` vie kortista
// pelin tiettyyn aiheeseen. Kuvitus (pieni näkymä pelistä) niille peleille, joilla se on; muuten valokuva.
import "./pelikortti.css";
import type { CSSProperties } from "react";
import { Kuva, lw, pisin } from "@/components/tn20/etusivu5/osat";
import PeliKuvitus, { KUVITETUT } from "@/components/tn20/etusivu5/PeliKuvitus";
import type { EtusivunPelimuoto } from "@/lib/pelimuodot";

export default function PeliKortti({ peli: m, href = m.href, sar = 1, lukema }: {
  peli: EtusivunPelimuoto;
  href?: string;
  /** Kortteja rivillä (≥ 768 px, enintään 4), kuvan sizes-arvoon. */
  sar?: number;
  /** Sääniekan kuvituksen lukema. */
  lukema?: string | null;
}) {
  const sisus = (
    <>
      <span className="tn-es-peli-kuva">
        {KUVITETUT.has(m.slug)
          ? <PeliKuvitus slug={m.slug} lukema={lukema} />
          : <Kuva src={m.kuva} pos={m.kuvaPos} luokka="tn-es-peli-img" sizes={`(min-width: 768px) ${Math.round(1120 / Math.min(sar, 4))}px, 242px`} />}
      </span>
      {m.tila === "tulossa" && <span className="tn-es-leima">Tulossa</span>}
      <span className="tn-es-peli-teksti">
        {/* Lajimerkki, kun se eroaa nimestä (Järjestä-kortti 11.11.: "Järjestyspeli"). */}
        {m.laji !== m.nimi && (
          <span className="tn-es-laji" style={{ "--acc": m.aksentti } as CSSProperties}>
            <i aria-hidden="true" />
            <span className="tn-es-laji-teksti">{m.laji}</span>
          </span>
        )}
        {/* Mobiili (11.11.): nimi rivittyy tavutuskohdista (U+00AD); --lwt = pisin tavuosa, desktop --lw ennallaan. */}
        <span className="tn-es-peli-h" lang="fi" style={{ ...lw(m.nimi), "--lwt": pisin((m.tavut ?? m.nimi).replace(/\|/g, " ")) } as CSSProperties}>
          {m.tavut ? m.tavut.replace(/\|/g, "\u00AD") : m.nimi}
        </span>
        {m.etusivu_rivi && <span className="tn-es-peli-rivi">{m.etusivu_rivi}</span>}
        <span className="tn-es-peli-nuoli" aria-hidden="true">›</span>
      </span>
    </>
  );
  return m.tila === "tulossa"
    ? <div className="tn-es-peli" data-tulossa data-leve={m.leve || undefined} aria-disabled="true">{sisus}</div>
    : <a className="tn-es-peli" data-leve={m.leve || undefined} href={href}>{sisus}</a>;
}
