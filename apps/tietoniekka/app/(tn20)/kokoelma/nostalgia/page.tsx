// /kokoelma/nostalgia — Muistojen Suomi (Heikki 9.12.2026, CC-brief "Nostalgia-kokoelmasivu ja visojen kuvat").
// Kokoelma pelkästä asetuksesta (lib/kokoelmat/nostalgia.ts): visat nostalgia-tagista, osiot visan oman kokoelman mukaan.
// Tuotannossa 404, kunnes Heikki julkaisee (lib/nostalgiaJulkaisu.ts); esikatselussa auki ja luonnokset pelattavissa.
// Pelit Euroviisut-sivun mallilla pelikaistalle (ei heropromoa: Aikamatka-promo sotki sivun Aikamatkan kokoelmaksi, Heikki
// 9.12.2026): Kumpi? Nostalgia (päivän kysymys) ja Järjestä (nostalgiapakat). Kaksi totta lisätään, kun toimitus on
// toimittanut nostalgian tähtien kortit.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jakoMeta } from "@/lib/jakoMeta";
import Runko3Sivu, { type Runko3Haku } from "@/components/tn20/runko3/Runko3Sivu";
import Vuosikymmenvalitsin from "@/components/tn20/runko3/Vuosikymmenvalitsin";
import { NOSTALGIA3, NOSTALGIA_VUODET } from "@/lib/kokoelmat/runko3/nostalgia";
import { nostalgiaNakyvissa } from "@/lib/nostalgiaJulkaisu";

export const revalidate = 300;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";
const esikatselu = () => process.env.VERCEL_ENV !== "production";

const SEO_TITLE = "Nostalgia – Muistojen Suomi, tietovisat ja pelit";
const KUVAUS = "Muistatko 80- ja 90-luvun Suomen? Tietovisoja vanhoista tv-sarjoista, mainoksista, herkuista, musiikista ja kadonneesta arjesta.";

export async function generateMetadata(): Promise<Metadata> {
  const canonical = `${SITE_URL}/kokoelma/nostalgia`;
  return {
    title: { absolute: SEO_TITLE },
    description: KUVAUS,
    alternates: { canonical },
    robots: esikatselu() ? { index: false } : undefined,
    ...jakoMeta({ title: SEO_TITLE, description: KUVAUS, url: canonical, kuva: "/og-image.png" }),
  };
}

/* Kokoelmarunko 3 (aalto 1, 24.12.2026): pelit ovat Pelaa-osion kortteja (Kumpi?, Järjestä-pakat, älypeli), tunnusosa on
   vuosikymmenvalitsin heti sisäänheiton alla. Vanhat pelibannerit poistuivat sivulta. */
export default function NostalgiaSivu({ searchParams }: { searchParams: Runko3Haku }) {
  if (!nostalgiaNakyvissa()) notFound();
  return (
    <Runko3Sivu
      asetus={NOSTALGIA3}
      searchParams={searchParams}
      valinta={<Vuosikymmenvalitsin {...NOSTALGIA_VUODET} entry="kokoelma:nostalgia:tunnusosa" />}
    />
  );
}
