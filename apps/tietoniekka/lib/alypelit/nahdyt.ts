// ÄLYPELIT — pelatut tehtävät tässä selaimessa (Heikki 18.12.2026). Vapaa peli suosii pelaamattomia: selain valitsee
// palvelimen antamista vapaista tunnisteista (lib/alypelit/paiva.ts vapaatTunnisteet) ensimmäisen, jota ei ole vielä
// pelattu. Kun kaikki on pelattu, uusinnat sallitaan (vain juuri pelattu jätetään pois). Ei kirjautumista eikä
// palvelinta; jos tallennus estyy, valinta on satunnainen kuten ennen. Kirjataan päivän, vapaat ja haasteen tehtävät.
import type { AlyPeli } from "./tyypit";

const AVAIN = "tn-alypelit-nahdyt";
const ENINTAAN = 500;
type Nahdyt = { v: 1; pelit: Partial<Record<AlyPeli, string[]>> };

function lue(): Nahdyt {
  try {
    const v = JSON.parse(localStorage.getItem(AVAIN) ?? "null");
    return v && v.v === 1 && typeof v.pelit === "object" ? (v as Nahdyt) : { v: 1, pelit: {} };
  } catch {
    return { v: 1, pelit: {} };
  }
}

export function nahdyt(peli: AlyPeli): Set<string> {
  return new Set(lue().pelit[peli] ?? []);
}

export function merkitseNahdyksi(peli: AlyPeli, tunniste: string): void {
  try {
    const n = lue();
    const l = (n.pelit[peli] ?? []).filter((x) => x !== tunniste);
    l.push(tunniste);
    n.pelit[peli] = l.slice(-ENINTAAN);
    localStorage.setItem(AVAIN, JSON.stringify(n));
  } catch {
    /* tallennus estetty: ei muistia */
  }
}

/** Seuraava vapaa tehtävä: pelaamaton, jos sellainen on; muuten mikä tahansa paitsi nykyinen. r = 0…1 (toistettava). */
export function valitseVapaa(vapaat: string[], nahty: Set<string>, nykyinen: string, r: number): string | null {
  if (!vapaat.length) return null;
  const uudet = vapaat.filter((x) => !nahty.has(x) && x !== nykyinen);
  const muut = vapaat.filter((x) => x !== nykyinen);
  const l = uudet.length ? uudet : muut.length ? muut : vapaat;
  return l[Math.floor(r * l.length) % l.length];
}
