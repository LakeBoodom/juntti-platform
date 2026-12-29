// JOULUPELIEN RIVI (Heikki 13.12.2026): samat kolme peliä visapaketissa, aikuisten jouluvisojen tulosnäkymässä ja
// Juhlat-kokoelman Joulu-osiossa. Vain palvelimella (esikatselu päätellään VERCEL_ENV:stä); kauden ulkopuolella null.
import { helsinginPaiva } from "./aika";
import { kaudella } from "./kausi";
import { JOULUKAUSI, JOULUPELIT_JULKAISTU, UUSIVUOSI_ALKAEN } from "./jouluJulkaisu";
import type { PelimuotoKortti } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";

export type Joulupelit = { otsikko: string; kortit: PelimuotoKortti[] };

export function joulupelit(iso: string = helsinginPaiva().iso): Joulupelit | null {
  if (!JOULUPELIT_JULKAISTU && process.env.VERCEL_ENV === "production") return null;
  if (!kaudella(JOULUKAUSI, iso)) return null;
  const uusivuosi = iso >= UUSIVUOSI_ALKAEN;
  return {
    otsikko: uusivuosi ? "Pyhien pelit" : "Joulupelit",
    kortit: [
      { href: "/peli/kaksi-totta/joulu", tyyppi: "kaksi-totta", otsikko: "Mikä jouluväitteistä on keksitty?" },
      { href: "/kumpi/juhlat", tyyppi: "kumpi", otsikko: "Kumpi joululaulu ilmestyi ensin?" },
      uusivuosi
        ? { href: "/peli/jarjesta/uusi-vuosi-alkaa?aloita=1", tyyppi: "jarjesta", otsikko: "Missä vuosi vaihtuu ensin?" }
        : { href: "/peli/jarjesta/joululaulut?aloita=1", tyyppi: "jarjesta", otsikko: "Joululaulut vanhimmasta uusimpaan" },
    ],
  };
}

