"use client";
// ÄLYPELIT — pelilautojen yhteiset palat: tilarivi, palaute, rivikortti ja lautojen rajapinta.
import { useEffect, useRef, type ReactNode } from "react";
import type { RiviKohde } from "@/lib/alypelit/tyypit";

export type Valmis = { pisteet: number; max: number; ratkaisut: ReactNode; luovutus?: boolean; /** Kerrostalokyttääjä, mittaus. */ vihjeet?: number; kesto?: number; /** Kahvisudoku: tuloksen rivi, ja aiemmin ratkaistun palautus muistista ilman kirjauksia. */ selite?: string; palautettu?: boolean };
export type LautaProps<T> = { t: T; onAloitus: () => void; onValmis: (v: Valmis) => void; /** Edellisen tuloksen kortissa annettu ensimmäinen valinta (?valinta=), paikka 0…. */ alku?: number | null };

/** Ensimmäinen valinta kerran, kun lauta on valmis. */
export function useAlku(alku: number | null | undefined, valitse: (i: number) => void, valmis = true) {
  const tehty = useRef(false);
  useEffect(() => {
    if (alku == null || !valmis || tehty.current) return;
    tehty.current = true;
    valitse(alku);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alku, valmis]);
}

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
      <b>{otsikko ?? (ok ? "✓ Oikein" : "× Ei aivan")}</b>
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
