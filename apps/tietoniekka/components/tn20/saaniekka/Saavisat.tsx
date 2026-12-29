"use client";
// SÄÄNIEKAN EHDOTUKSET — säävisat (Heikki 29.12.2026): kaksi pelattavana, valokuva ja kysymys, loput pieninä nauhoina.
// Isot ovat ensimmäiset kaksi pelaamatonta. Valinta tehdään kerran, joten kortti ei vaihdu kesken pelin.
import { useEffect, useState } from "react";
import HubRivit from "@/components/tn20/korttirivi/KorttiRivi";
import KorttiVisa from "@/components/tn20/luonto2/KorttiVisa";
import type { VisaKortti } from "@/lib/luonto2/tyypit";
import { luePelatut } from "@/lib/pelatutPelit";

export default function Saavisat({ visat, mitta }: { visat: VisaKortti[]; mitta: string }) {
  const [jarjestys, setJarjestys] = useState(visat);
  useEffect(() => {
    const pelatut = luePelatut();
    setJarjestys([...visat].sort((a, b) => Number(pelatut.has(a.id)) - Number(pelatut.has(b.id))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      {jarjestys.slice(0, 2).map((k) => (
        <div key={k.slug} className="ln-paikka" data-tn-entry={`${mitta}:saavisa`}><KorttiVisa kortti={k} avain={`saa-${k.slug}`} /></div>
      ))}
      <div className="se-nauhat" data-tn-entry={`${mitta}:saanauha`}>
        <HubRivit nimi="Lisää säävisoja" eager={0} kortit={jarjestys.slice(2).map((k) => ({ href: `/visa/${k.slug}`, kuva: `/20/rivi/saa-${k.slug}.webp`, kuvaton: "Sää", merkki: "Tietovisa", nimi: k.nimi }))} />
      </div>
    </>
  );
}
