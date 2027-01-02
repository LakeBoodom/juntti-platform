// SEURAAVA PELI — päivien kierrokset, joiden tulos on pelin omassa selaintallenteessa (Kartanlukija, Kelikamera, Sääniekka): onko tämä
// kierros jo pelattu? Karttapassi kertoo vain tämän päivän pelit. Tunnus "<peli>:<kierros>"; null = ei tällainen kierros.
import { nahdyt } from "@/lib/alypelit/nahdyt";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import { lueEteneminen } from "@/lib/henkilohaaste/edistyminen";
import type { HaastePeli } from "@/lib/henkilohaaste/tyypit";
import type { Ehdokas } from "./tyypit";

const lue = (avain: string): unknown => { try { return JSON.parse(localStorage.getItem(avain) ?? "null"); } catch { return null; } };

export function kierrosPelattu({ avain }: Pick<Ehdokas, "avain">): boolean | null {
  const i = avain.indexOf(":"), kierros = avain.slice(i + 1);
  switch (avain.slice(0, i)) {
    case "kartanlukija": return ((lue("tn-kartanlukija") as { paivat?: Record<string, { i?: number }> } | null)?.paivat?.[kierros]?.i ?? 0) >= 3;
    case "kelikamera": return !!(lue(`tn-kk15-${kierros}`) as { loppu?: string } | null)?.loppu;
    case "haaste": { const [slug, visa, peli] = kierros.split(":"); return !!lueEteneminen(slug, visa)[peli as HaastePeli]; }
    case "pulma": { const j = kierros.indexOf(":"); return nahdyt(kierros.slice(0, j) as AlyPeli).has(kierros.slice(j + 1)); }
    case "saaniekka": return (lue("tn_saaniekka") as Record<string, { p?: number }> | null)?.[kierros]?.p !== undefined;
  }
  return null;
}
