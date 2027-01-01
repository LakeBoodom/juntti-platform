"use client";
// HUBIBANNERIN NAPPI päivän älypelille: kun peli on tänään pelattu tässä selaimessa, nappi vie muihin älypeleihin. Palvelin piirtää pelaamattoman tilan.
import { useEffect, useState } from "react";
import { helsinginPaiva } from "@/lib/aika";
import { ALYPELIT_SIVU } from "@/lib/alypelit/pelit";
import { alypelinTila, seuraaAlypeleja } from "@/lib/alypelit/tila";
import type { AlyPeli } from "@/lib/alypelit/tyypit";

export default function Hubinappi({ peli, href, nappi, lyhyt }: { peli: AlyPeli; href: string; nappi: string; lyhyt?: boolean }) {
  const [tehty, setTehty] = useState(false);
  useEffect(() => seuraaAlypeleja(() => setTehty(alypelinTila(peli, helsinginPaiva().iso) === "tehty")), [peli]);
  const teksti = tehty ? "Pelaa muut älypelit" : nappi;
  return <a className="hbb-nappi" href={tehty ? ALYPELIT_SIVU : href} aria-label={lyhyt ? teksti : undefined}>{lyhyt ? (tehty ? "Muut" : "Pelaa") : teksti}</a>;
}
