/* Laura ja Mikko suosittelevat (6.12.2026): juontajien kausinostot. Pari vaihtuu päivittäin (päiväsiemen).
   Voimassa olevat nostot ensin; jos juontajalla ei ole yhtään voimassa olevaa julkaistua nostoa, poimitaan
   juontajan kokoelmien pelatuimmista visoista (suosio 90 pv). Ulkomaista jalkapalloa ei nosteta (pelataan vähän). */

export type JuontajaAvain = "laura" | "mikko";

export type JuontajaNosto = {
  juontaja: JuontajaAvain;
  /** Visan slug. */
  visa: string;
  /** ISO-päivä, josta alkaen nosto on voimassa (mukaan lukien). */
  alkaa?: string;
  /** ISO-päivä, johon asti nosto on voimassa (mukaan lukien). */
  paattyy?: string;
};

/** Varapooli: juontajan kokoelmat, joista pelatuimmat nostetaan, kun kausinostoja ei ole. */
export const JUONTAJAN_KOKOELMAT: Record<JuontajaAvain, readonly string[]> = {
  laura: ["musiikki", "tv", "elokuvat", "kulttuuri"],
  mikko: ["historia", "luonto", "jaakiekko"],
};

const JOULU_TAMMI = { alkaa: "2026-12-01", paattyy: "2027-01-31" } as const;

export const JUONTAJA_NOSTOT: JuontajaNosto[] = [
  // Mikko: talvisota (30.11.) ja itsenäisyyspäivän aika, talven luonto, nuorten MM-kisat (26.12.–5.1.).
  { juontaja: "mikko", visa: "talvisota-visa", ...JOULU_TAMMI },
  { juontaja: "mikko", visa: "jatkosota-visa", ...JOULU_TAMMI },
  { juontaja: "mikko", visa: "suomen-presidentit-visa", ...JOULU_TAMMI },
  { juontaja: "mikko", visa: "suomen-suurpedot-visa-tunnetko-huippupedot", ...JOULU_TAMMI },
  { juontaja: "mikko", visa: "tunturin-salainen-elama-lappi-visa", ...JOULU_TAMMI },
  { juontaja: "mikko", visa: "nuoret-leijonat-mm-2019-kulta", alkaa: "2026-12-20", paattyy: "2027-01-10" },
  { juontaja: "mikko", visa: "kookoo-kiekko-kimpassa-tietovisa", ...JOULU_TAMMI },
  // Laura: kotimainen musiikki, tv-klassikot ja Uuno (joulun tv-elokuvat).
  { juontaja: "laura", visa: "eppu-normaali-tietovisa", ...JOULU_TAMMI },
  { juontaja: "laura", visa: "kari-tapio-visa-iskelmalegenda", ...JOULU_TAMMI },
  { juontaja: "laura", visa: "pmmp-visa-rusketusraidat", ...JOULU_TAMMI },
  { juontaja: "laura", visa: "uusi-paiva-virtauksen-vaen-visa", ...JOULU_TAMMI },
  { juontaja: "laura", visa: "kummeli-visa", ...JOULU_TAMMI },
  { juontaja: "laura", visa: "tankki-tayteen-huoltamoklassikko-visa", ...JOULU_TAMMI },
  { juontaja: "laura", visa: "uuno-turhapuro-elokuvat", ...JOULU_TAMMI },
];

export const nostoVoimassa = (n: JuontajaNosto, iso: string) =>
  (!n.alkaa || n.alkaa <= iso) && (!n.paattyy || iso <= n.paattyy);
