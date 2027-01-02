"use client";
// Tuloksen kortissa annettu ensimmäinen vastaus (?valinta=): peli tekee sen kerran avautuessaan. Valinta poistetaan osoitteesta, joten
// sivun päivitys, Takaisin-nappi ja jaettu linkki eivät toista sitä. Palvelin on jo tarkistanut arvon.
import { useEffect, useRef } from "react";
import { VALINTA } from "./tyypit";

export function poistaValinta() {
  try {
    const u = new URL(window.location.href);
    if (!u.searchParams.has(VALINTA)) return;
    u.searchParams.delete(VALINTA);
    window.history.replaceState(window.history.state, "", u.toString());
  } catch { /* ei estä peliä */ }
}

export function useAlkuvastaus<T>(vastaus: T | null | undefined, vastaa: (v: T) => void) {
  const tehty = useRef(false);
  useEffect(() => {
    if (tehty.current) return;
    tehty.current = true;
    poistaValinta();
    if (vastaus != null) vastaa(vastaus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
