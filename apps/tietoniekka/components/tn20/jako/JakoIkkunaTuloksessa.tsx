"use client";
// Sama JakoIkkuna, mutta ladattuna vasta tulosnäkymän ilmestyessä: visasivun ja pelin ensimmäinen lataus ei kanna ikkunaa
// eikä sen tyylejä (Heikki 27.12.2026: sivun paino ennen vieritystä ei saa kasvaa). Epäonnistunut lataus (yhteys poikki)
// yritetään uudelleen, kun ikkuna avataan.
import { useEffect, useState, type ComponentProps } from "react";
import type JakoIkkuna from "./JakoIkkuna";

export default function JakoIkkunaTuloksessa(p: ComponentProps<typeof JakoIkkuna>) {
  const [Ikkuna, setIkkuna] = useState<typeof JakoIkkuna | null>(null);
  useEffect(() => {
    if (!Ikkuna) import("./JakoIkkuna").then((m) => setIkkuna(() => m.default), () => {});
  }, [Ikkuna, p.auki]);
  return Ikkuna && <Ikkuna {...p} />;
}
