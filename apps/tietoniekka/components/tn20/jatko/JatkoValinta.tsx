"use client";
// PELIN EHDOTUKSET, selainosa (ehdotusmalli, kierros 2, Heikki 30.12.2026): palvelin piirtää ehdokkaiden kortit ja promot, ja
// tämä valitsee niistä näytettävät ohittaen jo pelatut (lib/suositukset/jatkoValinta.ts). Järjestys on kaikissa peleissä sama:
// aiheen visat, pelikaista, Päivän visa ja kuvavisat, toinen pelikaista. Asettelu on kokoelmasivun (runko3).
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Osiokehys from "@/components/tn20/runko3/Osiokehys";
import { PelattuTila } from "@/components/tn20/runko3/Pelattu";
import { alypassinMerkinnat } from "@/lib/alypelit/passi";
import { passinMerkinnat } from "@/lib/karttapassi";
import { laskeRivit } from "@/lib/kokoelmat/runko3/rivit";
import { kirjaaNosto, type JatkoSlotti } from "@/lib/nostoMittaus";
import { PELATTU_TAPAHTUMA, lueHistoria } from "@/lib/pelatutPelit";
import { valitseJatko, type Ehdokkaat, type JatkoHistoria, type KuvavisaEhdokas, type PeliEhdokas, type VisaEhdokas } from "@/lib/suositukset/jatkoValinta";

type Kortti = { kortti: ReactNode };
export type JatkoData = Ehdokkaat<VisaEhdokas & Kortti, PeliEhdokas & Kortti, KuvavisaEhdokas & Kortti, { id: string } & Kortti>;

/** Näytöt ja klikkaukset paikan mukaan (visa 1–6, kaista 1–2). Näyttö kirjataan kerran, kun ehdotuksesta näkyy puolet. */
function useMittaus(peli: string, visat: { id: string }[], kaistat: (string | undefined)[]) {
  const ref = useRef<HTMLDivElement>(null), nahdyt = useRef(new Set<string>());
  const avain = JSON.stringify([visat.map((v) => v.id), kaistat]);
  useEffect(() => {
    const juuri = ref.current;
    if (!juuri || typeof IntersectionObserver === "undefined") return;
    const [idt, pelit] = JSON.parse(avain) as [string[], (string | null)[]];
    const kohteet = new Map<Element, { slotti: JatkoSlotti; quizId: string | null; kategoria?: string }>();
    juuri.querySelectorAll("#osio-aihe .kr3-visa").forEach((el, i) => { if (idt[i]) kohteet.set(el, { slotti: `jatko_visa_${i + 1}`, quizId: idt[i] }); });
    pelit.forEach((p, i) => { const el = p && juuri.querySelector(`[data-jatko="${p}"]`); if (el) kohteet.set(el, { slotti: i ? "jatko_kaista_2" : "jatko_kaista_1", quizId: null, kategoria: p }); });
    const io = new IntersectionObserver((tapahtumat) => {
      for (const { isIntersecting, target } of tapahtumat) {
        const k = kohteet.get(target);
        if (!isIntersecting || !k) continue;
        io.unobserve(target);
        const merkki = `${k.slotti}:${k.quizId ?? k.kategoria}`;
        if (nahdyt.current.has(merkki)) continue;
        nahdyt.current.add(merkki);
        kirjaaNosto({ ...k, tapahtuma: "naytto", intro: peli });
      }
    }, { threshold: 0.5 });
    kohteet.forEach((_, el) => io.observe(el));
    const klikkaus = (t: MouseEvent) => {
      if (!(t.target as Element | null)?.closest?.("a")) return;
      for (const [el, k] of kohteet) if (el.contains(t.target as Node)) kirjaaNosto({ ...k, tapahtuma: "klikkaus", intro: peli });
    };
    juuri.addEventListener("click", klikkaus);
    return () => { io.disconnect(); juuri.removeEventListener("click", klikkaus); };
  }, [avain, peli]);
  return ref;
}

export default function JatkoValinta({ peli, mitta, otsikko, data, children }: { peli: string; /** Mittauksen lähde: <mitta>:<osio>. */ mitta: string; /** Aiheosion otsikko, tavutettu. */ otsikko: string; data: JatkoData; /** Kokoelmat linkkeinä. */ children?: ReactNode }) {
  const [historia, setHistoria] = useState<JatkoHistoria | null>(null);
  useEffect(() => {
    const lue = () => setHistoria({ ...lueHistoria(), kartta: new Set(Object.keys(passinMerkinnat())), aly: new Set(Object.keys(alypassinMerkinnat())) });
    lue();
    /* Paluu ehdotetusta pelistä selaimen takaisin-napilla: juuri pelattu vaihtuu seuraavaan. */
    window.addEventListener("pageshow", lue);
    window.addEventListener(PELATTU_TAPAHTUMA, lue);
    return () => { window.removeEventListener("pageshow", lue); window.removeEventListener(PELATTU_TAPAHTUMA, lue); };
  }, []);
  const { visat, paivan, suosittu, kuvavisat, eka, toka } = useMemo(() => valitseJatko(data, historia), [data, historia]);

  const ref = useMittaus(peli, visat, [eka?.avain, toka?.avain]);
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
    <div ref={ref} className="kr3 pj" data-tn-entry={`${mitta}:ehdotukset`}>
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
