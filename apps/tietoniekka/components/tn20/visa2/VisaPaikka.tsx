"use client";
// VISASIVU 2.0 — yksi visakorttipaikka: ensimmäinen ehdokas, jota ei ole pelattu ja jota tulosnäkymän suositukset
// (.sks-tulos) eivät jo näytä. Valinta tehdään kerran, joten kortti ei vaihdu kesken pelin.
import { useEffect, useState } from "react";
import KorttiVisa from "@/components/tn20/luonto2/KorttiVisa";
import { luePelatut } from "@/lib/pelatutPelit";
import type { VisaKortti } from "@/lib/luonto2/tyypit";

export default function VisaPaikka({ ehdokkaat, avain, muoto, savyt }: { ehdokkaat: VisaKortti[]; avain: string; muoto?: "kortti" | "nosto"; savyt?: Record<string, string> }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    /* Suositukset valitaan selaimen historiasta vasta latauksen jälkeen → odotetaan, että ne ovat näkyvissä. */
    const id = window.setTimeout(() => {
      const pelatut = luePelatut();
      const ylla = document.querySelector(".sks-tulos")?.textContent ?? "";
      const n = ehdokkaat.findIndex((k) => !pelatut.has(k.id) && !ylla.includes(k.nimi));
      if (n > 0) setI(n);
    }, 60);
    return () => window.clearTimeout(id);
  }, [ehdokkaat]);
  const k = ehdokkaat[i];
  return k ? <KorttiVisa key={k.slug} kortti={k} avain={`${avain}-${k.slug}`} muoto={muoto} savy={savyt?.[k.slug]} /> : null;
}
