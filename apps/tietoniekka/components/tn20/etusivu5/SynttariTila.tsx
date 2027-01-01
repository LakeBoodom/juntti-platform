"use client";
// Päivän synttärivisan yläteksti. Pelattu visa saa saman merkinnän kuin Päivän älypeli. Tieto on PelattuTanaan-laskurin omasta muistista.
import { useEffect, useState } from "react";
import { PELATTU_PVM } from "./PelattuTanaan";

export default function SynttariTila({ quizId, tanaan, nimi }: { quizId: string; tanaan: string; nimi: string }) {
  const [tehty, setTehty] = useState(false);
  useEffect(() => {
    const lue = () => {
      try { setTehty((JSON.parse(localStorage.getItem(PELATTU_PVM) ?? "{}") as Record<string, string>)[quizId] === tanaan); } catch { /* yksityinen selaus */ }
    };
    lue();
    /* Paluu selaimen takaisin-napilla (bfcache) ei aja efektiä uudelleen. */
    window.addEventListener("pageshow", lue);
    return () => window.removeEventListener("pageshow", lue);
  }, [quizId, tanaan]);
  return <span className="tn-es-ljn-kicker" data-tehty={tehty || undefined}>{tehty ? "✓ Tehty tänään" : nimi}</span>;
}
