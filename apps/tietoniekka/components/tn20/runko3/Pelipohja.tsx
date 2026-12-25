// KOKOELMARUNKO 3 — pelirivin yhteinen pohja (tietokone ≥ 768 px, Heikki 25.12.2026): 176 px:n tehtäväalue, pelin nimi ja
// Pelaa-nappi. Sama jokaiselle pelille; vain tehtäväalueen sisältö vaihtuu. Tyylit runko3-tietokone.css.
import type { CSSProperties, ReactNode } from "react";
import { katko, pisinSana } from "@/lib/kokoelmat/data";

export default function Pelipohja({ avain, nimi, tagi, href, alue, children }: { avain: string; nimi: string; tagi?: string; href: string; /** Tehtäväalueen tyyli. */ alue?: "kuvitus" | "vari" | "tupla"; children: ReactNode }) {
  return (
    <div className="kr3-gk" data-koko="pelirivi" data-promo={avain}>
      <div className="kr3-gk-alue" data-alue={alue}>{children}</div>
      <div className="kr3-gk-tiedot">
        <h3 className="kr3-gk-nimi" style={{ "--lw": pisinSana(nimi) } as CSSProperties}>{katko(nimi)}{tagi && <>{" "}<span className="kr3-gk-tagi">{tagi}</span></>}</h3>
        <a className="kr3-gk-nappi" href={href}>Pelaa<span className="kr3-sr"> {nimi}</span></a>
      </div>
    </div>
  );
}
