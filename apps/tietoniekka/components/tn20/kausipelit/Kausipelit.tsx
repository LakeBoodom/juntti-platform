// KAUSIPELIEN RIVI (Heikki 13.12.2026, joulupelit): sama kolmen pelin rivi visapaketissa, jouluvisan tulosnäkymässä ja
// Juhlat-kokoelman Joulu-osiossa. Jaettu HubRivit; leveydestä riippuen allekkain tai kolmena sarakkeena (kausipelit.css).
// `paikka` kertoo mittauksessa, mistä peliin tultiin (data-tn-entry).
import HubRivit from "@/components/tn20/korttirivi/KorttiRivi";
import type { Joulupelit } from "@/lib/joulupelit";
import "./kausipelit.css";

export default function Kausipelit({ pelit, paikka, taso = 2 }: { pelit: Joulupelit; paikka: "visapaketti" | "tulos" | "juhlat"; taso?: 2 | 3 }) {
  const H = `h${taso}` as "h2" | "h3";
  const id = `kausipelit-${paikka}`;
  return (
    <section className="sk-osio kausipelit" aria-labelledby={id} data-tn-entry={`joulupelit:${paikka}`}>
      <H id={id} className="sk-h">{pelit.otsikko}</H>
      <HubRivit kortit={pelit.kortit} nimi={pelit.otsikko} eager={0} />
    </section>
  );
}
