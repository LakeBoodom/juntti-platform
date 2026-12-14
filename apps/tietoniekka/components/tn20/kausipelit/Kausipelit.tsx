// KAUSIPELIEN RIVI (Heikki 13.12.2026, joulupelit): samat kolme peliä visapaketissa, jouluvisan tulosnäkymässä ja
// Juhlat-kokoelmassa. Kortit jaetusta PelimuotoKortit-osasta (14.12.2026: pelimuodon väri ja kuvio, ei jouluvalokuvia).
// `paikka` kertoo mittauksessa, mistä peliin tultiin (data-tn-entry).
import PelimuotoKortit from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import type { Joulupelit } from "@/lib/joulupelit";
import "@/components/tn20/seuraavaksi/seuraavaksi.css";

export default function Kausipelit({ pelit, paikka, taso = 2, tanaan }: { pelit: Joulupelit; tanaan?: string | null; paikka: "visapaketti" | "tulos" | "juhlat"; taso?: 2 | 3 }) {
  const H = `h${taso}` as "h2" | "h3";
  const id = `kausipelit-${paikka}`;
  return (
    <section className="sk-osio kausipelit" aria-labelledby={id} data-tn-entry={`joulupelit:${paikka}`}>
      <H id={id} className={paikka === "juhlat" ? "rk-h2" : "sk-h"}>{pelit.otsikko}</H>
      <PelimuotoKortit kortit={pelit.kortit} nimi={pelit.otsikko} tanaan={tanaan} />
    </section>
  );
}
