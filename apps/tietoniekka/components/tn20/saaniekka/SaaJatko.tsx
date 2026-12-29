"use client";
// SÄÄNIEKAN TULOSSIVU — päivän toinen kierros, jos se on pelaamatta (Heikki 23.12.2026, ilman Eilen Suomessa -korttia 29.12.2026).
// Näkyy vasta selaimessa pelatun kierroksen jälkeen, joten muisti (tn_saaniekka) on luettavissa heti.
import { useState } from "react";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import Linkkikortti from "@/components/tn20/visa2/Linkkikortti";
import type { Pelipromo as PelipromoData } from "@/lib/promo/tyypit";

export type JatkoKierros = { tunnus: string; nimi: string; pvm: string; href: string; promo: PelipromoData | null };

export default function SaaJatko({ kierrokset, levea }: { kierrokset: JatkoKierros[]; /** Leveä promo tietokoneelle; ilman sitä puhelimen kortti. */ levea?: boolean }) {
  const [toinen] = useState(() => {
    try {
      const m = JSON.parse(localStorage.getItem("tn_saaniekka") ?? "{}") as Record<string, { p?: unknown }>;
      return kierrokset.find((k) => typeof m[k.tunnus]?.p !== "number") ?? null;
    } catch { return null; }
  });
  if (!toinen) return null;
  if (levea) return toinen.promo && <div className="vs2-levea"><Pelipromo promo={toinen.promo} entry="saaniekka-tulos:kierros" /></div>;
  return <Linkkikortti tunnus={toinen.pvm} nimi={toinen.nimi} href={toinen.href} kuva="/20/rivi/peli-saaniekka.webp" cta="Pelaa" entry="saaniekka-tulos:kierros" />;
}
