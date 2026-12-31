// TIETOPELIT-HUBIN PELIMUODOT (pelimuotojen vaihe 4, 31.12.2026). Uusi pelimuoto = yksi rivi tähän ja aiheet tiedostoon aiheet.ts.
// Luettelosivu tehdään, kun aiheita on noin kahdeksan: siihen asti kaikki aiheet ovat hubissa (Kaksi totta, yksi tarua).
import { HUB_HREF } from "@/lib/jarjesta/hub";
import { TUPLA_SIVU } from "@/lib/tuplaTaiKuitti";

export type MuotoAvain = "kumpi" | "yhdista" | "jarjesta" | "tupla" | "kaksi-totta";
export type Tietopelimuoto = {
  avain: MuotoAvain;
  nimi: string;
  /** Aiheiden järjestys hubissa (pelin omat tunnukset): ensimmäinen vapaa on kortissa, kolme seuraavaa aiherivillä. */
  aiheet: string[];
  luettelo?: { href: string; linkki: (n: number) => string };
};

export const TIETOPELIT_SIVU = "/peli/tietopelit";

export const TIETOPELIT: Tietopelimuoto[] = [
  { avain: "kumpi", nimi: "Kumpi?", aiheet: ["jaakiekko", "luonto", "elokuvat", "historia", "musiikki"], luettelo: { href: "/kumpi", linkki: (n) => `Kaikki Kumpi?-pelit (${n})` } },
  { avain: "yhdista", nimi: "Yhdistä", aiheet: ["kaupungit", "musiikki", "elokuvat", "jaakiekko", "luonto"], luettelo: { href: "/yhdista", linkki: (n) => `Kaikki Yhdistä-pelit (${n})` } },
  { avain: "jarjesta", nimi: "Järjestä", aiheet: ["presidentit", "elokuvat-ilmestymisvuosi", "keksinnot", "euroviisut-voittajat", "muusikot"], luettelo: { href: HUB_HREF, linkki: (n) => `Kaikki Järjestä-pelit (${n})` } },
  { avain: "tupla", nimi: "Tupla tai kuitti", aiheet: ["historia", "sm-liiga", "musiikki", "maantieto", "luonto"], luettelo: { href: TUPLA_SIVU, linkki: (n) => `Kaikki aiheet (${n})` } },
  { avain: "kaksi-totta", nimi: "Kaksi totta, yksi tarua", aiheet: ["luonto", "joulu", "euroviisut"] },
];
