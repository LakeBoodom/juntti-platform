"use client";
// LUONTO 2.0 — VUODENKIERTO SELAIMESSA (CD-paketti 1.3 §1). Sivu on ISR-välimuistissa, joten palvelin antaa kaikkien
// kausien nostot ja ensimmäisen renderöinnin kauden (Suomen aika renderöintihetkellä). Selain tarkistaa kauden
// Suomen kalenteripäivästä; esikatselussa ?pvm=2026-12-27 ja ?kausi=kevat ohittavat sen (yhteiset.ts testiParametri).
// Kausikortti näyttää aina kuluvan kauden pääpelin. Muisti on visakohtainen (ln2:visa:<slug>), joten edellisen kauden
// kesken jäänyt visa jatkuu omassa kortissaan aiheosiossa eikä syrjäytä uuden kauden pääpeliä.
import { useEffect, useState, type ReactNode } from "react";
import { kausiPaivalle, type KausiAvain } from "@/lib/luonto2/kausi";
import type { KausiNosto } from "@/lib/luonto2/tyypit";
import KorttiVisa from "./KorttiVisa";
import { helsinkiIso, testiParametri } from "./yhteiset";

export function useKausi(alku: KausiAvain): KausiAvain {
  const [k, setK] = useState(alku);
  useEffect(() => setK(kausiPaivalle(helsinkiIso(), testiParametri("kausi")).avain), []);
  return k;
}

/** Kauden pääkysymys sivun yläosassa. */
export function KausiKortti({ kaudet, alku }: { kaudet: Record<KausiAvain, KausiNosto>; alku: KausiAvain }) {
  const k = kaudet[useKausi(alku)];
  if (!k.paa) return null;
  return (
    <KorttiVisa
      key={k.avain}
      kortti={k.paa}
      avain="kausi"
      muoto="kausi"
      tunnus={<span className="ln-tunnus ln-tunnus--kausi">{k.tunnus}</span>}
    />
  );
}

/** Kauden osio: kauden muut nostot, väleissä palvelimen antamat pelit (kuvapeli, Kumpi?, toisen kokoelman nosto).
 *  Kauden visat piilotetaan aiheosioista, jotta sama kortti ei näy sivulla kahdesti (data-ln-slug). */
export function KausiOsio({ kaudet, alku, valit }: { kaudet: Record<KausiAvain, KausiNosto>; alku: KausiAvain; valit: Array<{ sisalto: ReactNode; levea?: boolean }> }) {
  const k = kaudet[useKausi(alku)];
  const piilota = [k.paa?.slug, ...k.muut.map((m) => m.slug)].filter(Boolean) as string[];
  const lohkot: ReactNode[] = [];
  const vali = (x: { sisalto: ReactNode; levea?: boolean }, i: number) => (
    <div key={`v${i}`} className={x.levea ? "ln-paikka ln-paikka--levea" : "ln-paikka ln-paikka--haaste"}>{x.sisalto}</div>
  );
  /* Rytmi: kaksi visaa, väli, kaksi visaa, väli… (puhelimessa enintään kaksi visakorttia peräkkäin). */
  let v = 0;
  k.muut.forEach((m, i) => {
    lohkot.push(
      <div key={m.slug} className="ln-paikka">
        <KorttiVisa kortti={m} avain={`kausi-${m.slug}`} />
      </div>,
    );
    if (i % 2 === 1 && valit[v]) lohkot.push(vali(valit[v], v++));
  });
  while (v < valit.length) lohkot.push(vali(valit[v], v++));
  return (
    <section id="kausi-osio" className="ln-osio" aria-labelledby="kausi-osio-h">
      {piilota.length > 0 && (
        <style>{piilota.map((s) => `.ln-teemat [data-ln-slug="${s}"]`).join(",") + "{display:none}"}</style>
      )}
      <h2 id="kausi-osio-h" className="ln-h2">{k.osio}</h2>
      <div className="ln-ruudukko">{lohkot}</div>
    </section>
  );
}

/** Navigaation kausilinkin teksti seuraa valittua kautta. */
export function KausiLinkki({ kaudet, alku }: { kaudet: Record<KausiAvain, KausiNosto>; alku: KausiAvain }) {
  return <a href="#kausi-osio">{kaudet[useKausi(alku)].osio}</a>;
}
