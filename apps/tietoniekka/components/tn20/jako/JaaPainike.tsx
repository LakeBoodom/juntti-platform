"use client";
// JAA-PAINIKE — jokaisen pelin ja visan jako (Heikki 27.12.2026): sama hillitty painike kuin visasivulla, avaa JakoIkkunan.
// Pelimuodoissa "Jaa peli", tietovisoissa "Jaa visa" (myös megavisa, kuvavisa, viikkovisa ja äänivisa). Oletuksena viestissä on
// vain nimi ja linkki, oma tulos vasta kytkimestä. Tekstit lib/korttinimi.ts:stä. Pelin esikatselukortti luetaan sivun omista
// og-tiedoista, koska WhatsApp näyttää linkistä juuri ne; jos jaettava sivu on toinen, kortti annetaan propsina.
import { useRef, useState } from "react";
import JakoIkkuna from "./JakoIkkunaTuloksessa";
import type { Jakokanava } from "./useJako";
import { jaaPeliTeksti } from "@/lib/korttinimi";
import "@/components/tn20/suositukset/suositukset.css";

export type Jakokortti = { otsikko: string; kuvaus: string; kuva: string | null };
export type Jako = {
  /** Visan tai pelin tunnistettava nimi. */
  nimi: string;
  kuva?: string | null;
  /** Visassa lause ("Sain 8/10 oikein."), pelissä koko viesti (tulosjakoteksti tai vastahaasteteksti). */
  tuloslause: string;
  /** Suora linkki ilman tulosta (null = ei vielä valmis) ja linkki tuloksen kanssa. */
  url: string | null;
  tulosUrl: string | null;
  /** false = tulosta ei voi lisätä (ei tulosta tai nolla oikein). */
  tulosValinta?: boolean;
  kortti?: Jakokortti;
  onJaettu?: (k: Jakokanava) => void | Promise<unknown>;
};

/** Sama kuvake niissä peleissä, joilla on oma jakoikkunan avaus (älypelit). */
export const JAKOKUVAKE = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" /></svg>;

function sivunKortti(): Jakokortti | undefined {
  const lue = (p: string) => document.querySelector<HTMLMetaElement>(`meta[property="og:${p}"]`)?.content ?? "";
  const otsikko = lue("title");
  if (!otsikko) return undefined;
  let kuva: string | null = null;
  try { const u = new URL(lue("image")); kuva = u.pathname + u.search; } catch { /* ei jakokuvaa */ }
  return { otsikko, kuvaus: lue("description"), kuva };
}

export default function JaaPainike({ laji, jako }: { laji: "peli" | "visa"; jako: Jako }) {
  const [auki, setAuki] = useState(false);
  const [kortti, setKortti] = useState<Jakokortti>();
  const nappi = useRef<HTMLButtonElement>(null);
  const peli = laji === "peli";
  const teksti = peli ? "Jaa peli" : "Jaa visa";
  const avaa = () => {
    if (peli) setKortti(jako.kortti ?? sivunKortti());
    setAuki(true);
  };
  return (
    <>
      <button ref={nappi} type="button" className="sks-toiminto" onClick={avaa} aria-haspopup="dialog">
        {JAKOKUVAKE}
        {teksti}
      </button>
      <JakoIkkuna
        auki={auki}
        sulje={() => { setAuki(false); nappi.current?.focus(); }}
        otsikko={teksti}
        nimi={jako.nimi}
        kuva={(peli ? kortti?.kuva : jako.kuva) ?? null}
        viesti={peli ? { perus: jaaPeliTeksti(jako.nimi) } : undefined}
        linkkikortti={peli ? { otsikko: kortti?.otsikko ?? jako.nimi, kuvaus: kortti?.kuvaus ?? "" } : undefined}
        tuloslause={jako.tuloslause}
        url={jako.url}
        tulosUrl={jako.tulosUrl}
        tulosValinta={jako.tulosValinta}
        onJaettu={jako.onJaettu}
      />
    </>
  );
}
