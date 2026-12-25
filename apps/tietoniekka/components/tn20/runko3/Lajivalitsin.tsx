"use client";
// KOKOELMARUNKO 3 — tunnusosa lajivalitsin (Urheilu): kuvake ja lajin nimi. Laji vie sivun osioon; nuoli merkitsee
// lajin, jolla on oma kokoelmasivu. Kuvake osion slugista, tuntematon laji saa mitalin.
import type { ReactNode } from "react";

type Laji = { slug: string; nimi: string };

const KUVAKKEET: Record<string, ReactNode> = {
  jaakiekko: <><ellipse cx="14" cy="11" rx="9" ry="4" /><path d="M5 11v6c0 2.2 4 4 9 4s9-1.8 9-4v-6" /></>,
  jalkapallo: <><circle cx="14" cy="14" r="10" /><path d="M14 9l5 3.6-1.9 5.8h-6.2L9 12.6z" /></>,
  talviurheilu: <path d="M8 3l4 22M16 3l4 22M5 9h8M15 9h8" />,
  koripallo: <><circle cx="14" cy="14" r="10" /><path d="M4 14h20M14 4v20M7 7c3 3 3 11 0 14M21 7c-3 3-3 11 0 14" /></>,
  lentopallo: <><circle cx="14" cy="14" r="10" /><path d="M14 14C14 9 11 6 7 6.8M14 14c4.3-2.5 8.5-1.3 9.9 1M14 14c0 5-2.5 8.2-5.5 8.500M14 4.500c4 1 6.5 4 6.8 7.6" /></>,
  /* Reikäpallo; jääpallossa maila ja umpinainen pallo. */
  salibandy: <><circle cx="14" cy="14" r="10" />{[[14, 14], [14, 8.500], [19, 11.500], [19, 17], [14, 19.500], [9, 17], [9, 11.500]].map(([x, y]) => <circle key={`${x}/${y}`} cx={x} cy={y} r=".9" fill="currentColor" />)}</>,
  kasipallo: <><path d="M4 23V6h20v17" /><path d="M4 11h3M21 11h3M4 17h3M21 17h3M10 6v2M18 6v2" /><circle cx="14" cy="17" r="3.5" /></>,
  jaapallo: <><path d="M19 3L9 20.500C7.8 22.6 5.6 23 4 22" /><circle cx="20" cy="21" r="3" fill="currentColor" /></>,
  f1: <><circle cx="14" cy="14" r="10" /><circle cx="14" cy="14" r="2.5" /><path d="M4.5 12.500h7M16.5 12.500h7M14 16.500V24" /></>,
  darts: <><circle cx="14" cy="14" r="10" /><circle cx="14" cy="14" r="5.5" /><circle cx="14" cy="14" r="1" /><path d="M14 4v4.500M14 19.500V24M4 14h4.500M19.5 14H24" /></>,
  ralli: <path d="M9 25L12 3M19 25L16 3M14 6v3M14 13v3M14 20v3" />,
  golf: <><path d="M9 25V3l11 4.500L9 12" /><path d="M4 25h16" /></>,
  tennis: <><ellipse cx="11" cy="10" rx="6.5" ry="7.5" /><path d="M15 16l8 9" /><circle cx="22" cy="7" r="2" /></>,
};
const MITALI = <><circle cx="14" cy="18" r="7" /><path d="M9 3l5 8 5-8" /></>;

const Kuvake = ({ slug }: { slug: string }) => (
  <svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{KUVAKKEET[slug] ?? MITALI}</svg>
);

export default function Lajivalitsin({ nimi, omatSivut, osiot, entry }: { nimi: string; omatSivut: (Laji & { href: string })[]; osiot: Laji[]; entry: string }) {
  return (
    <nav className="kr3-haku" aria-label={nimi} data-tn-entry={entry}>
      <div className="kr3-lajit">
        {omatSivut.map((l) => (
          <a key={l.slug} className="kr3-laji" href={l.href}><Kuvake slug={l.slug} /><span>{l.nimi} <span aria-hidden="true">→</span></span></a>
        ))}
        {osiot.map((l) => (
          <a
            key={l.slug}
            className="kr3-laji"
            href={`#osio-${l.slug}`}
            /* Lajista avatun osion visat kirjautuvat valitsimen ansioksi, kuten aikajanalla. */
            onClick={() => document.getElementById(`osio-${l.slug}`)?.setAttribute("data-tn-entry", entry)}
          >
            <Kuvake slug={l.slug} /><span>{l.nimi}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
