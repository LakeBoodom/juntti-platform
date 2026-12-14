"use client";
// Sääniekka-kortin tila (Heikki 14.12.2026): kun uusin kierros on pelattu, kortissa näkyvät pisteet ja "Katso tulos".
// Uusi kierros (klo 5.30 ja 18.30) palauttaa kortin pelaamattomaksi. Pisteet kirjaa SaaniekkaClient (tn_saaniekka[tunnus].p).
import { SN_NIMI } from "@/lib/saaniekka/nimet";
import { useEffect, useState } from "react";

export default function SaaTila({ tunnus, kierros, osa }: { tunnus: string; kierros: string; osa: "kicker" | "nappi" }) {
  const [p, setP] = useState<number | null>(null);
  useEffect(() => {
    const lue = () => {
      try {
        const v = (JSON.parse(localStorage.getItem("tn_saaniekka") ?? "{}") as Record<string, { p?: unknown }>)[tunnus]?.p;
        setP(typeof v === "number" ? v : null);
      } catch { /* yksityinen selaus */ }
    };
    lue();
    /* Paluu selaimen takaisin-napilla (bfcache) ei aja efektiä uudelleen. */
    window.addEventListener("pageshow", lue);
    return () => window.removeEventListener("pageshow", lue);
  }, [tunnus]);
  if (osa === "kicker") return <>{SN_NIMI} · {p === null ? kierros : `${p}/600 p`}</>;
  return <>{p === null ? "Pelaa päivän sää" : "Katso tulos"}</>;
}
