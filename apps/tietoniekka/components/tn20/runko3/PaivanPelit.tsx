// KOKOELMARUNKO 3 — tunnusosa: päivän pelit rinnakkain (Maantiedossa "Tänään kartalla") samoina pelipromoina kuin pelirivi.
import Promorivi from "@/components/tn20/promo/Promorivi";
import { katko } from "@/lib/kokoelmat/data";
import type { Runko3Data } from "@/lib/kokoelmat/runko3/data";
import { pelikortinTunnukset } from "@/lib/kokoelmat/runko3/nauha";

export default function PaivanPelit({ otsikko, pelit, entry, kopio }: { otsikko: string; pelit: Runko3Data["paivanPelit"]; entry: string; kopio: "puhelin" | "tietokone" }) {
  if (!pelit.length) return null;
  const id = `kr3-paiva-h-${kopio}`;
  return (
    <section className={`kr3-osio kr3-${kopio}`} aria-labelledby={id} data-tn-entry={entry}>
      <div className="kr3-otsake"><h2 id={id} className="kr3-h2">{katko(otsikko)}</h2></div>
      <Promorivi promot={pelit} kopio={kopio === "puhelin"} tunnukset={pelikortinTunnukset("paiva", pelit.length, kopio)} />
    </section>
  );
}
