"use client";
// LUONTO 2.0 — VUODENKIERTO SELAIMESSA (CD-paketti 1.3 §1). Sivu on ISR-välimuistissa, joten palvelin antaa kaikkien
// kausien nostot ja ensimmäisen renderöinnin kauden (Suomen aika renderöintihetkellä). Selain tarkistaa kauden
// Suomen kalenteripäivästä; esikatselussa ?pvm=2026-12-27 ja ?kausi=kevat ohittavat sen (yhteiset.ts testiParametri).
// Kausikortti näyttää aina kuluvan kauden pääpelin. Muisti on visakohtainen (ln2:visa:<slug>), joten edellisen kauden
// kesken jäänyt visa säilyy muistissa eikä syrjäytä uuden kauden pääpeliä.
import { useEffect, useState, type ReactNode } from "react";
import { kausiPaivalle, type KausiAvain } from "@/lib/luonto2/kausi";
import type { KausiNosto } from "@/lib/luonto2/tyypit";
import RunkoNaytaKaikki from "@/components/tn20/runko/RunkoNaytaKaikki";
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

/** Kortti osiossa. slug = Luonnon oma visa (kausi voi nostaa sen kauden osioon). */
export type Lohko = { avain: string; slug?: string; kortti: ReactNode };

/** Näkyvissä ennen "Näytä kaikki" -nappia: puhelin 2 × 2, tabletti 3 × 2, desktop 4 × 2. */
const NAKYVISSA = { puhelin: 4, tabletti: 6, desktop: 8 };

/** Kortin piilotusluokat järjestysnumeron mukaan (runko.css .rk-yli-*). */
const piilo = (i: number) =>
  [i >= NAKYVISSA.puhelin && "rk-yli-p", i >= NAKYVISSA.tabletti && "rk-yli-m", i >= NAKYVISSA.desktop && "rk-yli-d"].filter(Boolean).join(" ");

export function Osio({ id, otsikko, lohkot, entry }: { id: string; otsikko: string; lohkot: Lohko[]; entry: string }) {
  if (!lohkot.length) return null;
  const n = lohkot.length;
  return (
    <section id={id} className="rk-osio" data-osio={id} aria-labelledby={`${id}-h`} data-tn-entry={entry}>
      <h2 id={`${id}-h`} className="rk-h2">{otsikko}</h2>
      <div className="rk-ruudukko">{lohkot.map((l, i) => <div key={l.avain} className={`ln-kohta ${piilo(i)}`.trim()}>{l.kortti}</div>)}</div>
      <RunkoNaytaKaikki maara={n} yksikko="" puhelin={n > NAKYVISSA.puhelin} mobiili={n > NAKYVISSA.tabletti} desktop={n > NAKYVISSA.desktop} />
    </section>
  );
}

/** Kauden osio: kauden muut nostot ja palvelimen antamat lisäkortit. */
export function KausiOsio({ kaudet, alku, kortit, lisat, entry }: { kaudet: Record<KausiAvain, KausiNosto>; alku: KausiAvain; kortit: Record<KausiAvain, Lohko[]>; lisat: Lohko[]; entry: string }) {
  const avain = useKausi(alku);
  return <Osio id="kausi-osio" otsikko={kaudet[avain].osio} lohkot={[...kortit[avain], ...lisat]} entry={entry} />;
}

/** Aiheosio. Kauden visat jätetään pois, jotta sama kortti ei näy sivulla kahdesti. */
export function LuontoOsio({ id, otsikko, lohkot, kaudet, alku, entry }: { id: string; otsikko: string; lohkot: Lohko[]; kaudet: Record<KausiAvain, KausiNosto>; alku: KausiAvain; entry: string }) {
  const k = kaudet[useKausi(alku)];
  const nostetut = new Set([k.paa?.slug, ...k.muut.map((m) => m.slug)]);
  return <Osio id={id} otsikko={otsikko} lohkot={lohkot.filter((l) => !l.slug || !nostetut.has(l.slug))} entry={entry} />;
}

/** Navigaation kausilinkin teksti seuraa valittua kautta. */
export function KausiLinkki({ kaudet, alku }: { kaudet: Record<KausiAvain, KausiNosto>; alku: KausiAvain }) {
  return <a href="#kausi-osio">{kaudet[useKausi(alku)].osio}</a>;
}
