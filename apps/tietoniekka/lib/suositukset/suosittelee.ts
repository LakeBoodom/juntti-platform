// TIETONIEKKA SUOSITTELEE — toimituksen lista (Heikki 25.12.2026, suositusmoottorin brief §6). Ei väitä liittyvänsä visaan.
// Tämä on ainoa paikka, jossa listaa muutetaan: järjestys = järjestys sivulla, ja sivulle tulee enintään NOSTOJA ensimmäistä,
// jotka eivät ole jo Samasta aiheesta- tai Ajankohtaista nyt -osiossa. Järjestys Heikki 27.12.2026: viimeinen on varalla.
import { kaudella } from "@/lib/kausi";

export type Kohde3 = "aikamatka" | "kerrostalokyttaaja" | "mika-maa" | "tupla" | "kumpi";
export type Suosittelurivi = {
  kohde: Kohde3;
  /** Kortin nimi promokirjastossa (/kirjasto). */
  kortti: string;
  /** Voimassaolo, mukaan lukien päätepäivät. Ilman sitä aina. */
  voimassa?: { alku: string; loppu: string };
  /** Tupla tai kuitti: aihe (lib/tuplaTaiKuitti.ts). */
  aihe?: string;
};

export const NOSTOJA = 4;

export const SUOSITTELEE: Suosittelurivi[] = [
  { kohde: "aikamatka", kortti: "Aikamatka, mainos 300 × 250" },
  { kohde: "kerrostalokyttaaja", kortti: "Kerrostalokyttääjä, Kokeile jotain muuta" },
  { kohde: "kumpi", kortti: "Kumpi?, Kokeile jotain muuta" },
  { kohde: "mika-maa", kortti: "Mikä maa?, Kokeile jotain muuta" },
  { kohde: "tupla", kortti: "Tupla tai kuitti, kapea", aihe: "musiikki" },
];

export const voimassaolevat = (iso: string) => SUOSITTELEE.filter((s) => kaudella(s.voimassa, iso));
