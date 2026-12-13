"use client";
// HENKILÖHAASTEEN ETENEMINEN (pilotti 12.12.2026): vain tämän selaimen muistissa (localStorage), ei kantaan.
// Avain tn_henkilohaaste = { <slug>: { pelit: { kaksi: {o, n}, … }, valmis?: 1 } }. Tallessa on paras tulos: pelin
// suorittaminen (onko pelattu) ja osaaminen (o/n) pysyvät erillään. Visan tulos luetaan lisäksi GameClientin
// omasta avaimesta (tn_quiz_results), joten ennen pilottia pelattu visa lasketaan mukaan.
import { useCallback, useEffect, useState } from "react";
import type { HaastePeli } from "./tyypit";

const AVAIN = "tn_henkilohaaste";
const TAPAHTUMA = "tn-henkilohaaste";

export type PeliTulos = { o: number; n: number };
export type Eteneminen = Partial<Record<HaastePeli, PeliTulos>>;
type Talletus = Record<string, { pelit?: Eteneminen; valmis?: 1 }>;

const kelpo = (t: unknown): t is PeliTulos => {
  const x = t as PeliTulos | null;
  return !!x && Number.isFinite(x.o) && Number.isFinite(x.n) && x.n > 0;
};

function lueKaikki(): Talletus {
  try {
    const t = JSON.parse(localStorage.getItem(AVAIN) ?? "{}");
    return t && typeof t === "object" ? (t as Talletus) : {};
  } catch {
    return {};
  }
}

/* Pidempi peli korvaa aina lyhyemmän (kysymyksiä on lisätty), muuten parempi osuus. */
const parempi = (a: PeliTulos | undefined, b: PeliTulos): PeliTulos => (!kelpo(a) || a.n < b.n ? b : a.n > b.n || a.o / a.n >= b.o / b.n ? a : b);

export function lueEteneminen(slug: string, visaId: string | null): Eteneminen {
  const pelit: Eteneminen = {};
  for (const [k, v] of Object.entries(lueKaikki()[slug]?.pelit ?? {})) if (kelpo(v)) pelit[k as HaastePeli] = v;
  if (visaId) {
    try {
      const v = JSON.parse(localStorage.getItem("tn_quiz_results") ?? "{}")[visaId] as { right: number; total: number } | undefined;
      const t = v ? { o: v.right, n: v.total } : null;
      if (kelpo(t)) pelit.visa = parempi(pelit.visa, t);
    } catch { /* estetty tai rikkinäinen muisti */ }
  }
  return pelit;
}

/** Tallentaa tuloksen, jos se on parempi kuin vanha. Palauttaa true, kun peli pelattiin ensimmäistä kertaa. */
export function tallennaPeli(slug: string, peli: HaastePeli, o: number, n: number): boolean {
  if (!slug || n <= 0) return false;
  const kaikki = lueKaikki();
  const vanha = kaikki[slug]?.pelit?.[peli];
  kaikki[slug] = { ...kaikki[slug], pelit: { ...kaikki[slug]?.pelit, [peli]: parempi(vanha, { o, n }) } };
  try {
    localStorage.setItem(AVAIN, JSON.stringify(kaikki));
    window.dispatchEvent(new Event(TAPAHTUMA));
  } catch { /* estetty muisti: eteneminen ei säily */ }
  return !kelpo(vanha);
}

/** Merkitsee haasteen suoritetuksi. true = ensimmäinen kerta (mittaus kirjataan kerran). */
export function merkitseValmis(slug: string): boolean {
  const kaikki = lueKaikki();
  if (kaikki[slug]?.valmis) return false;
  kaikki[slug] = { ...kaikki[slug], valmis: 1 };
  try { localStorage.setItem(AVAIN, JSON.stringify(kaikki)); } catch { return false; }
  return true;
}

/** Päivittyy heti, kun peli päättyy tällä sivulla, ja kun pelaaja palaa visasta tai Järjestästä (myös selaimen
 *  paluunapilla, jolloin sivu tulee muistista ilman uutta latausta). */
export function useEteneminen(slug: string, visaId: string | null): { pelit: Eteneminen; ladattu: boolean } {
  const [tila, setTila] = useState<{ pelit: Eteneminen; ladattu: boolean }>({ pelit: {}, ladattu: false });
  const lue = useCallback(() => setTila({ pelit: lueEteneminen(slug, visaId), ladattu: true }), [slug, visaId]);
  useEffect(() => {
    lue();
    const nakyviin = () => { if (document.visibilityState === "visible") lue(); };
    window.addEventListener(TAPAHTUMA, lue);
    window.addEventListener("storage", lue);
    window.addEventListener("pageshow", lue);
    document.addEventListener("visibilitychange", nakyviin);
    return () => {
      window.removeEventListener(TAPAHTUMA, lue);
      window.removeEventListener("storage", lue);
      window.removeEventListener("pageshow", lue);
      document.removeEventListener("visibilitychange", nakyviin);
    };
  }, [lue]);
  return tila;
}
