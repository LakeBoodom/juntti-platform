// PÄIVÄN VISA 2.0 — tuloskortti (CD Loppi.dc.html). Päivän päivämäärä ja lööppirivit (paivan_visa_paivat.loppi) sekä
// pelatun päivän tulosleima. Muodot: "kortti" (tulosnäkymä ja etusivun pelaamaton kortti) ja "mini" (ei käytössä vielä).
// Jakokuva 1200 × 630 piirretään samoista tiedoista palvelimella: app/og/paivan-visa/route.tsx.
// Rivin koko pisimmän sanan mukaan (KORTTISÄÄNTÖ): min(CD:n koko, 100cqw / (pisin sana × kerroin)); kalibrointi loppi.css.
import type { CSSProperties } from "react";
import { pvmLyhyt, viikonpaiva } from "@/lib/tanaan/pvm";
import "./loppi.css";

const pisin = (t: string) => Math.max(4, ...t.split(/[\s\-–]+/).map((w) => w.length));

export default function Loppi({ pvm, juhla, rivit, leima, arkisto = false, ylarivi = true, julkaisija }: {
  pvm: string;
  juhla: string | null;
  rivit: string[];
  /** "6/7"; null = pelaamaton. */
  leima: string | null;
  /** Mennyt päivä: leima harmaana. */
  arkisto?: boolean;
  /** Brändi + nimiö korttiin (etusivulla pois: osio-otsikko kertoo saman). */
  ylarivi?: boolean;
  julkaisija: string;
}) {
  const vp = viikonpaiva(pvm);
  const lyhyt = pvmLyhyt(pvm);
  const nayta = rivit.slice(0, 6);
  return (
    <div className="tv-lp" role="img" aria-label={`Päivän visa ${vp} ${lyhyt}: ${nayta.join(". ")}${leima ? `. Tulos ${leima}` : ""}`}>
      {ylarivi && (
        <div className="tv-lp-top" aria-hidden="true">
          <span className="tv-lp-brand"><span className="tv-lp-dot" />{julkaisija}</span>
          <span className="tv-lp-name">PÄIVÄN VISA</span>
        </div>
      )}
      <div className="tv-lp-body" aria-hidden="true">
        <div className="tv-lp-db">
          <span className="tv-lp-wd"><span>{vp}</span></span>
          <div className="tv-lp-d">{lyhyt}</div>
          {juhla && <span className="tv-lp-j">{juhla}</span>}
        </div>
        <div className="tv-lp-rows">
          {nayta.map((r, i) => (
            <div key={i} className={`tv-lp-row${i === 0 ? " lead" : i % 2 ? " g" : ""}`} style={{ "--lw": pisin(r) } as CSSProperties}>{r}</div>
          ))}
        </div>
      </div>
      {leima && <div className="tv-lp-foot" aria-hidden="true"><span className={`tv-lp-stamp${arkisto ? " ark" : ""}`}>{leima}</span></div>}
    </div>
  );
}
