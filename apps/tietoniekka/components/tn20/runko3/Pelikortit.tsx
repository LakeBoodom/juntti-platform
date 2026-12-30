// KOKOELMARUNKO 3 — kokoelman pelirivi: jokainen yksittäinen peli on samanlainen pelipromo (components/tn20/promo, Heikki
// 27.12.2026), ja vain listalinkit ("Kaikki karttapelit") ovat nappeja. Kortit ja järjestys: lib/kokoelmat/runko3/data.ts.
import Promorivi from "@/components/tn20/promo/Promorivi";
import { katko } from "@/lib/kokoelmat/data";
import type { Runko3Data } from "@/lib/kokoelmat/runko3/data";
import { pelikortinTunnukset } from "@/lib/kokoelmat/runko3/nauha";

export default function Pelikortit({ otsikko, pelit, linkit, entry }: { otsikko: string; pelit: Runko3Data["pelit"]; linkit: Runko3Data["pelilinkit"]; entry: string }) {
  if (!pelit.length) return null;
  return (
    <section className="kr3-osio" aria-labelledby="kr3-pelit-h" data-tn-entry={entry} data-pelirivi="">
      <div className="kr3-otsake"><h2 id="kr3-pelit-h" className="kr3-h2">{katko(otsikko)}</h2></div>
      <Promorivi promot={pelit} tunnukset={pelikortinTunnukset("pelit", pelit.length, "tietokone")} />
      {linkit.length > 0 && (
        <div className="kr3-loput">
          {linkit.map((l) => <a key={l.href} className="kr3-kaikki" href={l.href}>{l.nimi} <span aria-hidden="true">→</span></a>)}
        </div>
      )}
    </section>
  );
}
