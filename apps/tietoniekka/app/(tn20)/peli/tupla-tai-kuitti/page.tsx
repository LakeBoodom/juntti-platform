// TUPLA TAI KUITTI — luettelosivu /peli/tupla-tai-kuitti (pelimuotojen vaihe 4, 31.12.2026): yhteinen pohja components/tn20/luettelo/.
// Rivin napautus aloittaa pelin sillä aiheella. Aiheen pelisivun oma aloitus on [teema]/ (TuplaAloitus).
import type { Metadata } from "next";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import Luettelo from "@/components/tn20/luettelo/Luettelo";
import { helsinginPaiva } from "@/lib/aika";
import { jakoMeta } from "@/lib/jakoMeta";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { PROMOTEKSTIT } from "@/lib/promo/tekstit";
import { muodonAiheet } from "@/lib/tietopelit/aiheet";
import { TUPLA_SIVU } from "@/lib/tuplaTaiKuitti";
import { TUPLA_KORTIT, TuplaTausta } from "./ohjeet";

export const revalidate = 300; // SEO-erä A4

export const metadata: Metadata = {
  title: "Tupla tai kuitti – Tietoniekan versio tietovisaklassikosta | Tietoniekka",
  description:
    "Valitse aihe ja vastaa kymmeneen yhä vaikeampaan kysymykseen. Jokainen oikea vastaus tuplaa potin, väärä päättää pelin. Tuplaatko vielä vai otatko kuitin?",
  // Julkaistu 26.9.2026: Pelimuodot-valikossa ja etusivun bannerissa
  alternates: { canonical: "/peli/tupla-tai-kuitti" },
  ...jakoMeta({
    title: "Tupla tai kuitti – Tietoniekan versio tietovisaklassikosta",
    description: "Kymmenen yhä vaikeampaa kysymystä. Jokainen oikea vastaus tuplaa potin, väärä päättää pelin. Tuplaatko vielä vai otatko kuitin?",
    url: "/peli/tupla-tai-kuitti",
    kuva: "/og/sivu/tupla-tai-kuitti",
  }),
};

export default async function TuplaTaiKuittiSivu() {
  const { iso } = helsinginPaiva();
  return (
    <>
      <JsonLd data={peliLd({ name: "Tupla tai kuitti", url: TUPLA_SIVU, description: "Kymmenen yhä vaikeampaa kysymystä; jokainen oikea vastaus tuplaa potin, väärä päättää pelin. Tuplaatko vielä vai otatko kuitin?" })} />
      <Luettelo muoto="tupla" nimi="Tupla tai kuitti" lupaus={PROMOTEKSTIT.tupla.lause} iso={iso} aiheet={await muodonAiheet("tupla", iso)} ohjeet={TUPLA_KORTIT}>
        <HubOhjeet className="lu-tausta" kohdat={[{ otsikko: "Pelin tausta", sisalto: <TuplaTausta /> }]} />
      </Luettelo>
    </>
  );
}
