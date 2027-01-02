// "PELAA SEURAAVAKSI" -PILOTTI: yhteiset tyypit (palvelin + selain).

export type Ehdokas = {
  tyyppi: "visa" | "peli";
  /** Visalla quizzes.id (pelattu-tieto tn_played_quizzes), pelillä pelimuodon slug. */
  id: string;
  nimi: string;
  href: string;
  kuva: string | null;
  kuvaPos?: string;
  /** Tupla tai kuitin palkintoikoni ym. läpinäkyvä kuvitus kokonaisena. */
  sovitus?: "contain" | "logo";
  /** Lajimerkki: "Tietovisa", "Tupla tai kuitti", "Järjestä", "Karttapeli", "Kuvavisa"; paikassa 3 "Tänään · 11.11." tai "Suosittu". */
  merkki: string;
  /** Pieni live-piste merkin edessä (paikka 3, päivän data; ei muistovisassa). */
  live?: boolean;
  /** Yksi rivi nimen alla: pelikortissa mitä pelissä tehdään, paikan 3 portaissa a–c syy päivän datasta
   *  ("Stadin derbyn paluupari pelataan tänään", "Täyttää tänään 66 vuotta"). Tietovisakortissa ei riviä. */
  rivi?: string | null;
  /** Pelattu-tieto selaimessa: oletus = visa tn_played_quizzes-listassa (koskaan pelattu). Päivän pelit: pelattu tänään
   *  (Mikä maa: tn-mm-<pvm>; Päivän visa: tn_paivan_visa_<pvm>, tn_pelattu_pvm tai koskaan pelattu). */
  pelattu?: { tapa: "mika-maa" | "paivan-visa" };
  /** Kuvaton visa: kuva-alueelle kokoelman tai lajin nimi aksenttivärillä (CD k2, A1-kuvaton tila). */
  kuvaton: string;
  /** Porras, josta ehdokas tuli (mittaus ja Heikin raportti), esim. "p1.aihe:NHL". */
  porras: string;
  /** Peli ilman quizzes-riviä: avain selaimen listassa tn_pelatut_pelit (lib/pelatutPelit.ts), esim. "kuvavisa:linnut". */
  pelattuAvain?: string;
  /** Visan kysymysmäärä (pääkortin "10 kysymystä"; yksitehtäväiset pelit erotetaan mittauksessa). */
  pituus?: number;
  /** Pääsuositus (Suositukset 1.2): visan ensimmäinen kysymys ja vaihtoehdot pelin järjestyksessä. Ei oikeaa vastausta. */
  kysymys?: PaaKysymys;
  /** Pääkortin tunnisterivi: quizzes.haaste, enintään 40 merkkiä (Heikki 27.12.2026). */
  haaste?: string | null;
  /** Visan oma polku (/visa/<slug>), kun kortin linkki vie muualle (henkilövisa → henkilösivu). Pääkortin kysymys
   *  aloittaa visan tästä osoitteesta. */
  visaPolku?: string;
  /** Pelin tuloksen Kokeile visaa (Heikki 2.1.2027): kokoelman väri ja visan lyhyt teaser. */
  vari?: { pohja: string; teksti: string };
  teaser?: string | null;
  /** Toimituksen valinta: 1–2 käsin kirjoitettua virkettä. */
  teksti?: string;
};

export type PaaKysymys = { id: string; teksti: string; vaihtoehdot: string[] };

/** Kolme paikkaa (Heikki 11.11. kierros 3): 1 Lähin sama, 2 Sama aihe toisena pelimuotona, 3 Tänään. Jokaisessa 3–5 ehdokasta järjestyksessä;
 *  selain valitsee kustakin ensimmäisen pelaamattoman. Listat ovat erilliset, joten sama ehdokas ei näy kahdessa paikassa. */
/** Laajennukset: urheilu (pilotti 9.11.: urheiluvisat ja urheilijat), henkilot (11.11.: muut henkilövisat). */
export type Pilotti = "urheilu" | "henkilot";
/** Suositukset 1.2 (Heikki 15.12.2026): kolme uutta pilottia uudella tulosnäkymällä. */
export type Pilotti12 = "juhlat" | "luonto" | "kaupungit";
/** Laajennus kaikkiin kokoelmiin (Heikki 16.12.2026): muut kokoelmat yleisillä säännöillä, pilotit omillaan. */
export type Ryhma12 = Pilotti12 | "yleinen";

export type Seuraavat = {
  pilotti: Pilotti;
  p1: Ehdokas[];
  p2: Ehdokas[];
  p3: Ehdokas[];
  /** Tulosnäkymän lajilinkki ("Jääkiekko →") kokoelmalinkin tilalle. */
  lajiLinkki: { href: string; teksti: string };
  /** Lähde mittaukseen (visan slug). */
  lahde: string;
};

/** Suositukset 1.2: neljä paikkaa valintajärjestyksessä (sääntökirja §1). Mittauksen paikkanumerot 7–10 (vanhat 1–3
 *  säilyvät urheilu- ja henkilöpilotin merkityksessä). 11 ja 12 ovat tuloksen kokoelmabanneri ja Kokeile heti, 13 pelin tuloksen
 *  Kokeile visaa (Heikki 1.1.2027). Ne eivät ole suositusmoottorin paikkoja. */
export const PAIKKA = { paa: 7, lisaa: 8, toimitus: 9, suosittu: 10, kokoelma: 11, kokeile: 12, kokeileVisaa: 13, seuraavaPeli: 14 } as const;
export const NAKYMAN_VERSIO = "tulos-1.2";
/** Pelin tuloksen nostot: samat taulut, oma versio, jotta visat ja pelit eivät sekoitu. */
export const PELIN_VERSIO = "peli-1.0";

export type Suositukset = {
  pilotti: Ryhma12;
  /** Lähdevisan kotikokoelma (visanKoti.key), mittaus kokoelmittain. */
  kokoelma: string;
  versio: typeof NAKYMAN_VERSIO | typeof PELIN_VERSIO;
  paa: Ehdokas[];
  lisaa: Ehdokas[];
  toimitus: Ehdokas[];
  suosittu: Ehdokas[];
  /** Kun pääpaikalle ei löydy mielekästä jatkoa: aiheen tai kaupungin valinta (sääntökirja §2.4). */
  valinta: { href: string; teksti: string } | null;
  /** Suosittu nyt -laskennan jakso sisäiseen raporttiin ("2026-12-08–2026-12-14"); null = ei aineistoa. */
  suosioJakso: string | null;
  lahde: string;
};
