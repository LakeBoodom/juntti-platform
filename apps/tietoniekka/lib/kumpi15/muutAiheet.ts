// KUMPI? JA YHDISTÄ — loppunäkymän muut aiheet: ensin saman perheen aiheet, sitten muut perheet vuorotellen.
import { AIHEET, type Aihe } from "./aiheet";

const PERHEET = [
  ["jaakiekko", "jalkapallo", "urheilu"],
  ["elokuvat", "tv", "musiikki", "euroviisut", "tunnetut-henkilot", "nostalgia"],
  ["historia", "vaalit", "tiede", "kulttuuri"],
  ["kaupungit", "matkakohteet", "luonto", "juhlat"],
];
const YLEISET = ["jaakiekko", "elokuvat", "musiikki", "historia", "kaupungit", "luonto"];
export const MUITA_AIHEITA = 6;

/** `aiheet` = pelissä pelattavissa olevat aiheet. */
export function muutAiheet(aihe: Aihe, aiheet: Aihe[] = AIHEET): Aihe[] {
  const perhe = PERHEET.find((p) => p.includes(aihe.kokoelma ?? ""));
  const muut = PERHEET.filter((p) => p !== perhe);
  const slugit = perhe ? [...perhe, ...Array.from({ length: 6 }, (_, i) => muut.flatMap((p) => p[i] ?? [])).flat()] : [...YLEISET, ...PERHEET.flat()];
  return [...new Set(slugit)].filter((s) => s !== aihe.slug).flatMap((s) => aiheet.find((a) => a.slug === s) ?? []);
}
