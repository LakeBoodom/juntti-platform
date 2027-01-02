// KUMPI? — luettelosivu /kumpi (pelimuotojen vaihe 4, 31.12.2026): yhteinen pohja components/tn20/luettelo/. Aiheet ovat uuden pelin 18
// aihetta (lib/kumpi15/aiheet.ts) ja Liigan seurat. Yläosassa Päivän Kumpi? auki, pelattuna seuraava aihe (Heikki 2.1.2027).
import type { Metadata } from "next";
import AvoinPeli from "@/components/tn20/luettelo/AvoinPeli";
import Luettelo, { Nappiryhma, TIETOPELIEN_KOTI, avoin, muutTietopelit } from "@/components/tn20/luettelo/Luettelo";
import Ylapeli from "@/components/tn20/luettelo/Ylapeli";
import { helsinginPaiva } from "@/lib/aika";
import { jakoMeta } from "@/lib/jakoMeta";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { MITALIT, PAREJA } from "@/lib/kumpi15/mitalit";
import { hubinAiheet, hubinRyhmat, paivanKumpi } from "@/lib/luettelo/hubi";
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
  const [kaikki, seurat, paivan] = await Promise.all([muodonAiheet("kumpi", iso).then((a) => hubinAiheet("kumpi", a, iso)), kumpiSeurat(iso), paivanKumpi(iso)]);
  const yleis = kaikki.find((a) => a.ryhma === "kaikki"), ryhmat = await hubinRyhmat(kaikki.filter((a) => a !== yleis), iso);
  /* Päivän pelin jälkeen: Yleisvisa ja aiheet, jotka eivät ole auki ryhmissään. */
  const varat = [...(yleis ? [yleis] : []), ...ryhmat.flatMap((r) => r.kortit)].flatMap(avoin);
  return (
    <>
      <JsonLd data={peliLd({ name: "Kumpi?", url: "/kumpi", description: PROMOTEKSTIT.kumpi15.lause })} />
      <Luettelo
        muoto="kumpi" peli="kumpi" savy="kumpi" koti={TIETOPELIEN_KOTI} nimi="Kumpi?" lupaus={PROMOTEKSTIT.kumpi15.lause}
        tietorivi={[`${kaikki.length + seurat.length} aihetta`, `${PAREJA} paria`, `${MITALIT.length} mitalia`]}
        nappi={yleis && { href: yleis.href, teksti: `Pelaa ${yleis.nimi}` }}
        yla={paivan && (
          <Ylapeli jakso="paiva" tunnus={iso} peli="kumpi" savy="kumpi" entry="kumpi:auki" varat={varat} href="/kumpi/paivan" sana="Tänään" nimi={paivan.nimi}>
            <AvoinPeli yla peli="kumpi" savy="kumpi" entry="kumpi:auki:paivan" aihe={{ avain: "paivan", nimi: paivan.nimi, href: "/kumpi/paivan", ehdokas: paivan }} leima={<span className="lu-leima">{paivan.laskuri}</span>} />
          </Ylapeli>
        )}
        ryhmat={ryhmat} muut={muutTietopelit("kumpi")}
        ohjeet={[
          { merkki: String(PAREJA), otsikko: "Viisitoista paria", teksti: "Kaksi vaihtoehtoa, vain toinen on oikein. Parit vaikeutuvat kolmessa erässä, ja väärä vastaus vie yhden kolmesta elämästä." },
          { merkki: "1", otsikko: "Päivän Kumpi?", teksti: "Samat kymmenen kysymystä kaikille kaikista aiheista. Sen voi pelata kerran päivässä, ja uusi kierros vaihtuu keskiyöllä." },
          { merkki: { kuvake: "nuoli" }, otsikko: "Pronssista kultaan", teksti: "Viidestä parista saat pronssin, kymmenestä hopean ja viidestätoista kullan." },
        ]}
      >
        <Nappiryhma id="seurat" otsikko="Oma Liigaseura" entry="kumpi:seura" napit={seurat.map((x) => ({ nimi: x.nimi, href: `/kumpi/seura/${x.slug}` }))} />
      </Luettelo>
    </>
  );
}
