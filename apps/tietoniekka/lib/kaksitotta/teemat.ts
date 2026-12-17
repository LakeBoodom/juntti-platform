// KAKSI TOTTA, YKSI TARUA — teemat (Heikki 5.12.2026: Euroviisut ensin, sitten laajennus muihin aiheisiin ja oma hubi
// Kumpi?:n tapaan). Teema = oma data + kotikokoelma. Uusi teema: data-tiedosto + rivi tähän.
import { EUROVIISUT_JULKAISTU } from "@/lib/euroviisutJulkaisu";
import { euroviisutTila } from "@/lib/kokoelmat/luonnokset";
import { JOULUKAUSI, JOULUPELIT_JULKAISTU } from "@/lib/jouluJulkaisu";
import type { Kausi } from "@/lib/kausi";
import type { KtData } from "./tyypit";
import euroviisut from "./data/euroviisut.json";
import joulu from "./data/joulu.json";
import luonto from "./data/luonto.json";

export const KT_NIMI = "Kaksi totta, yksi tarua";

export type KtTeema = {
  slug: string;
  nimi: string;
  data: KtData;
  /** Pelipalkin paluu ja "Pelaa seuraavaksi" -valinnan kotikokoelma. */
  koti: { href: string; nimi: string; kokoelma: string };
  /** Pelimuodon slug (lib/pelimuodot.ts). */
  pelimuoto: string;
  /** false = ei hakukoneisiin. */
  julkaistu: boolean;
  /** Kausiteema: sivu on kauden ulkopuolella noindex, mutta suora linkki toimii (lib/kausi.ts). */
  kausi?: Kausi;
  /** Onko sivu auki (julkaisematon teema vain esikatselussa, tuotannossa 404). */
  auki: () => Promise<boolean>;
};

export const KT_TEEMAT: KtTeema[] = [
  {
    slug: "euroviisut",
    nimi: "Euroviisut",
    data: euroviisut as KtData,
    koti: { href: "/kokoelma/euroviisut", nimi: "Euroviisut", kokoelma: "euroviisut" },
    pelimuoto: "kaksi-totta-euroviisut",
    julkaistu: EUROVIISUT_JULKAISTU,
    // Sama portti kuin kokoelmalla ja Mikä maa? Euroviisuilla: aukeaa vasta, kun kokoelma julkaistaan.
    auki: async () => (await euroviisutTila()).auki,
  },
  /* Joulu (Cowork + Heikki 13.12.2026): joulun ja uudenvuoden ruoat, tavat, laulut ja elokuvat. Väitteet eivät paljasta
     jouluvisojen vastauksia (tarkistettu 13.12.2026). */
  {
    slug: "joulu",
    nimi: "Joulu",
    data: joulu as KtData,
    koti: { href: "/kokoelma/juhlat", nimi: "Juhlat", kokoelma: "juhlat" },
    pelimuoto: "kaksi-totta-joulu",
    julkaistu: JOULUPELIT_JULKAISTU,
    kausi: JOULUKAUSI,
    auki: async () => JOULUPELIT_JULKAISTU || process.env.VERCEL_ENV !== "production",
  },
  /* Luonto (Cowork + Heikki 14.12.2026): 25 aihetta, eläimet, marjat, järvet ja ilmiöt. Jokainen lähde tarkistettu 14.12.2026,
     eivätkä väitteet paljasta visojen vastauksia. */
  {
    slug: "luonto",
    nimi: "Luonto",
    data: luonto as KtData,
    koti: { href: "/kokoelma/luonto", nimi: "Luonto", kokoelma: "luonto" },
    pelimuoto: "kaksi-totta-luonto",
    julkaistu: true,
    auki: async () => true,
  },
];

export const ktTeema = (slug: string) => KT_TEEMAT.find((t) => t.slug === slug) ?? null;
