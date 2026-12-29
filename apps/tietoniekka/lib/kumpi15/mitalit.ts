// KUMPI? · KOLME ELÄMÄÄ — erät ja mitalit (Claude Design, lukittu 29.12.2026). Puhdas moduuli: peli, aihesivu ja jakokuva.
export const ERAT = ["Helppo", "Tiukka", "Hiuksenhieno"] as const;
export const MITALIT = ["Pronssi", "Hopea", "Kulta"] as const;
export const MITALIVARIT = ["#D08A4E", "#E3E7EC", "#F6C445"] as const;
export const ELAMIA = 3;
export const ERASSA = 5;
export const PAREJA = 15;

/** Selvitetyt parit → mitali: 0 pronssi, 1 hopea, 2 kulta, −1 ei mitalia. */
export const mitaliTaso = (n: number): -1 | 0 | 1 | 2 => (n >= 15 ? 2 : n >= 10 ? 1 : n >= 5 ? 0 : -1);
/** "Hopea · 12/15" tai "3/15" (aihelaatta). */
export const tulosTeksti = (n: number) => { const t = mitaliTaso(n); return t === -1 ? `${n}/${PAREJA}` : `${MITALIT[t]} · ${n}/${PAREJA}`; };
