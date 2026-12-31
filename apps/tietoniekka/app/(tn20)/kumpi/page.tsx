// KUMPI? — luettelosivu /kumpi (pelimuotojen vaihe 4, 31.12.2026): yhteinen pohja components/tn20/luettelo/. Aiheet ovat uuden pelin 18
// aihetta (lib/kumpi15/aiheet.ts) ja Liigan seurat avattavana korttina. Päivän Kumpi? ja Putki ovat vielä kymmenen kysymyksen peliä.
import type { Metadata } from "next";
import { PaivanRivi } from "@/components/tn20/kumpi/Pelitavat";
import AiheKortti, { AiheKortinSisalto } from "@/components/tn20/luettelo/AiheKortti";
import Luettelo, { type LuettelonLisa } from "@/components/tn20/luettelo/Luettelo";
import { helsinginPaiva } from "@/lib/aika";
import { jakoMeta } from "@/lib/jakoMeta";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { PAREJA } from "@/lib/kumpi15/mitalit";
import { PROMOTEKSTIT } from "@/lib/promo/tekstit";
import { kumpiSeurat, muodonAiheet } from "@/lib/tietopelit/aiheet";

/* Päivä ja ajankohtaiset aiheet vaihtuvat keskiyöllä. */
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Kumpi? – kaksi vaihtoehtoa, vain toinen on oikein",
  description: "Kumpi on vanhempi, kumpi suurempi, kumpi pelasi enemmän? Valitse aihe ja pelaa 15 paria Suomesta, luonnosta, urheilusta, jääkiekosta tai maailmalta.",
  alternates: { canonical: "/kumpi" },
  ...jakoMeta({
    title: "Kumpi? – kaksi vaihtoehtoa, vain toinen on oikein",
    description: "Valitse aihe: 15 paria ja kolme elämää.",
    url: "/kumpi",
    kuva: "/og/kumpi/hubi",
  }),
};

export default async function KumpiLuettelo() {
  const { iso } = helsinginPaiva();
  const [aiheet, seurat] = await Promise.all([muodonAiheet("kumpi", iso), kumpiSeurat(iso)]);
  const lisat: LuettelonLisa[] = [{ ryhma: "kaikki", sisalto: <AiheKortti href="/kumpi/putki" nimi="Putki" kuva={{ viiva: "M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9v4l2.5 2.5M9 2h6" }} lisa={<small>Yksi virhe päättää pelin</small>} /> }];
  if (seurat.length) lisat.push({
    ryhma: "urheilu",
    sisalto: (
      <details className="lu-avattava">
        <summary className="ak"><AiheKortinSisalto nimi={`Liigaseurat (${seurat.length})`} kuva={{ kuvio: "kiekko" }} /><span className="lu-avaa" aria-hidden="true" /></summary>
        <ul className="lu-kortit">{seurat.map((s) => <li key={s.slug}><AiheKortti href={`/kumpi/seura/${s.slug}`} nimi={s.nimi} kuva={{ kuvio: "kiekko" }} /></li>)}</ul>
      </details>
    ),
  });
  return (
    <>
      <JsonLd data={peliLd({ name: "Kumpi?", url: "/kumpi", description: PROMOTEKSTIT.kumpi15.lause })} />
      <Luettelo
        muoto="kumpi" nimi="Kumpi?" lupaus={PROMOTEKSTIT.kumpi15.lause} iso={iso} aiheet={aiheet} lisat={lisat} paivan={<PaivanRivi eager />}
        ohjeet={[
          { merkki: String(PAREJA), otsikko: "Viisitoista paria", teksti: "Kaksi vaihtoehtoa, vain toinen on oikein. Parit vaikeutuvat kolmessa erässä, ja väärä vastaus vie yhden kolmesta elämästä." },
          { merkki: "1", otsikko: "Päivän Kumpi?", teksti: "Samat kymmenen kysymystä kaikille kaikista aiheista. Sen voi pelata kerran päivässä, ja uusi kierros vaihtuu keskiyöllä." },
          { merkki: { kuvake: "kello" }, otsikko: "Putki", teksti: "Kysymyksiä tulee, kunnes vastaat väärin. Aikaa on kymmenen sekuntia, 21. kysymyksestä alkaen seitsemän." },
        ]}
      />
    </>
  );
}
