// JOULUPELIEN RIVI (Heikki 13.12.2026): samat kolme peliä visapaketissa, aikuisten jouluvisojen tulosnäkymässä ja
// Juhlat-kokoelman Joulu-osiossa. Vain palvelimella (esikatselu päätellään VERCEL_ENV:stä); kauden ulkopuolella null.
import { helsinginPaiva } from "./aika";
import { kaudella } from "./kausi";
import { JOULUKAUSI, JOULUPELIT_JULKAISTU, UUSIVUOSI_ALKAEN } from "./jouluJulkaisu";
import { JUHLAT } from "./juhlat";
import type { RiviKortti } from "@/components/tn20/korttirivi/KorttiRivi";

export type Joulupelit = { otsikko: string; kortit: RiviKortti[] };

export function joulupelit(iso: string = helsinginPaiva().iso): Joulupelit | null {
  if (!JOULUPELIT_JULKAISTU && process.env.VERCEL_ENV === "production") return null;
  if (!kaudella(JOULUKAUSI, iso)) return null;
  const uusivuosi = iso >= UUSIVUOSI_ALKAEN;
  return {
    otsikko: uusivuosi ? "Pyhien pelit" : "Joulupelit",
    kortit: [
      { href: "/peli/kaksi-totta/joulu", nimi: "Kaksi totta, yksi tarua", rivi: "Mikä jouluväitteistä on keksitty?", kuva: "/20/rivi/joulu-kaksi-totta.webp", kuvaton: "Joulu" },
      { href: "/kumpi/joulu", nimi: "Kumpi? Joulu", rivi: "Kumpi laulu on vanhempi?", kuva: "/20/rivi/kumpi-joulu.webp", kuvaton: "Joulu" },
      uusivuosi
        ? { href: "/peli/jarjesta/uusi-vuosi-alkaa?aloita=1", nimi: "Järjestä: uusi vuosi", rivi: "Missä vuosi vaihtuu ensin?", kuva: "/20/rivi/jarjesta-uusi-vuosi.webp", kuvaton: "Uusi vuosi" }
        : { href: "/peli/jarjesta/joululaulut?aloita=1", nimi: "Järjestä: joululaulut", rivi: "Vanhimmasta uusimpaan", kuva: "/20/rivi/jarjesta-joululaulut.webp", kuvaton: "Joululaulut" },
    ],
  };
}

/** Aikuisten jouluvisat (ja pyhien visat), joiden tulosnäkymään rivi tulee. Lasten visat eivät kulje tätä kautta. */
const PYHAT = ["lucia", "joulu", "uusivuosi", "loppiainen"];
const VISAT = new Set(JUHLAT.filter((j) => PYHAT.includes(j.slug)).flatMap((j) => j.visat));
export const onJouluvisa = (slug: string | null | undefined) => !!slug && VISAT.has(slug);
