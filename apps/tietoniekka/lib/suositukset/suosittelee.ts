// TIETONIEKKA SUOSITTELEE — toimituksen lista (Heikki 25.12.2026, suositusmoottorin brief §6). Ei väitä liittyvänsä visaan.
// Tämä on ainoa paikka, jossa listaa muutetaan: järjestys = järjestys sivulla, ja sivulle tulee enintään NOSTOJA ensimmäistä,
// jotka eivät ole jo Pelaa myös nämä- tai Ajankohtaista nyt -osiossa. Järjestys Heikki 27.12.2026: viimeinen on varalla.
import { kaudella } from "@/lib/kausi";

export type Kohde3 = "aikamatka" | "kerrostalokyttaaja" | "mika-maa" | "tupla" | "kumpi";
export type Suosittelurivi = {
  kohde: Kohde3;
  /** Linkki palvelimen HTML:ssä ennen korttia (hakukoneet, Heikki 27.12.2026): pelin nimi ja oma osoite. */
  nimi: string;
  href: string;
  /** Voimassaolo, mukaan lukien päätepäivät. Ilman sitä aina. */
  voimassa?: { alku: string; loppu: string };
  /** Tupla tai kuitti: aihe (lib/tuplaTaiKuitti.ts). */
  aihe?: string;
};

export const NOSTOJA = 4;

export const SUOSITTELEE: Suosittelurivi[] = [
  { kohde: "aikamatka", nimi: "Aikamatka", href: "/aikamatka" },
  { kohde: "kerrostalokyttaaja", nimi: "Kerrostalokyttääjä", href: "/peli/alypelit/kerrostalokyttaaja" },
  { kohde: "kumpi", nimi: "Kumpi?", href: "/kumpi" },
  { kohde: "mika-maa", nimi: "Mikä maa?", href: "/peli/mika-maa" },
  { kohde: "tupla", nimi: "Tupla tai kuitti", href: "/peli/tupla-tai-kuitti", aihe: "musiikki" },
];

export const voimassaolevat = (iso: string) => SUOSITTELEE.filter((s) => kaudella(s.voimassa, iso));
