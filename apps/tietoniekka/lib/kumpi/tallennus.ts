// KUMPI? · KOLME ELÄMÄÄ — ennätykset ja mitalit aiheittain sekä Päivän Kumpi?:n tulos selaimen localStoragessa (ei
// kirjautumista, ei PII:tä). Vanhojen kymmenen kysymyksen kierrosten tuloksia ei siirretä (Heikki 29.12.2026).
// Kaikki best-effort: estetty storage (yksityinen selaus) ei estä pelaamista, tulos vain ei säily.

const PAIVAN_AVAIN = "kumpi_paivan_15";
/** Yhdistä käyttää samaa rakennetta omalla avaimellaan. */
const ENNATYS_AVAIN = { kumpi: "kumpi_ennatykset", yhdista: "yhdista_ennatykset" } as const;
type Peli = keyof typeof ENNATYS_AVAIN;

/** Tulos = selvitettyjen parien määrä 0–15. */
export type PaivanTulos = { pvm: string; n: number };

const PAREJA = 15;
const kelpaa = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= PAREJA;

/** Tämän päivän (Helsinki, "2026-11-22") tulos, jos Päivän Kumpi? on jo pelattu. */
export function luePaivanTulos(pvm: string): PaivanTulos | null {
  try {
    const t = JSON.parse(localStorage.getItem(PAIVAN_AVAIN) ?? "null") as PaivanTulos | null;
    return t && t.pvm === pvm && kelpaa(t.n) ? t : null;
  } catch {
    return null;
  }
}

export function tallennaPaivanTulos(t: PaivanTulos) {
  try { localStorage.setItem(PAIVAN_AVAIN, JSON.stringify(t)); } catch { /* ohitetaan */ }
}

/** Ennätykset aiheittain: { jaakiekko: 12 }. */
export function lueEnnatykset(peli: Peli = "kumpi"): Record<string, number> {
  try {
    const t = JSON.parse(localStorage.getItem(ENNATYS_AVAIN[peli]) ?? "{}") as Record<string, unknown>;
    return Object.fromEntries(Object.entries(t ?? {}).filter((e): e is [string, number] => kelpaa(e[1])));
  } catch {
    return {};
  }
}

/** Tallentaa tuloksen, jos se on aiheen paras. Palauttaa edellisen ennätyksen (null = aihetta ei ole pelattu). */
export function kirjaaEnnatys(aihe: string, n: number, peli: Peli = "kumpi"): number | null {
  const kaikki = lueEnnatykset(peli);
  const edellinen = kaikki[aihe] ?? null;
  if (edellinen === null || n > edellinen) {
    try { localStorage.setItem(ENNATYS_AVAIN[peli], JSON.stringify({ ...kaikki, [aihe]: n })); } catch { /* ohitetaan */ }
  }
  return edellinen;
}

/** Päivämäärä lyhyesti: "2026-11-22" → "22.11." */
export const lyhytPvm = (iso: string) => {
  const [, kk, pv] = iso.split("-").map(Number);
  return `${pv}.${kk}.`;
};
