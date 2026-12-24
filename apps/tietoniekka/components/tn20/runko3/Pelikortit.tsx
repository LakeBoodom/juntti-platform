// KOKOELMARUNKO 3 — kokoelman pelikortit. Kortti näkyy vain, jos teemasta syntyi esimerkki. Kumpi?-kortin vaihtoehto on
// linkki, joka vie valinnan mukanaan (?sarja=<siemen>&valinta=1|2): peli alkaa sen paljastuksesta ja jatkuu toisesta
// parista. Järjestä-kortin linkissä on samat kohteet, Tupla-kortin kysymys on päivän sarjan ensimmäinen.
import { katko } from "@/lib/kokoelmat/data";
import type { Pelikortit3 } from "@/lib/kokoelmat/runko3/data";

/** Kortissa näytettävä osa rivistä; pelissä ovat kaikki kohteet. */
const RIVEJA = 3;

const Kahva = () => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
    {[3, 7, 11].flatMap((y) => [4, 10].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />))}
  </svg>
);

export default function Pelikortit({ otsikko, pelit, entry }: { otsikko: string; pelit: Pelikortit3; entry: string }) {
  const { kumpi, jarjesta, tupla } = pelit;
  if (!kumpi?.vaihtoehdot && !jarjesta && !tupla) return null;
  return (
    <section className="kr3-osio" aria-labelledby="kr3-pelit-h" data-tn-entry={entry}>
      <div className="kr3-otsake"><h2 id="kr3-pelit-h" className="kr3-h2">{katko(otsikko)}</h2></div>
      <div className="kr3-pelit">
        {kumpi?.vaihtoehdot && (
          <div className="kr3-peli">
            <h3 className="kr3-peli-laji">Kumpi?</h3>
            <p className="kr3-peli-kysymys">{katko(kumpi.kysymys)}</p>
            <div className="kr3-pari">
              {kumpi.vaihtoehdot.map((v) => <a key={v.href} className="kr3-valinta" href={v.href}>{katko(v.teksti)}</a>)}
            </div>
          </div>
        )}
        {jarjesta && (
          <a className="kr3-peli" href={jarjesta.href}>
            <h3 className="kr3-peli-laji">Järjestä</h3>
            <span className="kr3-peli-kysymys">{katko(jarjesta.kysymys)}</span>
            <span className="kr3-rivit">
              {jarjesta.rivi?.slice(0, RIVEJA).map((r) => <span key={r} className="kr3-rivi"><Kahva /><span>{katko(r)}</span></span>)}
            </span>
            <span className="kr3-go kr3-go--loppu">Pelaa →</span>
          </a>
        )}
        {tupla && (
          <a className="kr3-peli" href={tupla.href}>
            <h3 className="kr3-peli-laji">Tupla tai kuitti</h3>
            <span className="kr3-peli-kysymys">{katko(tupla.kysymys)}</span>
            <span className="kr3-go kr3-go--loppu">Pelaa →</span>
          </a>
        )}
      </div>
    </section>
  );
}
