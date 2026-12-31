"use client";
// PALUURIVI hubin heron alla (Claude Design 29.12.2026): huomenna uudet pulmat ja perheen putki. PaluuriviNakyma on pelkkä ulkoasu
// (kirjasto), Paluurivi lukee putken selaimen muistista.
import { useEffect, useState } from "react";
import type { PerheAvain } from "@/lib/peliperheet";
import { luePeliputki, PUTKI_TAPAHTUMA } from "@/lib/peliputki";
import "./hubi.css";

type Ulkoasu = { /** Karttapeleissä tehtävät, Älypeleissä pulmat. */ sana: "pulmat" | "tehtävät"; putki: number; /** Kaikki päivän pelit pelattu. */ kaikki: boolean };

export function PaluuriviNakyma({ sana, putki, kaikki }: Ulkoasu) {
  const paivia = <><b>{putki}</b> {putki === 1 ? "päivä" : "päivää"}</>;
  return (
    <div className="hb-paluu">
      {kaikki ? (
        <span data-tehty=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>Kaikki päivän {sana} pelattu</span>
      ) : (
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 5v3M4.6 9.6l2 2M19.4 9.6l-2 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>Huomenna uudet {sana}</span>
      )}
      <span className="hb-putki">
        {putki === 0 ? (kaikki ? "Huomenna uudet" : "Pelaa tänään, niin putki alkaa") : <span>Putki {paivia}{kaikki ? " · huomenna uudet" : putki > 1 && " peräkkäin"}</span>}
      </span>
    </div>
  );
}

export default function Paluurivi({ perhe, ...muut }: Omit<Ulkoasu, "putki"> & { perhe: PerheAvain }) {
  const [putki, setPutki] = useState(0);
  useEffect(() => {
    const lue = () => setPutki(luePeliputki(perhe));
    lue();
    window.addEventListener(PUTKI_TAPAHTUMA, lue);
    window.addEventListener("pageshow", lue);
    return () => { window.removeEventListener(PUTKI_TAPAHTUMA, lue); window.removeEventListener("pageshow", lue); };
  }, [perhe]);
  return <PaluuriviNakyma {...muut} putki={putki} />;
}
