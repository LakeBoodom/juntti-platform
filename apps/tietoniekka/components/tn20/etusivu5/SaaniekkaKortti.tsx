// SÄÄNIEKKA etusivulla (CD B1 ja B3, Heikki 14.12.2026): Päivän pelit -osion kortti Synttärien paikalla ja pelikortin
// kuvitus. Lukema on uusimman julkaistun kierroksen ensimmäisen tehtävän kärki ilman aseman nimeä (nimi paljastaisi
// vastauksen); ilman kierrosta lappu jää pois. Kohdistin ja pisteet ovat koristetta kiinteissä paikoissa.
import SaaTila from "./SaaTila";

/* eslint-disable @next/next/no-img-element */
const PISTEET = [[170.9, 101.9], [188.7, 266.4], [210.8, 35.2], [213.3, 99.5], [228.7, 69.9], [242.9, 111.1]];

/** Suomi yötaivaalla: siluetti ja sen päällä asemapisteet samassa koordinaatistossa (viewBox 96 18 200 402). */
export function SaaSuomi({ kohdistin = false, lukema = null }: { kohdistin?: boolean; lukema?: string | null }) {
  return (
    <span className="tn-es-saa-suomi" aria-hidden="true">
      <img src="/20/saaniekka/suomi.webp" alt="" width={448} height={900} loading="lazy" />
      <svg viewBox="96 18 200 402">
        {PISTEET.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.5" fill="#8CCBFF" stroke="#10263A" strokeWidth="2.5" />)}
        {kohdistin && (
          <>
            <circle cx="242.9" cy="111.1" r="26" fill="none" stroke="#8CCBFF" strokeWidth="2" strokeDasharray="5 5" />
            <circle cx="272.9" cy="81.1" r="17" fill="#8CCBFF" stroke="#10263A" strokeWidth="3" />
            <text x="272.9" y="89.1" textAnchor="middle" fontWeight="900" fontSize="23" fill="#10263A">?</text>
          </>
        )}
        {lukema && (
          <g className="tn-es-saa-lukema">
            <rect x={208.9 - (lukema.length * 9 + 14) / 2} y="138.1" width={lukema.length * 9 + 14} height="26" rx="8" fill="#fff" />
            <text x="208.9" y="157.1" textAnchor="middle" fontWeight="700" fontSize="16" fill="#12222C">{lukema}</text>
          </g>
        )}
      </svg>
    </span>
  );
}

export type SaaKorttiData = { href: string; tunnus: string; lukema: string | null; kysymykset: string[] };

export default function SaaniekkaKortti({ href, tunnus, lukema, kysymykset }: SaaKorttiData) {
  return (
    <a className="tn-es-synt tn-es-saa" href={href} data-tn-entry="etusivu:saaniekka">
      <span className="tn-es-synt-kuva"><SaaSuomi kohdistin lukema={lukema} /></span>
      <span className="tn-es-synt-teksti">
        <span className="tn-es-synt-yla">
          <span className="tn-es-kicker"><SaaTila tunnus={tunnus} osa="kicker" /></span>
          <span className="tn-es-saa-h">Onko säätieto hallussasi?</span>
          <span className="tn-es-saa-lista">{kysymykset.map((k) => <span key={k}>{k}</span>)}</span>
        </span>
        <span className="tn-es-nappi tn-es-synt-nappi"><SaaTila tunnus={tunnus} osa="nappi" /></span>
      </span>
    </a>
  );
}
