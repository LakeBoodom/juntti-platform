// KOKOELMARUNKO 3 — visaosion kehys: viiva, otsikko, laskuri ja korttirivi. Ei palvelimen riippuvuuksia, joten sama kehys toimii
// kokoelmasivulla (Osat.tsx) ja selaimessa valituissa pelin ehdotuksissa (jatko/JatkoValinta.tsx).
import type { CSSProperties, ReactNode } from "react";
import type { Rivitys } from "@/lib/kokoelmat/runko3/rivit";
import NaytaKaikki from "./NaytaKaikki";
import { OsioLaskuri } from "./Pelattu";

const KOHDAT = [6, 5, 4];
/** Rivi CSS:lle: --n6 ja --t6 jne., sekä kohdat, joissa kortti on vaakaan (rivillä 1–2) tai rivi on jaettu. */
function rivinTiedot(rivi: Rivitys) {
  const kohdat = (ehto: (n: number, t: number) => boolean) => KOHDAT.filter((_, i) => ehto(rivi[i].n, rivi[i].t)).join(" ") || undefined;
  return {
    style: Object.fromEntries(rivi.flatMap(({ n, t }, i) => [[`--n${KOHDAT[i]}`, n], [`--t${KOHDAT[i]}`, t]])) as CSSProperties,
    "data-vaaka": kohdat((_, t) => t <= 2),
    "data-yksin": kohdat((_, t) => t === 1),
    "data-jaettu": kohdat((n, t) => t > n),
  };
}

/** `otsikko` on valmiiksi tavutettu (katko), `kortit` ovat Visakortti-kortteja. */
export default function Osiokehys({ slug, otsikko, idt, rivi, entry, mainos, children }: { slug: string; otsikko: string; idt: string[]; /** Osion osuus rivistään tietokoneella (lib/kokoelmat/runko3/rivit.ts). */ rivi?: Rivitys; entry: string; mainos?: ReactNode; children: ReactNode }) {
  const id = `osio-${slug}`;
  return (
    <section id={id} className="kr3-osio" aria-labelledby={`${id}-h`} data-tn-entry={entry} {...(rivi && rivinTiedot(rivi))}>
      <div className="kr3-otsake">
        <h2 id={`${id}-h`} className="kr3-h2">{otsikko}</h2>
        <OsioLaskuri idt={idt} />
      </div>
      <div className="kr3-osio-runko">
        <div className="kr3-osio-paa" data-maara={Math.min(idt.length, 7)}>
          <div id={`${id}-kortit`} className="kr3-visat">{children}</div>
          <NaytaKaikki maara={idt.length} kortit={`${id}-kortit`} />
        </div>
        {mainos}
      </div>
    </section>
  );
}
