// PELIMUOTOKORTIT (CD "Juhlat ja pyhät – uudistus", Heikki 14.12.2026): pelimuodon tunnistaa väristä ja kuviosta, ei
// valokuvasta. Yksi väri ja yksi kuvio per pelimuoto, samat kaikissa kokoelmissa; visat eivät käytä näitä värejä.
// Otsikkona pelin oma kysymys, pelimuodon nimi sen yläpuolella. Kapeassa säiliössä rivi (väripinta 104 px vasemmalla),
// ≥ 680 px kolme korttia (pelimuotokortit.css). Ensimmäinen käyttäjä: joulupelit (components/tn20/kausipelit).
import { katko } from "@/lib/kokoelmat/data";
import Tanaan from "@/components/tn20/juhlat/Tanaan";
import PelimuotoKuvio from "./PelimuotoKuvio";
import "./pelimuotokortit.css";

export type PelimuotoTyyppi = "kaksi-totta" | "kumpi" | "jarjesta";
export type PelimuotoKortti = { href: string; tyyppi: PelimuotoTyyppi; /** Kysymys tai aihe, esim. "Mikä jouluväitteistä on keksitty?" */ otsikko: string };

/** Pelimuodon nimi kortissa. */
const LAJI: Record<PelimuotoTyyppi, string> = { "kaksi-totta": "Kaksi totta, yksi tarua", kumpi: "Kumpi?", jarjesta: "Järjestä" };

export default function PelimuotoKortit({ kortit, nimi, tanaan }: { kortit: PelimuotoKortti[]; nimi: string; /** Päivän pelin osoite: kortti saa TÄNÄÄN-merkin. */ tanaan?: string | null }) {
  if (!kortit.length) return null;
  return (
    <div className="pmk">
      <ul className="pmk-rivi" aria-label={nimi}>
        {kortit.map((k) => (
          <li key={k.href}>
            <a className="pmk-kortti" href={k.href} data-tyyppi={k.tyyppi}>
              <span className="pmk-pinta" aria-hidden="true"><PelimuotoKuvio tyyppi={k.tyyppi} /></span>
              <span className="pmk-teksti">
                <span className="pmk-laji">{LAJI[k.tyyppi]}</span>
                <span className="pmk-otsikko">{katko(k.otsikko)}</span>
                <span className="pmk-cta">Pelaa <span aria-hidden="true">→</span></span>
              </span>
            </a>
            {tanaan === k.href && <Tanaan />}
          </li>
        ))}
      </ul>
    </div>
  );
}
