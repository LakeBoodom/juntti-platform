"use client";
// ESIKATSELUN ?nayta=tulos (Heikki 1.1.2027): peli avautuu suoraan esimerkkitulokseen, jotta tulosnäkymän voi katsoa pelaamatta.
// Ei toimi tuotannossa eikä kirjaa, tallenna tai merkitse mitään pelatuksi.
import { useEffect } from "react";

const TUOTANTO = ["tietoniekka.fi", "www.tietoniekka.fi"];
export const naytaTulos = (): boolean => !TUOTANTO.includes(window.location.hostname) && new URLSearchParams(window.location.search).get("nayta") === "tulos";

/** Ajetaan kerran pelin omien alkutoimien jälkeen: kutsu viimeisenä. */
export function useNaytaTulos(nayta: () => void) {
  useEffect(() => {
    if (naytaTulos()) nayta();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
