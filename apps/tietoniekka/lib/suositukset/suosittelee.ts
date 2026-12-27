// TIETONIEKKA SUOSITTELEE — toimituksen lista (Heikki 25.12.2026, suositusmoottorin brief §6). Ei väitä liittyvänsä visaan.
// Tämä on ainoa paikka, jossa listaa muutetaan: järjestys = järjestys sivulla, ja sivulle tulee enintään NOSTOJA ensimmäistä,
// jotka eivät ole jo Samasta aiheesta- tai Ajankohtaista nyt -osiossa. Järjestys Heikki 27.12.2026: viimeinen on varalla.
import { kaudella } from "@/lib/kausi";

export type Kohde3 = "aikamatka" | "kerrostalokyttaaja" | "mika-maa" | "tupla" | "kumpi";
export type Suosittelurivi = {
  kohde: Kohde3;
  /** Voimassaolo, mukaan lukien päätepäivät. Ilman sitä aina. */
  voimassa?: { alku: string; loppu: string };
  /** Tupla tai kuitti: aihe (lib/tuplaTaiKuitti.ts). */
  aihe?: string;
};

export const NOSTOJA = 4;

export const SUOSITTELEE: Suosittelurivi[] = [
  { kohde: "aikamatka" },
  { kohde: "kerrostalokyttaaja" },
  { kohde: "kumpi" },
  { kohde: "mika-maa" },
  { kohde: "tupla", aihe: "musiikki" },
];

export const voimassaolevat = (iso: string) => SUOSITTELEE.filter((s) => kaudella(s.voimassa, iso));
