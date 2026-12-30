"use client";
// PELIN EHDOTUKSET, selainosa (suosittelumalli, Heikki hyväksyi 30.12.2026): palvelin piirtää ehdokkaiden kortit ja promot, ja
// tämä valitsee niistä näytettävät ohittaen jo pelatut (lib/suositukset/jatkoValinta.ts). Järjestys on kaikissa peleissä sama:
// aiheen visat, pelikaista, Päivän visa ja kuvavisat, toinen pelikaista. Asettelu on kokoelmasivun (runko3).
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Osiokehys from "@/components/tn20/runko3/Osiokehys";
import { PelattuTila } from "@/components/tn20/runko3/Pelattu";
import { alypassinMerkinnat } from "@/lib/alypelit/passi";
import { laskeRivit } from "@/lib/kokoelmat/runko3/rivit";
import { PELATTU_TAPAHTUMA, lueHistoria } from "@/lib/pelatutPelit";
import { valitseJatko, type Ehdokkaat, type JatkoHistoria, type KuvavisaEhdokas, type PeliEhdokas, type VisaEhdokas } from "@/lib/suositukset/jatkoValinta";

type Kortti = { kortti: ReactNode };
export type JatkoData = Ehdokkaat<VisaEhdokas & Kortti, PeliEhdokas & Kortti, KuvavisaEhdokas & Kortti>;

export default function JatkoValinta({ mitta, otsikko, data, children }: { /** Mittauksen lähde: <mitta>:<osio>. */ mitta: string; /** Aiheosion otsikko, tavutettu. */ otsikko: string; data: JatkoData; /** Kokoelmat linkkeinä. */ children?: ReactNode }) {
  const [historia, setHistoria] = useState<JatkoHistoria | null>(null);
  useEffect(() => {
    const lue = () => setHistoria({ ...lueHistoria(), kerrostalo: !!alypassinMerkinnat().kerrostalokyttaaja?.paivan });
    lue();
    /* Paluu ehdotetusta pelistä selaimen takaisin-napilla: juuri pelattu vaihtuu seuraavaan. */
    window.addEventListener("pageshow", lue);
    window.addEventListener(PELATTU_TAPAHTUMA, lue);
    return () => { window.removeEventListener("pageshow", lue); window.removeEventListener(PELATTU_TAPAHTUMA, lue); };
  }, []);
  const { visat, paivan, suosittu, kuvavisat, eka, toka } = useMemo(() => valitseJatko(data, historia), [data, historia]);

  const yksi = paivan ?? suosittu;
  const osiot = [
    { slug: "aihe", otsikko, kortit: visat, ryhma: 0 },
    { slug: paivan ? "paivan-visa" : "suosittu-visa", otsikko: paivan ? "Päivän visa" : "Suosittu visa", kortit: yksi ? [yksi] : [], ryhma: 1 },
    { slug: "kuvavisat", otsikko: "Kuvavisat", kortit: kuvavisat, ryhma: 1 },
  ].filter((o) => o.kortit.length);
  const rivit = laskeRivit(osiot.map((o) => ({ maara: o.kortit.length, otsikko: o.otsikko, ryhma: o.ryhma, laskuriton: o.kortit.length === 1 })));
  const ryhma = (n: number) => osiot.map((o, i) => o.ryhma === n && (
    <Osiokehys key={o.slug} slug={o.slug} otsikko={o.otsikko} idt={o.kortit.map((k) => k.id)} rivi={rivit[i]} entry={`${mitta}:${o.slug}`}>
      {o.kortit.map((k) => k.kortti)}
    </Osiokehys>
  ));
  return (
    <div className="kr3 pj" data-tn-entry={`${mitta}:ehdotukset`}>
      <PelattuTila>
        <div className="kr3-osiot">
          {ryhma(0)}
          {eka?.kortti}
          {ryhma(1)}
          {toka?.kortti}
        </div>
        {children}
      </PelattuTila>
    </div>
  );
}
