// SANAETSIVÄ — arvauksen arvio (paketin arvio.js). c = oikea paikka, p = väärä paikka, a = ei sanassa. Kaksoiskirjain lasketaan
// vain niin monta kertaa kuin se on sanassa. Testi: scripts/sanaetsiva-tarkistus.ts.
export type Merkki = "c" | "p" | "a";
export const MERKIN_NIMI: Record<Merkki, string> = { c: "oikea paikka", p: "väärä paikka", a: "ei sanassa" };

export function arvio(arvaus: string, sana: string): Merkki[] {
  const tulos: Merkki[] = Array(sana.length).fill("a");
  const jaljella: Record<string, number> = {};
  for (let i = 0; i < sana.length; i++) {
    if (arvaus[i] === sana[i]) tulos[i] = "c";
    else jaljella[sana[i]] = (jaljella[sana[i]] ?? 0) + 1;
  }
  for (let i = 0; i < sana.length; i++) {
    if (tulos[i] === "a" && jaljella[arvaus[i]]) { tulos[i] = "p"; jaljella[arvaus[i]]--; }
  }
  return tulos;
}

/** Näppäimen tila: paras kirjaimen tähän asti saamista arvioista. */
export function kirjaimet(arvaukset: string[], sana: string): Record<string, Merkki> {
  const t: Record<string, Merkki> = {};
  const arvo = { a: 0, p: 1, c: 2 };
  for (const g of arvaukset) arvio(g, sana).forEach((m, i) => { if (!t[g[i]] || arvo[m] > arvo[t[g[i]]]) t[g[i]] = m; });
  return t;
}
