"use client";
// Osion kortit auki paikallaan. Kaikki kortit ovat HTML:ssä (hakukone näkee linkit); CSS piilottaa ylimääräiset, ja nappi
// näkyy vain leveyksillä, joilla jotain on piilossa (data-maara, runko3.css).
import { useState } from "react";

export default function NaytaKaikki({ maara, osio }: { maara: number; osio: string }) {
  const [auki, setAuki] = useState(false);
  return (
    <button
      type="button"
      className="kr3-kaikki"
      aria-expanded={auki}
      aria-controls={`${osio}-kortit`}
      onClick={() => {
        document.getElementById(`${osio}-kortit`)?.toggleAttribute("data-auki", !auki);
        setAuki(!auki);
      }}
    >
      {auki ? "Näytä vähemmän" : `Näytä kaikki ${maara}`} <span aria-hidden="true">{auki ? "↑" : "→"}</span>
    </button>
  );
}
