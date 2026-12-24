// KOKOELMARUNKO 3 — kokoelman pelikortit. Kortti näkyy vain, jos teemasta syntyi esimerkki. Kumpi?-kortin vaihtoehto on
// linkki, joka vie valinnan mukanaan (?sarja=<siemen>&valinta=1|2): peli alkaa sen paljastuksesta ja jatkuu toisesta
// parista. Järjestä-kortin linkissä on samat kohteet. Tupla on kuittipromo (TuplaPromo.tsx).
import { KT_NIMI } from "@/lib/kaksitotta/teemat";
import { katko } from "@/lib/kokoelmat/data";
import { pelienMaara, type Pelikortit3, type Tekstikortti } from "@/lib/kokoelmat/runko3/data";
import TuplaPromo from "./TuplaPromo";

/** Kortissa näytettävä osa rivistä; pelissä ovat kaikki kohteet. */
const RIVEJA = 3;

const Kahva = () => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
    {[3, 7, 11].flatMap((y) => [4, 10].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />))}
  </svg>
);

const Teksti = ({ k }: { k: Tekstikortti }) => (
  <a className="kr3-peli" href={k.href}>
    <h3 className="kr3-peli-laji">{katko(k.laji)}</h3>
    <span className="kr3-peli-kysymys">{katko(k.kysymys)}</span>
    {k.kohde && <span className="kr3-rivi">{katko(k.kohde)}</span>}
    {k.arvot && <span className="kr3-arvot">{k.arvot.flatMap((x) => [<i key={`e${x}`} aria-hidden="true">?</i>, <b key={x}>{x}</b>])}<i aria-hidden="true">?</i></span>}
    <span className="kr3-go kr3-go--loppu">Pelaa →</span>
  </a>
);

export default function Pelikortit({ otsikko, pelit, kaikki, entry }: { otsikko: string; pelit: Pelikortit3; /** Loput pelit linkin takana. */ kaikki?: { nimi: string; href: string }; entry: string }) {
  const { vaitteet, tekstit, kumpi, jarjesta, alypeli, tupla, paketti } = pelit;
  const maara = pelienMaara(pelit);
  if (!maara) return null;
  return (
    <section className="kr3-osio" aria-labelledby="kr3-pelit-h" data-tn-entry={entry}>
      <div className="kr3-otsake"><h2 id="kr3-pelit-h" className="kr3-h2">{katko(otsikko)}</h2></div>
      <div className="kr3-pelit" data-maara={maara}>
        {vaitteet.map((h) => (
          <div key={h.href} className="kr3-peli">
            <h3 className="kr3-peli-laji">{katko(KT_NIMI)}</h3>
            <p className="kr3-peli-kysymys">{katko(h.kysymys)}</p>
            <div className="kr3-vaitteet">
              {h.vaihtoehdot?.map((v) => <a key={v.href} className="kr3-valinta" href={v.href}>{katko(v.teksti)}</a>)}
            </div>
          </div>
        ))}
        {tekstit.map((r) => <Teksti key={r.href} k={r} />)}
        {kumpi.map((k) => (
          <div key={k.href} className="kr3-peli">
            <h3 className="kr3-peli-laji">Kumpi?</h3>
            <p className="kr3-peli-kysymys">{katko(k.kysymys)}</p>
            <div className="kr3-pari">
              {k.vaihtoehdot?.map((v) => <a key={v.href} className="kr3-valinta" href={v.href}>{katko(v.teksti)}</a>)}
            </div>
          </div>
        ))}
        {jarjesta.map((j) => (
          <a key={j.href} className="kr3-peli" href={j.href}>
            <h3 className="kr3-peli-laji">Järjestä</h3>
            <span className="kr3-peli-kysymys">{katko(j.kysymys)}</span>
            <span className="kr3-rivit">
              {j.rivi?.slice(0, RIVEJA).map((r) => <span key={r} className="kr3-rivi"><Kahva /><span>{katko(r)}</span></span>)}
            </span>
            <span className="kr3-go kr3-go--loppu">Pelaa →</span>
          </a>
        ))}
        {alypeli && <Teksti k={alypeli} />}
        {tupla && <TuplaPromo aihe={tupla.aihe} href={tupla.href} muoto="kapea" />}
        {paketti && <Teksti k={paketti} />}
      </div>
      {kaikki && <a className="kr3-kaikki" href={kaikki.href}>{kaikki.nimi} <span aria-hidden="true">→</span></a>}
    </section>
  );
}
