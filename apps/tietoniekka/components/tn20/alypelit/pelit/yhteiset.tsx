"use client";
// ÄLYPELIT — pelilautojen yhteiset palat: tilarivi, palaute, rivikortti ja lautojen rajapinta.
import type { ReactNode } from "react";
import type { RiviKohde } from "@/lib/alypelit/tyypit";

export type Valmis = { pisteet: number; max: number; ratkaisut: ReactNode; luovutus?: boolean; /** Kerrostalokyttääjä, mittaus. */ vihjeet?: number; kesto?: number; /** Kahvisudoku: tuloksen rivi, ja aiemmin ratkaistun palautus muistista ilman kirjauksia. */ selite?: string; palautettu?: boolean };
export type LautaProps<T> = { t: T; onAloitus: () => void; onValmis: (v: Valmis) => void };

export function Tila({ vasen, oikea }: { vasen: ReactNode; oikea?: ReactNode }) {
  return (
    <div className="aly-tila" role="status">
      <span>{vasen}</span>
      {oikea != null && <span>{oikea}</span>}
    </div>
  );
}

/** Välitön selkeä palaute: tunnus + teksti + väri (ei pelkkä väri). */
export function Palaute({ ok, otsikko, children }: { ok: boolean; otsikko?: string; children?: ReactNode }) {
  return (
    <div role="status" className={`aly-palaute ${ok ? "ok" : "ei"}`}>
      <b>{otsikko ?? (ok ? "✓ Oikein!" : "× Ei aivan")}</b>
      {children && <span>{children}</span>}
    </div>
  );
}

export function Muotokuva({ k }: { k: RiviKohde }) {
  if (!k.kuva) return null;
  return (
    <span className="aly-muotokuva" aria-hidden="true">
      <img src={k.kuva} alt="" loading="lazy" decoding="async" />
    </span>
  );
}

export function KohdeNimi({ k }: { k: RiviKohde }) {
  return (
    <span className="aly-nimi">
      {k.nimi}
      {k.tarkenne && <small>{k.tarkenne}</small>}
    </span>
  );
}

/** Ratkaisulista: kohteet oikeassa järjestyksessä arvoineen. */
export function RatkaisuRivi({ kohteet }: { kohteet: RiviKohde[] }) {
  return (
    <div>
      {kohteet.slice().sort((a, b) => a.arvo - b.arvo).map((k) => (
        <div key={k.id} className="aly-rivi">
          <Muotokuva k={k} />
          <KohdeNimi k={k} />
          <span className="aly-arvo">{k.teksti}</span>
        </div>
      ))}
    </div>
  );
}
