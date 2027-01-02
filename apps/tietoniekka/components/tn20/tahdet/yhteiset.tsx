"use client";
// Tähdet ja legendat: selaimen yhteiset palat (konteksti, kuva, tuomio, päivä). Ks. TahdetKehys.tsx.
import { createContext, useContext, useEffect, useState, type CSSProperties } from "react";
import type { TahtiTieto } from "@/lib/tahdet/data";
import type { Alku } from "./Jatko";
import { helsinkiIso } from "@/lib/tahdet/yhteiset";

export type TahdetAineisto = {
  tahdet: Record<string, TahtiTieto>;
  sukunimet: Record<string, number>;
  paiva: string;
};

export type TahdetKonteksti = TahdetAineisto & {
  /** Avaa pelinäkymän (hash #peli-<nimi>), selaimen takaisin-nappi palaa kokoelmaan. */
  avaa: (peli: string, alku?: Alku | null) => void;
  /** Edellisen tuloksen kortissa annettu valinta tälle pelille, tai null. */
  alku: (peli: string) => Alku | null;
  nollaaAlku: () => void;
  /** Takaisin kokoelmasivulle. */
  sulje: () => void;
  /** Pelin tulos on näkyvissä (Jatko): kehys näyttää ehdotukset vasta silloin. */
  loppu: (nakyy: boolean) => void;
  /** Selaimen Suomen päivä (ISO). */
  iso: string;
};

export const Konteksti = createContext<TahdetKonteksti | null>(null);
export const useTahdet = () => useContext(Konteksti)!;

/** Selaimen Suomen päivä; ensimmäinen renderöinti palvelimen päivällä (ei hydraatioeroa), tarkistus minuutin välein. */
export function useHelsinkiIso(palvelin: string): string {
  const [iso, setIso] = useState(palvelin);
  useEffect(() => {
    const paivita = () => setIso(helsinkiIso());
    paivita();
    const t = setInterval(paivita, 60_000);
    document.addEventListener("visibilitychange", paivita);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", paivita);
    };
  }, []);
  return iso;
}

/** Henkilökuva protyypin rajauksella (object-position 50 % y %). Kuvaton → nimi tähdellä. */
export function Kuva({ slug, zoom, pos, lataa, onError, onLoad, kuvaRef }: {
  slug: string; zoom?: number; pos?: string; lataa?: "lazy" | "eager";
  onError?: () => void; onLoad?: () => void; kuvaRef?: React.Ref<HTMLImageElement>;
}) {
  const { tahdet } = useTahdet();
  const t = tahdet[slug];
  if (!t?.kuva) return <div className="tl-henkilo">★ &nbsp;{t?.nimi ?? ""}</div>;
  const tyyli = (zoom || pos ? { "--zoom": zoom ?? 1, "--pos": pos ?? `50% ${t.kuvaY}%` } : undefined) as CSSProperties | undefined;
  return (
    <div className="tl-pic" style={tyyli}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={kuvaRef} src={t.kuva} alt="" loading={lataa} decoding="async" style={{ objectPosition: `50% ${t.kuvaY}%` }} onError={onError} onLoad={onLoad} />
    </div>
  );
}

/** Iso palaute (Oikein! / Huti! / Aika loppui!). Väri ei ole ainoa merkki: ✓ ja teksti. */
export function Tuomio({ ok, otsikko, arvo }: { ok: boolean; otsikko: string; arvo?: string }) {
  return (
    <div role="status" className={`tl-verdict${ok ? " tl-yes" : ""}`}>
      {ok ? "✓ " : ""}
      {otsikko}
      {arvo ? <span>{arvo}</span> : null}
    </div>
  );
}

/** Pelin yläreuna: nimi vasemmalla, tila oikealla. */
export function PeliRivi({ nimi, children }: { nimi: string; children?: React.ReactNode }) {
  return (
    <div className="tl-line">
      <small>{nimi}</small>
      {children}
    </div>
  );
}
