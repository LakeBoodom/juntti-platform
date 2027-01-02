// PELIN TULOKSEN RUNKO (Heikki 2.1.2027, CC-brief 1): tiivis tuloskortti pelin omalla värillä ja vieressä seuraava peli auki.
// Tietokoneella rinnakkain (400 px + loput), alle 1024 px allekkain. Kortin alareunassa uusi kierros ja Jaa peli, muut linkit pieninä.
// Pitkät omat vastaukset (kartta, läpikäynti, ratkaisut) tulevat `lisaa`-osaan seuraavan pelin jälkeen. Ei limeä: se on vain
// seuraavan pelin kehyksessä.
import type { ReactNode } from "react";
import type { Savy } from "@/lib/seuraavapeli/tyypit";
import "./seuraava.css";

export type Toiminto = { teksti: string; href?: string; onClick?: () => void; /** Avaa ja sulkee tuloksen osan. */ auki?: boolean; odottaa?: boolean };

export function Uudelleen({ teksti, href, onClick, odottaa }: Toiminto) {
  const t = teksti.replace(/\s*→$/, "");
  return href ? <a className="tr-nappi" href={href} onClick={onClick}>{t}</a> : <button type="button" className="tr-nappi" onClick={onClick} disabled={odottaa}>{t}</button>;
}

export default function Tulosrunko({ savy, otsikko, children, napit, linkit = [], seuraava, lisaa }: {
  savy: Savy;
  /** Tulos ruudunlukijalle, kun kortissa ei ole omaa otsikkoa. */
  otsikko?: string;
  children: ReactNode;
  /** Uusi kierros (Uudelleen) ja JaaPainike. */
  napit: ReactNode;
  linkit?: Toiminto[];
  /** jatko/SeuraavaPeli palvelimelta. */
  seuraava: ReactNode;
  lisaa?: ReactNode;
}) {
  return (
    <div className="tr" data-savy={savy}>
      <div className="tr-rivi">
        <section className="tr-kortti" aria-label="Tulos">
          {otsikko && <h2 className="tr-sr">{otsikko}</h2>}
          {children}
          <div className="tr-alas">
            <div className="tr-napit">{napit}</div>
            {linkit.length > 0 && (
              <nav className="tr-linkit" aria-label="Muut toiminnot">
                {linkit.map((l) => l.href ? <a key={l.teksti} href={l.href} onClick={l.onClick}>{l.teksti}</a> : <button key={l.teksti} type="button" onClick={l.onClick} aria-expanded={l.auki}>{l.teksti}</button>)}
              </nav>
            )}
          </div>
        </section>
        {seuraava}
      </div>
      {lisaa && <div className="tr-lisaa">{lisaa}</div>}
    </div>
  );
}

/** Iso luku ja sen selite samalla rivillä: "3/4 oikeaa paikkaa". */
export const Tulosluku = ({ n, kaikki, children }: { n: ReactNode; kaikki?: ReactNode; children?: ReactNode }) => (
  <div className="tr-luku"><p>{n}{kaikki != null && <span>/{kaikki}</span>}</p>{children && <div>{children}</div>}</div>
);
