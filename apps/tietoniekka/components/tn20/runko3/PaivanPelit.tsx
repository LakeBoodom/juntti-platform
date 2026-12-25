// KOKOELMARUNKO 3 — tunnusosa: päivän pelit rinnakkain (Maantiedossa "Tänään kartalla"). Kortit ovat samat hyväksytyt
// promokortit kuin mainospaikoissa (Promokortti 300 × 250, tietokoneella vaakakortti), ei omia versioita (HYVAKSYTYT_ESITYSTAVAT.md).
import { katko } from "@/lib/kokoelmat/data";
import type { Runko3Data } from "@/lib/kokoelmat/runko3/data";
import { Vaakakortti } from "./Kaista";
import { Promokortti } from "./Mainospaikka";

export default function PaivanPelit({ otsikko, pelit, elavat, entry }: { otsikko: string; pelit: Runko3Data["paivanPelit"]; elavat: Runko3Data["elavat"]; entry: string }) {
  if (!pelit.length) return null;
  return (
    <section className="kr3-osio" aria-labelledby="kr3-paiva-h" data-tn-entry={entry}>
      <div className="kr3-otsake"><h2 id="kr3-paiva-h" className="kr3-h2">{katko(otsikko)}</h2></div>
      <div className="kr3-paiva kr3-puhelin">
        {pelit.map((p) => <Promokortti key={p.avain} promo={p} elavat={elavat} entry={entry} />)}
      </div>
      <div className="kr3-paiva-kortit kr3-tietokone">
        {pelit.map((p) => <Vaakakortti key={p.avain} promo={p} elavat={elavat} entry={entry} />)}
      </div>
    </section>
  );
}
