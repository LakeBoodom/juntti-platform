// YHDISTÄ — sisällön ja pelin tyypit (Heikki 29.12.2026). Puhdas moduuli: palvelin, selain ja laatuportti.
import type { AihekuvioAvain } from "@/lib/aihekuviot";

export type Taso = "helppo" | "tiukka" | "hiuksenhieno";
export const TASOT: Taso[] = ["helppo", "tiukka", "hiuksenhieno"];

export type Kuva = { src: string; pos?: string; tunnus?: true };

/** Julkaistu pari taulusta `yhdista_parit`. */
export type YhdistaPari = { id: string; kohde: string; fakta: string; kuva: Kuva | null; faktaKuva: Kuva | null };
/** Julkaistu erätyyppi parivarastoineen. */
export type Eratyyppi = { id: string; avain: string; kokoelma: string; nimi: string; kysymys: string; taso: Taso; kuvana: boolean; parit: YhdistaPari[] };

/** Pelattava erä: viisi kohdetta ja 5–7 faktaa. Kohteen ja faktan tunniste on parin id, joten oikea pari = sama id. */
export type PelinEra = {
  nimi: string;
  kysymys: string;
  /** Erän kokoelman aihekuvake (Yleisvisassa vaihtuu erittäin). */
  kuvio: AihekuvioAvain;
  /** Faktat ovat kuvia (kuvaruudukko). */
  kuvana: boolean;
  kohteet: { id: string; nimi: string; kuva: Kuva | null }[];
  faktat: { id: string; teksti: string; kuva: Kuva | null }[];
};
