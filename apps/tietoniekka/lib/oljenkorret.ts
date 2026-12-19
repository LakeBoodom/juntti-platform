// Oljenkorret (poistaa kaksi väärää vaihtoehtoa). Yksi sääntö kysymysmäärän mukaan.
//
// Tavallinen tietovisa ja henkilövisa (Heikki 19.12.2026, keskitulos vain 4–5/10):
// 10 kysymystä → 3 oljenkortta, 5 kysymystä → 2. Pisteytys ei muutu: oljenkorren
// käyttö ei vähennä pisteitä.
//
// Muut GameClientia käyttävät pelimuodot (Megavisat, kuvavisat, viikkovisa, äänivisa,
// Aikamatka ja Päivän visa ?paivan_visa=1) pitävät toistaiseksi vanhan säännön:
// 1 oljenkorsi per 10 kysymystä, vähintään 1. Niistä päätetään erikseen.

/** Tavallisen tietovisan oljenkorret: ≥ 10 kysymystä → 3, 5–9 → 2, alle 5 → 1. */
export function oljenkorsiMaara(kysymyksia: number): number {
  if (kysymyksia >= 10) return 3;
  if (kysymyksia >= 5) return 2;
  return 1;
}

/** Muiden pelimuotojen nykyinen sääntö (28.8.2026): 1 per 10 kysymystä, vähintään 1. */
export function oljenkorretMuutPelimuodot(kysymyksia: number): number {
  return Math.max(1, Math.floor(kysymyksia / 10));
}
