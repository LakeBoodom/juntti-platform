// KUKA ISTUU MISSÄ? — vihjeen teksti. Oma moduuli, koska sekä peli (selain) että pelikortti (palvelin) käyttävät sitä.
import type { LeffaVihje } from "./tyypit";

/** Genetiivi: nimi + n (sisältö käyttää vain nimiä, joiden genetiivi muodostuu näin). */
const gen = (n: string) => `${n}n`;

export function vihjeTeksti([tyyppi, a, b]: LeffaVihje, nimet: string[]): string {
  const x = nimet[a], y = nimet[b];
  switch (tyyppi) {
    case 0: return `${x} istuu keskellä.`;
    case 1: return `${x} istuu jommassakummassa päässä.`;
    case 2: return `${x} istuu heti ${gen(y)} vasemmalla puolella.`;
    case 3: return `${x} istuu jossain ${gen(y)} vasemmalla puolella.`;
    case 4: return `${gen(x)} ja ${gen(y)} välissä istuu yksi ystävä.`;
    case 5: return `${x} ja ${y} istuvat vierekkäin.`;
    case 6: return `${x} ja ${y} eivät istu vierekkäin.`;
  }
}
