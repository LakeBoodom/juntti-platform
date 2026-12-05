// KAKSI TOTTA, YKSI TARUA — teemat (Heikki 5.12.2026: Euroviisut ensin, sitten laajennus muihin aiheisiin ja oma hubi
// Kumpi?:n tapaan). Teema = oma data + kotikokoelma. Uusi teema: data-tiedosto + rivi tähän.
import { EUROVIISUT_JULKAISTU } from "@/lib/euroviisutJulkaisu";
import { euroviisutTila } from "@/lib/kokoelmat/luonnokset";
import type { KtData } from "./tyypit";
import euroviisut from "./data/euroviisut.json";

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
];

export const ktTeema = (slug: string) => KT_TEEMAT.find((t) => t.slug === slug) ?? null;
