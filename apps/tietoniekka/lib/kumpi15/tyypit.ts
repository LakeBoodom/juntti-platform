// KUMPI? · KOLME ELÄMÄÄ — uuden pelin omat tyypit. Data ja kysymyksen perusosa ovat samat kuin vanhassa pelissä (lib/kumpi/tyypit.ts).
import type { KumpiKysymys as Peruskysymys } from "@/lib/kumpi/tyypit";
export type { KDef, KEnt, KVisa, KumpiData, Vaihtoehto, Vaikeus } from "@/lib/kumpi/tyypit";

/** Paljastuksen näyttötiedot (lib/kumpi/mittarit.ts): sarja kysymyksen yllä, palkki tai akseli, kortin arvot ja ero. */
export type Mittari = {
  sarja: string | null;
  ikoni: string | null;
  laji: "palkki" | "akseli" | null;
  arvot: [string, string];
  v: [number, number] | null;
  /** Akselin laskennan esitystapa, kun luku ei ole vuosi: kalenteripäivä, etumerkillinen luku tai leveysaste. */
  muoto?: "paiva" | "luku" | "leveys";
  rajat: { alku: number; loppu: number; alkuTeksti: string; loppuTeksti: string } | null;
  ero: string | null;
};

export type KumpiKysymys = Peruskysymys & { mittari: Mittari };

/** Vastauskortin kuva-alue (lib/kumpi/laatat.ts). */
export type Laatta =
  | { laji: "kuva"; src: string; pos?: string; /** Lippu tai vaakuna kokonaisena. */ tunnus?: true }
  | { laji: "paita"; varit: [string, string] }
  | { laji: "ikoni" }
  | { laji: "henkilo" }
  | { laji: "levy"; vari: string };

/** Pari pelinäkymässä: kysymys ja korttien kuvat. */
export type PeliPari = KumpiKysymys & { laatat: [Laatta, Laatta] | null };
