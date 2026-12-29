// KUMPI? JA YHDISTÄ — pelien yhteiset osat (Claude Design, lukittu 29.12.2026): elämät, etenemisrivi ja väliruudut.
import type { CSSProperties } from "react";
import { ELAMIA, ERASSA, ERAT, MITALIT, MITALIVARIT, PAREJA } from "@/lib/kumpi15/mitalit";
import { Aihekuvake, Mitali, Sydan } from "./Kuviot";
import { pisinSana, type PelinAihe } from "./PeliPalkki";

const TAVOITE = ["Viisi paria pronssiin", "Viisi paria hopeaan", "Viisi paria kultaan"];

/** `pois` = viimeksi menetetty elämä sykähtää, `takaisin` = virheettömän erän palauttama elämä. */
export function Elamat({ n, pois, takaisin }: { n: number; pois?: boolean; takaisin?: boolean }) {
  return (
    <span className="k3-elamat" role="img" aria-label={`${n} ${n === 1 ? "elämä" : "elämää"} jäljellä`}>
      {Array.from({ length: ELAMIA }, (_, j) => <Sydan key={j} taysi={j < n} className={pois && j === n ? "k3-sydan-pois" : takaisin && j === n - 1 ? "k3-sydan-takaisin" : undefined} />)}
    </span>
  );
}

/** Viisitoista pykälää ja mitalimerkit joka viidennen jälkeen. `nyt` = pelattava pari, null = väliruutu. */
export function Etenemisrivi({ merkinta, kulta, valmiita, nyt, verbi }: { merkinta: string; kulta?: boolean; valmiita: number; nyt: number | null; verbi: string }) {
  return (
    <div className="k3-rivi">
      <span className="k3-merkinta" data-kulta={kulta || undefined}>{merkinta}</span>
      <span className="k3-jana" role="img" aria-label={`${valmiita} paria ${verbi} viidestätoista`}>
        {Array.from({ length: PAREJA }, (_, s) => (
          <Pykala key={s} tila={s < valmiita ? "pelattu" : s === nyt ? "nyt" : "tuleva"} mitali={s % ERASSA === ERASSA - 1 ? { vari: MITALIVARIT[(s + 1) / ERASSA - 1], saavutettu: valmiita > s } : null} />
        ))}
      </span>
    </div>
  );
}

function Pykala({ tila, mitali }: { tila: "pelattu" | "nyt" | "tuleva"; mitali: { vari: string; saavutettu: boolean } | null }) {
  return (
    <>
      <span className="k3-pykala" data-tila={tila} />
      {mitali ? (
        <svg width="16" height="24" viewBox="0 0 16 24"><path d="M2.5 1.5l5.5 9 5.5-9" fill="none" stroke={mitali.vari} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /><circle cx="8" cy="16" r="5.5" fill={mitali.saavutettu ? mitali.vari : "#131109"} stroke={mitali.vari} strokeWidth="2.2" /></svg>
      ) : null}
    </>
  );
}

/** Erän alku. Kumpi?: erän nimi isolla. Yhdistä: erän kysymys isolla ja nimi sen yllä. */
export function EranAlku({ aihe, nimi, era, kysymys }: { aihe: PelinAihe; nimi: string; era: number; kysymys?: string }) {
  return (
    <div className="k3-vali" key="alku">
      <span className="k3-vali-ikoni"><Aihekuvake kuvio={aihe.kuvio} koko={56} paksuus={1.8} /></span>
      <p className="k3-vali-era">{nimi} · Erä {era + 1}/{ERAT.length}{kysymys ? ` · ${ERAT[era]}` : null}</p>
      <h2 className="k3-vali-nimi" data-kysymys={kysymys ? "" : undefined} style={kysymys ? ({ "--sana": pisinSana(kysymys) } as CSSProperties) : undefined}>{kysymys ?? ERAT[era]}</h2>
      <p className="k3-vali-tavoite"><Mitali taso={era as 0 | 1 | 2} />{TAVOITE[era]}</p>
    </div>
  );
}

export function MitaliRuutu({ taso, elama }: { taso: 0 | 1; elama: boolean }) {
  return (
    <div className="k3-vali" key="mitali">
      <Mitali taso={taso} className="k3-leima" />
      <h2 className="k3-vali-mitali">{MITALIT[taso]} varmistettu</h2>
      {elama ? <p className="k3-vali-elama"><Sydan taysi />Virheetön erä: elämä takaisin</p> : null}
    </div>
  );
}
