// KORTTIRIVI (Heikki 11.–12.11.2026, hub-sivujen runko): "Pelaa seuraavaksi" -rivin ulkoasu omana komponenttinaan.
// RiviLinkki: kuva 96 × 72 vasemmalla, (lajimerkki) + nimi + yksi tietorivi, koko rivi linkki (≥ 74 px).
// Käyttäjät: SeuraavaksiRivi (≥ 768 kortteina; mittaus ja pelattu-logiikka siellä) ja hub-sivujen laajuuslista HubRivit
// (rivinä kaikilla leveyksillä, ≥ 768 kahdessa sarakkeessa). Tyylit: components/tn20/seuraavaksi/seuraavaksi.css (.sk-*).
// Rivikuvat oikean kokoisina (hub-runko §4): hub-listalle annetaan pieni kopio (public/20/rivi/, 288 × 216), ei korttikuvaa.
import type { CSSProperties } from "react";
import { katko } from "@/lib/kokoelmat/data";
import "../seuraavaksi/seuraavaksi.css";

export type RiviKortti = {
  href: string;
  kuva: string | null;
  kuvaPos?: string;
  /** "contain" = läpinäkyvä kuvitus kokonaisena, "logo" = Tupla tai kuitin logo tummalla pohjalla. */
  sovitus?: "contain" | "logo";
  /** Kuvaton kortti: teksti kuva-alueelle aksenttivärillä. */
  kuvaton: string;
  /** Lajimerkki; tyhjä = ei merkkiä (esim. Tupla tai kuitin aiheet, joissa laji on sivun nimi). */
  merkki?: string;
  /** Pieni live-piste merkin edessä. */
  live?: boolean;
  nimi: string;
  /** Yksi tietorivi nimen alla. */
  rivi?: string | null;
  /** Kultainen korostus pelimuodon omille riveille (esim. Kumpi?:n Päivän peli ja Putki, Heikki 22.11.2026). */
  korostus?: boolean;
  /** Toimituksen valinta (Suositukset 1.2): 1–2 käsin kirjoitettua virkettä, rivittyy vapaasti. */
  teksti?: string | null;
  /** Kehotteen teksti; oletus "Pelaa". */
  cta?: string;
};

function RiviKuva({ k, eager }: { k: RiviKortti; eager?: boolean }) {
  return (
    <span className="sk-kuva" data-sovitus={k.sovitus}>
      {k.kuva ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={k.kuva} alt="" loading={eager ? "eager" : "lazy"} decoding="async" width={320} height={200} style={k.kuvaPos ? ({ objectPosition: k.kuvaPos } as CSSProperties) : undefined} />
      ) : (
        <span className="sk-kuvaton" aria-hidden="true">{k.kuvaton}</span>
      )}
    </span>
  );
}

/** Yksi rivi/kortti. `data` = mittauksen data-attribuutit (Seuraavaksi). */
export function RiviLinkki({ k, data, eager }: { k: RiviKortti; data?: Record<string, string | undefined>; eager?: boolean }) {
  const cta = k.cta ?? "Pelaa";
  const merkki = k.merkki ? (
    <>
      {k.live ? <i className="sk-live" aria-hidden="true" /> : null}
      {k.merkki}
    </>
  ) : null;
  return (
    <a className={k.teksti ? "sk-kortti sk-kortti--teksti" : "sk-kortti"} href={k.href} data-korostus={k.korostus ? "" : undefined} {...data}>
      <span className="sk-kuva" data-sovitus={k.sovitus}>
        {k.kuva ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={k.kuva} alt="" loading={eager ? "eager" : "lazy"} decoding="async" width={320} height={200} style={k.kuvaPos ? ({ objectPosition: k.kuvaPos } as CSSProperties) : undefined} />
        ) : (
          <span className="sk-kuvaton" aria-hidden="true">{k.kuvaton}</span>
        )}
        {/* Desktop-kortti: merkki kuvan päällä. Rivissä sama merkki on tekstipuolella (sk-merkki--rivi). */}
        {merkki ? <span className="sk-merkki sk-merkki--kuva">{merkki}</span> : null}
      </span>
      <span className="sk-teksti">
        {merkki ? <span className="sk-merkki sk-merkki--rivi">{merkki}</span> : null}
        <span className="sk-nimi">{katko(k.nimi)}</span>
        {k.rivi ? <span className="sk-syy">{k.rivi}</span> : null}
        {k.teksti ? <span className="sk-toimitus">{k.teksti}</span> : null}
        <span className="sk-cta">{cta} <span aria-hidden="true">→</span></span>
      </span>
    </a>
  );
}

/** Hub-sivun laajuus (runko §3): rivit allekkain mobiilissa, ≥ 768 kahdessa sarakkeessa; aina sama rivi, ei kuvaruudukkoa.
 *  Ensimmäiset `eager` kuvaa ladataan heti (ensimmäinen ruutu), loput laiskasti. */
export default function HubRivit({ kortit, nimi, eager = 4 }: { kortit: RiviKortti[]; nimi: string; eager?: number }) {
  if (!kortit.length) return null;
  return (
    <ul className="sk-rivi sk-rivi--hub" aria-label={nimi}>
      {kortit.map((k, i) => (
        <li key={k.href} className="sk-li">
          <RiviLinkki k={k} eager={i < eager} />
        </li>
      ))}
    </ul>
  );
}

/** Avautuva rivi (Kuvavisat, Heikki 12.11.2026): sama rivi, mutta napautus avaa aiheen visalistan rivin alle (natiivi
 *  <details>, ei JavaScriptiä). Linkit ≥ 44 px; ryhmän otsikko (esim. "Vaikeustaso") pienenä. */
export type AvattavaRivi = { avain: string; kortti: RiviKortti; ryhmat: Array<{ otsikko: string | null; linkit: Array<{ href: string; nimi: string }> }> };

/** Hub-lista, jonka alussa on tavallisia linkkirivejä (esim. viikkovisa) ja sen jälkeen avautuvia rivejä. */
export function HubAvattavat({ kortit = [], avattavat, nimi, eager = 4 }: { kortit?: RiviKortti[]; avattavat: AvattavaRivi[]; nimi: string; eager?: number }) {
  return (
    <ul className="sk-rivi sk-rivi--hub sk-rivi--avattava" aria-label={nimi}>
      {kortit.map((k, i) => (
        <li key={k.href} className="sk-li">
          <RiviLinkki k={k} eager={i < eager} />
        </li>
      ))}
      {avattavat.map((a, i) => (
        <li key={a.avain} className="sk-li">
          <details className="sk-avattava" id={a.avain}>
            <summary className="sk-kortti">
              <RiviKuva k={a.kortti} eager={kortit.length + i < eager} />
              <span className="sk-teksti">
                {a.kortti.merkki ? <span className="sk-merkki sk-merkki--rivi">{a.kortti.merkki}</span> : null}
                <span className="sk-nimi">{katko(a.kortti.nimi)}</span>
                {a.kortti.rivi ? <span className="sk-syy">{a.kortti.rivi}</span> : null}
              </span>
              <span className="sk-avaa" aria-hidden="true" />
            </summary>
            <div className="sk-avattu">
              {a.ryhmat.map((r, j) => (
                <div key={r.otsikko ?? `r${j}`} className="sk-avattu-ryhma">
                  {r.otsikko ? <span className="sk-avattu-otsikko">{r.otsikko}</span> : null}
                  <ul className="sk-avattu-linkit">
                    {r.linkit.map((l) => (
                      <li key={l.href}><a href={l.href}>{l.nimi}</a></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
