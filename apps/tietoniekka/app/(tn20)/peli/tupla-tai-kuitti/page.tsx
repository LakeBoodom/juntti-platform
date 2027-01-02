// TUPLA TAI KUITTI — luettelosivu /peli/tupla-tai-kuitti (pelimuotojen vaihe 4, 31.12.2026): yhteinen pohja components/tn20/luettelo/.
// Yläosassa päivittäin vaihtuva aihe auki, muut kortteina: kortti aloittaa pelin sillä aiheella. Aiheen pelisivun oma aloitus on [teema]/ (TuplaAloitus).
import type { Metadata } from "next";
import AvoinPeli from "@/components/tn20/luettelo/AvoinPeli";
import Luettelo, { TIETOPELIEN_KOTI, avoin, muutTietopelit } from "@/components/tn20/luettelo/Luettelo";
import { helsinginPaiva } from "@/lib/aika";
import { jakoMeta } from "@/lib/jakoMeta";
import { hubinAiheet, paivanValinta } from "@/lib/luettelo/hubi";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { PROMOTEKSTIT } from "@/lib/promo/tekstit";
import { muodonAiheet } from "@/lib/tietopelit/aiheet";
import { POTTI, TUPLA_SIVU } from "@/lib/tuplaTaiKuitti";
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
  const kaikki = await hubinAiheet("tupla", await muodonAiheet("tupla", iso), iso), paivan = paivanValinta(kaikki, iso);
  /* Potti näkyy jo ensimmäisessä kysymyksessä. */
  const auki = paivan && avoin(paivan).map((a) => ({ ...a, ehdokas: a.ehdokas.tehtava.laji === "valinta" ? { ...a.ehdokas, tehtava: { ...a.ehdokas.tehtava, lisa: `Potti: oikein → ${POTTI[0]}` } } : a.ehdokas }));
  return (
    <>
      <JsonLd data={peliLd({ name: "Tupla tai kuitti", url: TUPLA_SIVU, description: "Kymmenen yhä vaikeampaa kysymystä; jokainen oikea vastaus tuplaa potin, väärä päättää pelin. Tuplaatko vielä vai otatko kuitin?" })} />
      <Luettelo
        muoto="tupla" peli="tupla" savy="tupla" koti={TIETOPELIEN_KOTI} nimi="Tupla tai kuitti" lupaus={PROMOTEKSTIT.tupla.lause}
        tietorivi={[`${kaikki.length} aihetta`, `${POTTI.length} kysymystä`]}
        yla={auki?.map((a) => <AvoinPeli key={a.avain} yla peli="tupla" savy="tupla" aihe={a} entry={`tupla:auki:${a.avain}`} />)}
        ryhmat={[{ id: "aiheet", otsikko: "Kaikki aiheet", auki: null, kortit: kaikki.filter((a) => a !== paivan) }]} muut={muutTietopelit("tupla")}
        ohjeet={TUPLA_KORTIT} tausta={<TuplaTausta />}
      />
    </>
  );
}
