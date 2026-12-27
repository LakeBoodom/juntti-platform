"use client";
// JAA VISA — tietovisan jako tuloksessa (Suositukset 1.2, Heikki 15.12.2026): hillitty painike avaa yhteisen JakoIkkunan.
// Oletuksena nimi ja linkki, oma tulos vain pyynnöstä. Sama painike Tulosnäkymä 1.2:ssa ja Visasivu 3:ssa sekä kokoelmasivun avausvisassa
// (Heikki 27.12.2026).
import { useRef, useState } from "react";
import JakoIkkuna from "@/components/tn20/jako/JakoIkkuna";
import type { Jakokanava } from "@/components/tn20/jako/Jakoalue";
import "@/components/tn20/suositukset/suositukset.css";

export type VisanJako = { nimi: string; kuva: string | null; tuloslause: string; url: string | null; tulosUrl: string | null; onJaettu?: (k: Jakokanava) => void | Promise<unknown> };

/** tulosValinta false = pelattu aiemmin ilman tallennettua tulosta, jolloin tulosta ei voi lisätä. */
export default function JaaVisa({ jako, tulosValinta }: { jako: VisanJako; tulosValinta?: boolean }) {
  const [auki, setAuki] = useState(false);
  const nappi = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={nappi} type="button" className="sks-toiminto" onClick={() => setAuki(true)} aria-haspopup="dialog">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" /></svg>
        Jaa visa
      </button>
      <JakoIkkuna auki={auki} sulje={() => { setAuki(false); nappi.current?.focus(); }} tulosValinta={tulosValinta} {...jako} />
    </>
  );
}
