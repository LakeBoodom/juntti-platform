// JÄRJESTÄ — luettelosivu /peli/jarjesta (pelimuotojen vaihe 4, 31.12.2026): yhteinen pohja components/tn20/luettelo/. Pakat tulevat
// tiedostosta lib/jarjesta/pakat.ts, kausipakat vain kauden aikana. Poistettujen pakkojen osoitteet ohjautuvat tänne (next.config.mjs).
import type { Metadata } from "next";
import { JARJESTA_OHJEET } from "@/components/tn20/jarjesta/ohjeet";
import AvoinPeli from "@/components/tn20/luettelo/AvoinPeli";
import Luettelo, { TIETOPELIEN_KOTI, avoin, muutTietopelit } from "@/components/tn20/luettelo/Luettelo";
import { helsinginPaiva } from "@/lib/aika";
import { ajankohtaiset } from "@/lib/ajankohtaista";
import { jakoMeta } from "@/lib/jakoMeta";
import { HUB_HREF } from "@/lib/jarjesta/hub";
import { hubinAiheet, hubinRyhmat, paivanValinta } from "@/lib/luettelo/hubi";
import { ALOITUS } from "@/lib/jarjesta/rivipeli";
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
  const kaikki = await hubinAiheet("jarjesta", await muodonAiheet("jarjesta", iso), iso), nyt = (await ajankohtaiset(iso)).flatMap((a) => (a.nyt ? [a.kokoelma] : []));
  /* Päivän rivi muista kuin ajankohtaisista aiheista, jotta Nyt-ryhmä pysyy koossa. */
  const paivan = paivanValinta(kaikki.filter((a) => !nyt.includes(a.kokoelma ?? "")), iso) ?? paivanValinta(kaikki, iso);
  const ryhmat = await hubinRyhmat(kaikki.filter((a) => a !== paivan), iso);
  return (
    <>
      <JsonLd data={peliLd({ name: "Järjestä", url: HUB_HREF, description: KUVAUS })} />
      <Luettelo
        muoto="jarjesta" peli="jarjesta" savy="jarjesta" koti={TIETOPELIEN_KOTI} nimi="Järjestä" lupaus={PROMOTEKSTIT.jarjesta.lause}
        tietorivi={[`${kaikki.length} aihetta`, ...(paivan?.ehdokas ? [`${Number(paivan.ehdokas.laskuri?.split("/")[1]) + ALOITUS} korttia rivissä`] : [])]}
        yla={paivan && avoin(paivan).map((a) => <AvoinPeli key={a.avain} yla peli="jarjesta" savy="jarjesta" aihe={a} entry={`jarjesta:auki:${a.avain}`} tyhja={`Päivän rivi · ${a.ehdokas.laskuri}`} />)}
        ryhmat={ryhmat} muut={muutTietopelit("jarjesta")} ohjeet={JARJESTA_OHJEET}
      />
    </>
  );
}
