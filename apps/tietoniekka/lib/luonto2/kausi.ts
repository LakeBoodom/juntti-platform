// LUONTO 2.0 — VUODENKIERTO (CD-paketti 1.3 §1, Heikki 21.12.2026). Puhdas moduuli: sama logiikka palvelimella ja
// selaimessa. Kuukausijako ja ehdokkaat ovat toimituksen lähtöehdotus (cd-paketit/luonto-2.0-1.3/Vuodenkierto.json).
// Ehdokas viitataan visan slugilla ja kysymyksen järjestysnumerolla (1 = ensimmäinen sort_orderin mukaan); palvelin
// ratkaisee pysyvän kysymystunnisteen (questions.id) ja ohittaa ehdokkaan, jos visa ei ole julkaistu tai kysymyksen
// teksti ei enää ala samoin (lib/luonto2/data.ts → ratkaiseEhdokas).

export type KausiAvain = "sydantalvi" | "kevat" | "kesa" | "syksy" | "talveen";

export type Ehdokas = { slug: string; nro: number; /** Kysymyksen alku, jolla vanhentunut ehdokas tunnistetaan. */ alku: string };

export type Kausi = {
  avain: KausiAvain;
  /** Kausitunnus kortissa (versaalina). */
  tunnus: string;
  /** Vuodenaika rivin merkkinä (kokoelmarunko 3, Nyt luonnossa). */
  vuodenaika: string;
  /** Kauden osion otsikko alempana sivulla. */
  osio: string;
  kuukaudet: number[];
  /** Järjestyksessä: ensimmäinen kelvollinen on pääkysymys, seuraavat kolme kauden osion nostoja. */
  ehdokkaat: Ehdokas[];
};

export const KAUDET: Kausi[] = [
  {
    avain: "sydantalvi", tunnus: "Sydäntalvi", vuodenaika: "Talvi", osio: "Talven jäljillä", kuukaudet: [1, 2],
    ehdokkaat: [
      { slug: "tiedatko-metsosta-kaiken", nro: 5, alku: "Kovilla pakkasilla metso yöpyy lumen suojassa" },
      { slug: "saimaan-norppa", nro: 7, alku: "Miten saimaannorppa pitää talvella hengitysreiät auki" },
      { slug: "suomen-suurpedot-visa-tunnetko-huippupedot", nro: 5, alku: "Mikä vaikeuttaa susilauman koon arviointia lumijäljistä" },
      { slug: "naali-tunturien-salaperainen-kettu", nro: 3, alku: "Mikä naalin tassuissa auttaa sitä selviytymään" },
      { slug: "tunturin-salainen-elama-lappi-visa", nro: 10, alku: "Myyrät liikkuvat talvella paksun lumen alla" },
      { slug: "suomen-pollot-yon-aanettomat-mestarit", nro: 9, alku: "Mihin varpuspöllö varastoi saaliitaan" },
    ],
  },
  {
    avain: "kevat", tunnus: "Kevät herää", vuodenaika: "Kevät", osio: "Kevään merkit", kuukaudet: [3, 4, 5],
    ehdokkaat: [
      { slug: "suomen-hyonteiset-pienen-vaen-suuret-temput", nro: 2, alku: "Keväällä kekomuurahaiset kerääntyvät" },
      { slug: "suomen-kasvit-myrkkyja-taikaa-ja-pelastavia-jauhoja", nro: 3, alku: "Leskenlehti kukkii keväällä" },
      { slug: "suomen-marjat-visa", nro: 4, alku: "Minkä marjan poimintaa voi syksyn lisäksi" },
    ],
  },
  {
    avain: "kesa", tunnus: "Kesäyö", vuodenaika: "Kesä", osio: "Kesäyön elämää", kuukaudet: [6, 7, 8],
    ehdokkaat: [
      { slug: "kuikka-visa", nro: 1, alku: "Kuikan huuto on suomalaisen kesäyön" },
      { slug: "suomen-hyonteiset-pienen-vaen-suuret-temput", nro: 3, alku: "Miksi kiiltomadon naaras loistaa" },
      { slug: "suomen-kasvit-myrkkyja-taikaa-ja-pelastavia-jauhoja", nro: 4, alku: "Minkä kasvin uskottiin kukkivan vain juhannusyönä" },
    ],
  },
  {
    avain: "syksy", tunnus: "Sienet ja marjat", vuodenaika: "Syksy", osio: "Syksyn sato", kuukaudet: [9, 10],
    ehdokkaat: [
      { slug: "suomen-sienet-visa", nro: 3, alku: "Maasta poimittu sieni on vain osa eliötä" },
      { slug: "suomen-marjat-visa", nro: 1, alku: "Mikä erottaa luonnonmustikan" },
      { slug: "suomen-sienet-visa", nro: 4, alku: "Mikä vanha käyttötapa on antanut punakärpässienelle" },
    ],
  },
  {
    avain: "talveen", tunnus: "Talveen valmistautujat", vuodenaika: "Talvi", osio: "Talveen valmistautujat", kuukaudet: [11, 12],
    ehdokkaat: [
      { slug: "suomen-pollot-yon-aanettomat-mestarit", nro: 9, alku: "Mihin varpuspöllö varastoi saaliitaan" },
      { slug: "suomen-suurpedot-visa-tunnetko-huippupedot", nro: 4, alku: "Mihin karhu tyypillisesti tekee talvipesänsä" },
      { slug: "tiedatko-metsosta-kaiken", nro: 8, alku: "Mitä metson varpaiden sivuille kasvaa talveksi" },
    ],
  },
];

/** Käsin asetettu kausi (toimitus): ohittaa päivämäärän koko sivustolla. null = kalenterin mukaan. */
export const KASIN_ASETETTU_KAUSI: KausiAvain | null = null;

/** Joulun jälkeen suoraan sydäntalveen (ALOITA §1): 27.–31.12. kuuluu jo tammikuun kauteen. */
const SYDANTALVEN_OHITUS = { kk: 12, alku: 27, loppu: 31 };

export const kausiAvaimella = (a: string | null | undefined): Kausi | null => KAUDET.find((k) => k.avain === a) ?? null;

/** Kausi Suomen kalenteripäivälle ("2026-12-27"). `kasin` = esikatselun ?kausi= tai toimituksen asetus. */
export function kausiPaivalle(iso: string, kasin?: string | null): Kausi {
  const asetettu = kausiAvaimella(kasin) ?? kausiAvaimella(KASIN_ASETETTU_KAUSI);
  if (asetettu) return asetettu;
  const [, kk, pv] = iso.split("-").map(Number);
  if (kk === SYDANTALVEN_OHITUS.kk && pv >= SYDANTALVEN_OHITUS.alku && pv <= SYDANTALVEN_OHITUS.loppu) return KAUDET[0];
  return KAUDET.find((k) => k.kuukaudet.includes(kk)) ?? KAUDET[0];
}

/** Päivän numero (vaihtelee kauden muita nostoja ja kuvapelien ensimmäistä kuvaa). */
export const paivaNumero = (iso: string) => Math.round(Date.parse(`${iso}T12:00:00Z`) / 864e5);
