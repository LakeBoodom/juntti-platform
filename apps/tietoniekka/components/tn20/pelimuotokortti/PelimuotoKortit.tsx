// PELIMUOTOKORTIT (CD "Juhlat ja pyhät – uudistus", Heikki 14.12.2026): pelimuodon tunnistaa väristä ja kuviosta, ei
// valokuvasta. Yksi väri ja yksi kuvio per pelimuoto, samat kaikissa kokoelmissa; visat eivät käytä näitä värejä.
// Otsikkona pelin oma kysymys, pelimuodon nimi sen yläpuolella. Kapeassa säiliössä rivi (väripinta 104 px vasemmalla),
// ≥ 680 px kolme korttia (pelimuotokortit.css). Ensimmäinen käyttäjä: joulupelit (components/tn20/kausipelit).
import { katko } from "@/lib/kokoelmat/data";
import Tanaan from "@/components/tn20/juhlat/Tanaan";
import PelimuotoKuvio from "./PelimuotoKuvio";
import "./pelimuotokortit.css";

export type PelimuotoTyyppi = "kaksi-totta" | "kumpi" | "jarjesta";
/** Kortissa pelattava haaste (lib/jouluhaasteet.ts): napautus avaa pelin samasta kohdasta. `vaihtoehdot` = vastaus annettuna
 *  (Kaksi totta, Kumpi?), `rivi` = järjestettävät kohteet (koko kortti on linkki). */
export type PeliHaaste = { kysymys: string; href: string; vaihtoehdot?: Array<{ teksti: string; href: string }>; rivi?: string[] };
export type PelimuotoKortti = { haaste?: PeliHaaste;  href: string; tyyppi: PelimuotoTyyppi; /** Kysymys tai aihe, esim. "Mikä jouluväitteistä on keksitty?" */ otsikko: string };

/** Pelimuodon nimi kortissa. */
const LAJI: Record<PelimuotoTyyppi, string> = { "kaksi-totta": "Kaksi totta, yksi tarua", kumpi: "Kumpi?", jarjesta: "Järjestä" };

/** "Esittäjä: Kappale" → kappale isolla, esittäjä sen alla. Elokuvilla pelkkä nimi. */
function Kaksintaistelu({ teksti }: { teksti: string }) {
  const i = teksti.indexOf(": ");
  return (
    <>
      <span className="pmk-nimi">{i > 0 ? teksti.slice(i + 2) : teksti}</span>
      {i > 0 && <span className="pmk-esittaja">{teksti.slice(0, i)}</span>}
    </>
  );
}

function HaasteKortti({ tyyppi, haaste }: { tyyppi: PelimuotoTyyppi; haaste: PeliHaaste }) {
  const paa = (
    <>
      <span className="pmk-pinta" aria-hidden="true"><PelimuotoKuvio tyyppi={tyyppi} /></span>
      <span className="pmk-teksti">
        <span className="pmk-laji">{LAJI[tyyppi]}</span>
        <span className="pmk-otsikko">{katko(haaste.kysymys)}</span>
      </span>
    </>
  );
  if (haaste.rivi) {
    return (
      <a className="pmk-kortti pmk-haaste" href={haaste.href} data-tyyppi={tyyppi}>
        <span className="pmk-paa">{paa}</span>
        <span className="pmk-jono">
          {haaste.rivi.map((r, i) => <span key={r} className="pmk-kohde"><span className="pmk-nro" aria-hidden="true">{i + 1}</span>{r}</span>)}
        </span>
        <span className="pmk-cta">Järjestä <span aria-hidden="true">→</span></span>
      </a>
    );
  }
  const kumpi = tyyppi === "kumpi";
  return (
    <div className="pmk-kortti pmk-haaste" data-tyyppi={tyyppi}>
      <a className="pmk-paa" href={haaste.href}>{paa}</a>
      <ul className={kumpi ? "pmk-pari" : "pmk-vaitteet"} aria-label={haaste.kysymys}>
        {haaste.vaihtoehdot?.map((v, i) => (
          <li key={v.href}>
            <a className="pmk-vastaus" href={v.href}>
              {kumpi ? <Kaksintaistelu teksti={v.teksti} /> : <><span className="pmk-nro" aria-hidden="true">{"ABC"[i]}</span><span>{v.teksti}</span></>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function PelimuotoKortit({ kortit, nimi, tanaan }: { kortit: PelimuotoKortti[]; nimi: string; /** Päivän pelin osoite: kortti saa TÄNÄÄN-merkin. */ tanaan?: string | null }) {
  if (!kortit.length) return null;
  return (
    <div className="pmk" data-haasteet={kortit.some((k) => k.haaste) || undefined}>
      <ul className="pmk-rivi" aria-label={nimi}>
        {kortit.map((k) => (
          <li key={k.href}>
            {k.haaste ? <HaasteKortti tyyppi={k.tyyppi} haaste={k.haaste} /> : (
              <a className="pmk-kortti" href={k.href} data-tyyppi={k.tyyppi}>
                <span className="pmk-pinta" aria-hidden="true"><PelimuotoKuvio tyyppi={k.tyyppi} /></span>
                <span className="pmk-teksti">
                  <span className="pmk-laji">{LAJI[k.tyyppi]}</span>
                  <span className="pmk-otsikko">{katko(k.otsikko)}</span>
                  <span className="pmk-cta">Pelaa <span aria-hidden="true">→</span></span>
                </span>
              </a>
            )}
            {tanaan === k.href && <Tanaan />}
          </li>
        ))}
      </ul>
    </div>
  );
}
