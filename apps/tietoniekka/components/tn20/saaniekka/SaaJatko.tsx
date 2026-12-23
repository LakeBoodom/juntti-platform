"use client";
// SÄÄNIEKAN TULOSSIVU — päivän toinen kierros, jos se on pelaamatta, muuten Eilen Suomessa (Heikki 23.12.2026).
// Näkyy vasta selaimessa pelatun kierroksen jälkeen, joten muisti (tn_saaniekka) on luettavissa heti.
import { useState } from "react";
import Linkkikortti from "@/components/tn20/visa2/Linkkikortti";

export type JatkoKierros = { tunnus: string; nimi: string; pvm: string; href: string };

export default function SaaJatko({ kierrokset, eilen }: { kierrokset: JatkoKierros[]; eilen: { nimi: string; pvm: string; href: string } }) {
  const [toinen] = useState(() => {
    try {
      const m = JSON.parse(localStorage.getItem("tn_saaniekka") ?? "{}") as Record<string, { p?: unknown }>;
      return kierrokset.find((k) => typeof m[k.tunnus]?.p !== "number") ?? null;
    } catch { return null; }
  });
  return toinen
    ? <Linkkikortti tunnus={toinen.pvm} nimi={toinen.nimi} href={toinen.href} kuva="/20/rivi/peli-saaniekka.webp" cta="Pelaa" entry="saaniekka-tulos:kierros" />
    : <Linkkikortti tunnus={eilen.pvm} nimi={eilen.nimi} href={eilen.href} kuva="/20/saaniekka/hero-800.webp" cta="Katso" entry="saaniekka-tulos:eilen" />;
}
