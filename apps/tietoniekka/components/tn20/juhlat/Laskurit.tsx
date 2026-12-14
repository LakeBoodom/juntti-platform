"use client";
// Juhlat-bannerin laskuri (CD "Juhlat-banneri v0.2"). Kokoelmasivun laskuri on herossa (JuhlatSisalto, 14.12.2026).
//  - Laskennat: etusivun bannerin päivämäärä, joka laskee nollasta oikeaan lukuun kerran
//    latauksessa (1,5 s viive, 1,1 s). Vähennetty liike → luku näkyy heti valmiina.
// Palvelin renderöi valmiin luvun, joten sivu toimii myös ilman JavaScriptiä.

import { useEffect, useRef, useState } from "react";

export function Laskenta({ paivia }: { paivia: number }) {
  const [arvo, setArvo] = useState(paivia);
  const raf = useRef(0);
  useEffect(() => {
    if (paivia <= 0 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t0 = performance.now() + 1500, kesto = 1100;
    setArvo(0);
    const askel = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / kesto));
      setArvo(Math.round(paivia * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf.current = requestAnimationFrame(askel);
    };
    raf.current = requestAnimationFrame(askel);
    return () => cancelAnimationFrame(raf.current);
  }, [paivia]);
  return <>{paivia <= 0 ? "Nyt" : arvo}</>;
}
