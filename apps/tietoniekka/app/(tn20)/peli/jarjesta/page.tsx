// JÄRJESTÄ — luettelosivu /peli/jarjesta (pelimuotojen vaihe 4, 31.12.2026): yhteinen pohja components/tn20/luettelo/. Pakat tulevat
// tiedostosta lib/jarjesta/pakat.ts, kausipakat vain kauden aikana. Poistettujen pakkojen osoitteet ohjautuvat tänne (next.config.mjs).
import type { Metadata } from "next";
import { JARJESTA_OHJEET } from "@/components/tn20/jarjesta/ohjeet";
import Luettelo from "@/components/tn20/luettelo/Luettelo";
import { helsinginPaiva } from "@/lib/aika";
import { jakoMeta } from "@/lib/jakoMeta";
import { HUB_HREF } from "@/lib/jarjesta/hub";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { PROMOTEKSTIT } from "@/lib/promo/tekstit";
import { muodonAiheet } from "@/lib/tietopelit/aiheet";

export const revalidate = 300;

const KUVAUS = "Rakenna rivi kortti kerrallaan: presidentit, elokuvat, tv-sarjat, keksinnöt, euroviisut ja tunnetut suomalaiset oikeaan järjestykseen.";

export const metadata: Metadata = {
  title: "Järjestä – järjestyspelit ja ikäjärjestys | Tietoniekka",
  description: KUVAUS,
  alternates: { canonical: HUB_HREF },
  ...jakoMeta({ title: "Järjestä", description: KUVAUS, url: HUB_HREF, kuva: "/og/sivu/ikajarjestys" }),
};

export default async function JarjestaLuettelo() {
  const { iso } = helsinginPaiva();
  return (
    <>
      <JsonLd data={peliLd({ name: "Järjestä", url: HUB_HREF, description: KUVAUS })} />
      <Luettelo muoto="jarjesta" nimi="Järjestä" lupaus={PROMOTEKSTIT.jarjesta.lause} iso={iso} aiheet={await muodonAiheet("jarjesta", iso)} ohjeet={JARJESTA_OHJEET} />
    </>
  );
}
