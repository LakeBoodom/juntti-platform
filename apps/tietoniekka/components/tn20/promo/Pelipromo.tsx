// PELIPROMO (brief ja Claude Designin malli 27.12.2026, Heikki) — sivuston yksi peli- ja mainoskortti. Viisi osaa aina samassa
// järjestyksessä: kuva-alue (pelin ydinhetki), nimi ja aihetunniste, arvolupaus, tietorivi ja pelikohtainen kehote.
// Asettelu valikoituu kortin omasta leveydestä: pinottu (pelirivi ja puhelin), vaaka ≥ 440 px, leveä ≥ 700 px. Koko kortti on
// yksi linkki; uudessa Kumpi?-kortissa lisäksi vaihtoehdot. Data valmiina lib/promo/data.ts:stä, joten komponentti toimii myös selaimessa (visasivu).
import type { CSSProperties } from "react";
import { katko } from "@/lib/kokoelmat/data";
import { MAINOSLAUSE } from "@/lib/promo/tekstit";
import type { Pelipromo as PelipromoData, PromoTila } from "@/lib/promo/tyypit";
import { Renkaat } from "@/components/tn20/kumpi15/PeliPalkki";
import { Sudokunimi } from "@/components/tn20/alypelit/kahvisudoku/Kuvio";
import KuvaAlue from "./KuvaAlue";
import "./pelipromo.css";
import "./pelipromo-hubit.css";

const Vaakku = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const TILA: Record<PromoTila, { merkki: string; rivi: string }> = { kesken: { merkki: "Kesken", rivi: "Kesken" }, tehty: { merkki: "Tehty", rivi: "Tehty tänään" } };

export default function Pelipromo({ promo: p, entry, otsikkotaso: Otsikko = "h3", kopio, tunnus, muoto, tila, perhe, koko, style }: {
  promo: PelipromoData;
  /** Lähde mittaukseen (data-tn-entry), jos se ei tule ympäröivästä osiosta. */
  entry?: string;
  otsikkotaso?: "h2" | "h3" | "h4";
  /** Saman kortin toinen kopio sivulla: ankkuri ei ole id, koska id saa olla vain kerran. */
  kopio?: boolean;
  /** Kortin id, kun promolla ei ole omaa ankkuria. */
  tunnus?: string;
  /** Mainospaikan 300 × 250 (Kumpi? ja Yhdistä): kysymys ja pari ilman kuvia, lyhyt lause. */
  muoto?: "mainos";
  /** Päivän pelin tila: tietorivi vaihtuu merkinnäksi ja kehote toimintoon (Heikki 31.12.2026). */
  tila?: PromoTila;
  /** Peliperheen nimi (esim. Älypelit) nimen yllä, kun kortti on oman hubinsa ulkopuolella. */
  perhe?: string;
  /** Kirjaston koko, kun sitä ei päätellä leveydestä (tarkistusskripti). */
  koko?: "hubilista";
  style?: CSSProperties;
}) {
  const mainos = muoto === "mainos";
  const uusi = tila === "tehty" ? p.paivan?.uusi : undefined;
  const href = uusi?.href ?? p.href;
  const teksti = mainos ? (
    <>
      <span className="pp-tieto">{p.nimi}{p.tagi && ` · ${p.tagi}`}</span>
      <Otsikko className="pp-lause">{MAINOSLAUSE[p.kuva.laji] ?? p.lause}</Otsikko>
      <span className="pp-kehote">Pelaa<span aria-hidden="true"> →</span></span>
    </>
  ) : (
    <>
      {perhe && <span className="pp-perhe">{perhe}</span>}
      <Otsikko className="pp-nimi"><span>{p.kuva.laji === "sudoku" ? <Sudokunimi /> : katko(p.nimi)}{p.kuva.laji === "yhdista" && <Renkaat className="pp-renkaat" />}</span>{p.tagi && <>{" "}<span className="pp-tagi">{katko(p.tagi)}</span></>}</Otsikko>
      <span className="pp-lause">{katko(p.lause)}</span>
      {tila ? <span className="pp-tieto" data-tila={tila}>{tila === "tehty" && <Vaakku />}{TILA[tila].rivi}</span> : p.tieto && <span className="pp-tieto">{p.tieto}</span>}
      <span className="pp-kehote">{uusi?.kehote ?? (tila && p.tilaKehote?.[tila]) ?? (tila === "kesken" ? "Jatka" : p.kehote)}<span aria-hidden="true"> →</span></span>
    </>
  );
  return (
    <div className="pp-paikka" id={(kopio ? undefined : p.ankkuri) ?? tunnus} data-ankkuri={kopio ? p.ankkuri : undefined} data-promo={p.avain} data-muoto={muoto} data-koko={koko} data-tn-entry={entry} style={style}>
      {p.kuva.laji === "kumpi15" ? (
        /* Vaihtoehdot ovat omia linkkejään, joten kortin linkki on tekstiosa, joka ulottuu koko kortin alle. */
        <div className="pp" data-jaettu>
          <KuvaAlue kuva={p.kuva} />
          <a className="pp-teksti" href={p.href}>{teksti}</a>
        </div>
      ) : (
        <a className="pp" href={href} data-kulta={p.kuva.laji === "megavisa" || undefined} data-tila={tila}>
          <KuvaAlue kuva={p.kuva} tila={tila} merkki={tila && <span className="pp-merkki" data-tila={tila}>{tila === "tehty" && <Vaakku />}{TILA[tila].merkki}</span>} />
          <span className="pp-teksti">{teksti}</span>
        </a>
      )}
    </div>
  );
}
