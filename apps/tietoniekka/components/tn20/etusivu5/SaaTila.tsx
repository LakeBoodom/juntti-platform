"use client";
// Sääniekka-kortin tila (Heikki 14.12.2026): kun uusin kierros on pelattu, kortissa näkyvät pisteet ja "Katso tulos".
// Uusi kierros (klo 5.30 ja 18.30) palauttaa kortin pelaamattomaksi. Pisteet kirjaa SaaniekkaClient (tn_saaniekka[tunnus].p).
import { SN_NIMI } from "@/lib/saaniekka/nimet";
import { useEffect, useState } from "react";

export default function SaaTila({ tunnus, slotti, osa }: { tunnus: string; slotti: "aamu" | "ilta"; osa: "nimi" | "nappi" }) {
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
  const ilta = slotti === "ilta";
  if (osa === "nimi") return <>{ilta ? "Illan" : "Aamun"} {SN_NIMI}{p === null ? "" : ` · ${p}/600 p`}</>;
  return <>{p === null ? `Pelaa ${ilta ? "illan" : "aamun"} sää` : "Katso tulos"}</>;
}
