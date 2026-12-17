// JOULUPELIEN RIVI (Heikki 13.12.2026): samat kolme peliä visapaketissa, aikuisten jouluvisojen tulosnäkymässä ja
// Juhlat-kokoelman Joulu-osiossa. Vain palvelimella (esikatselu päätellään VERCEL_ENV:stä); kauden ulkopuolella null.
import { helsinginPaiva } from "./aika";
import { kaudella } from "./kausi";
import { JOULUKAUSI, JOULUPELIT_JULKAISTU, UUSIVUOSI_ALKAEN } from "./jouluJulkaisu";
import { JUHLAT, pvm } from "./juhlat";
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
      { href: "/kumpi/joulu", tyyppi: "kumpi", otsikko: "Kumpi joululaulu ilmestyi ensin?" },
      uusivuosi
        ? { href: "/peli/jarjesta/uusi-vuosi-alkaa?aloita=1", tyyppi: "jarjesta", otsikko: "Missä vuosi vaihtuu ensin?" }
        : { href: "/peli/jarjesta/joululaulut?aloita=1", tyyppi: "jarjesta", otsikko: "Joululaulut vanhimmasta uusimpaan" },
    ],
  };
}

/** Pelin avaimet selaimen pelattu-muistissa (lib/pelatutPelit.ts). Järjestä-paikka vaihtuu 27.12. lauluista uuteen vuoteen,
 *  joten kumpi tahansa riittää: pelattu piste ei katoa vaihdossa. */
export const PELIN_AVAIMET: Record<PelimuotoKortti["tyyppi"], string[]> = {
  "kaksi-totta": ["kaksi_totta:joulu"], kumpi: ["kumpi:joulu"], jarjesta: ["jarjesta:joululaulut", "jarjesta:uusi-vuosi-alkaa"],
};

/** PÄIVÄN JOULUPELI (Heikki 14.12.2026): yksi kohde päivässä, päivämäärästä laskettuna, mitään ei lukita. Ryhmät (pelit, visat,
 *  lasten visat) jaetaan kiertoon tasavälein, joten pelejä tai lasten visoja ei tule montaa peräkkäin. Kierto alkaa 1.12. */
export function paivanJoulupeli<T>(ryhmat: T[][], pv: { vuosi: number; kk: number; pv: number }): T | null {
  const kierto = ryhmat
    .flatMap((r, ri) => r.map((x, i) => ({ x, ri, kohta: (i + 0.5) / r.length })))
    .sort((a, b) => a.kohta - b.kohta || a.ri - b.ri)
    .map((k) => k.x);
  if (!kierto.length) return null;
  const alku = pvm(pv.kk === 12 ? pv.vuosi : pv.vuosi - 1, 12, 1);
  const n = Math.round((pvm(pv.vuosi, pv.kk, pv.pv) - alku) / 864e5);
  return kierto[n % kierto.length];
}

/** Aikuisten jouluvisat (ja pyhien visat), joiden tulosnäkymään rivi tulee. Lasten visat eivät kulje tätä kautta. */
const PYHAT = ["lucia", "joulu", "uusivuosi", "loppiainen"];
const VISAT = new Set(JUHLAT.filter((j) => PYHAT.includes(j.slug)).flatMap((j) => j.visat));
export const onJouluvisa = (slug: string | null | undefined) => !!slug && VISAT.has(slug);
