// JÄRJESTÄ — kortti kerrallaan rakennettava rivi (Heikki 31.12.2026: mekaniikka entisestä Rakenna rivistä). Pelin tiedot pakasta:
// kysymys uudesta kortista ja rivin päiden napit. Tavallinen moduuli, kelpaa selaimeen.
import type { RiviKohde } from "../alypelit/tyypit";
import { HUB_HREF, haeIkaPakka } from "./hub";
import { haePakka, PAKAT, pakkaHref } from "./pakat";

export type RiviPeli = {
  nimi: string;
  href: string;
  /** {n} = uuden kortin nimi. */
  kysymys: string;
  /** Rivin päiden napit, {a} = reunimmaisen kortin arvo. */
  ennen: string;
  jalkeen: string;
  /** Ruudunlukijalle: mihin järjestykseen rivi rakentuu. */
  lause: string;
  kirjaus: { pelimuoto: "jarjesta" | "ikajarjestys" | "jarjesta_oma"; avain: string };
};

const VUOSI = { ennen: "Ennen vuotta {a}", jalkeen: "Vuoden {a} jälkeen" };
/** Napit vuosille ja määrille, nouseva tai laskeva rivi. */
export const napit = (vuosi: boolean, nouseva: boolean) =>
  vuosi ? (nouseva ? VUOSI : { ennen: VUOSI.jalkeen, jalkeen: VUOSI.ennen })
    : nouseva ? { ennen: "Vähemmän kuin {a}", jalkeen: "Enemmän kuin {a}" } : { ennen: "Enemmän kuin {a}", jalkeen: "Vähemmän kuin {a}" };

/** Kaikki nousevat pakat ovat vuosia, laskevat määriä. */
export function riviPeli(slug: string): RiviPeli | null {
  const ika = haeIkaPakka(slug);
  if (ika) return { nimi: ika.nimi, href: ika.href, kysymys: "Milloin {n} syntyi?", ...napit(true, true), lause: ika.pelilause, kirjaus: { pelimuoto: "ikajarjestys", avain: ika.kategoria } };
  const p = haePakka(slug) ?? PAKAT.find((x) => x.slug === slug && x.julkaistu);
  if (!p) return null;
  const nouseva = p.direction === "asc";
  return { nimi: p.kortti.otsikko, href: pakkaHref(p), ...napit(nouseva, nouseva), ...p.rivi, lause: p.pelilause, kirjaus: { pelimuoto: "jarjesta", avain: p.slug } };
}

/** Rivin hyväksyttävät lisäyskohdat (0 = ennen ensimmäistä): saman arvon kummallekin puolelle saa sijoittaa. */
export const oikeatKohdat = (rivi: RiviKohde[], uusi: RiviKohde): [number, number] =>
  [rivi.filter((k) => k.arvo < uusi.arvo).length, rivi.filter((k) => k.arvo <= uusi.arvo).length];

/** Kaksi ensimmäistä korttia ovat aloitusrivi, loput lisätään yksi kerrallaan. */
export const ALOITUS = 2;
export const JARJESTA_HREF = HUB_HREF;
