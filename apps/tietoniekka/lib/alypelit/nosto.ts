// SANASOKKELO — tehtävän otsikko: lähtösana ja maali.
const iso = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const sokkeloOtsikko = (sanat: string[], maali: number) => `${iso(sanat[0])} → ${sanat[maali]}`;
