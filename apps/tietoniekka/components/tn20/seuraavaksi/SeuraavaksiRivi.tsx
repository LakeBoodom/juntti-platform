"use client";
// "PELAA SEURAAVAKSI" -RIVI (pilotti, toteutusbrief 8.11.2026 §2; CD "Promojärjestelmä kierros 2": A1-visakortti,
// A2-pelikortti, osio-otsikko). Heikki 11.11.2026: mobiilissa (< 768) kolme tiivistä riviä allekkain (kuva 96 × 72
// vasemmalla, lajimerkki + nimi oikealla, koko rivi linkki, ≥ 72 px) — kaikki näkyvät ilman pyyhkäisyä. ≥ 768 px kolme
// samankokoista korttia: lajimerkki kuvan päällä, nimi ja kultainen "Pelaa →" (rivissä ei limeä; päänappi on lime).
// Kierros 3 (Heikki 11.11.): nimen alla yksi rivi vain pelikortissa (mitä pelissä tehdään) ja paikan 3 portaissa a–c
// (syy päivän datasta); poikkeus UI-sääntöön 9. Paikan 3 merkki "Tänään · 11.11." pienellä live-pisteellä (ei muistovisassa).
// Ehdokkaista valitaan selaimessa kustakin paikasta ensimmäinen pelaamaton; palvelimen HTML:ssä (ja ilman JS:ää) näkyy
// kunkin paikan ensimmäinen ehdokas.
import { useEffect, useRef, useState } from "react";
import type { Ehdokas } from "@/lib/seuraavaksi/tyypit";
import { useSeuraavaksiMittaus, type SkMeta } from "@/lib/seuraavaksi/mittaus";
import { valitseSuositukset, type Valittu } from "@/lib/seuraavaksi/valinta";
import { PELATTU_TAPAHTUMA, lueHistoria } from "@/lib/pelatutPelit";
import { RiviLinkki } from "@/components/tn20/korttirivi/KorttiRivi";
import "./seuraavaksi.css";

/** Paikka 1–3 (mittaus). */
export type SkPaikka = { paikka: number; ehdokkaat: Ehdokas[] };

/* Suositukset 1.2: valinta yhteisellä funktiolla (lib/seuraavaksi/valinta.ts). Vanha rivi pitää käytöksensä: kun paikan
   kaikki ehdokkaat on pelattu, näytetään ensimmäinen ("kaikki-pelattu-ensimmainen"). Paluu (pageshow) ja pelattu-merkintä
   tarkistavat valinnan uudelleen; kelvolliset kortit pysyvät paikoillaan. */
const valitse = (paikat: SkPaikka[], historia: boolean, edelliset?: Valittu[]) =>
  valitseSuositukset(paikat, historia ? lueHistoria() : null, {
    kaikkiPelattu: "ensimmainen",
    pidetyt: edelliset ? new Map(edelliset.map((v) => [v.paikka, v.e.id])) : undefined,
  });

export default function SeuraavaksiRivi({ otsikko, paikat, meta, id }: { otsikko: string; paikat: SkPaikka[]; meta: SkMeta; id: string }) {
  const [valitut, setValitut] = useState(() => valitse(paikat, false));
  const avain = paikat.map((p) => `${p.paikka}:${p.ehdokkaat.map((e) => e.id).join("|")}`).join(";");
  useEffect(() => {
    setValitut(valitse(paikat, true));
    const paivita = () => setValitut((ed) => valitse(paikat, true, ed));
    const pageshow = (e: PageTransitionEvent) => { if (e.persisted) paivita(); };
    window.addEventListener("pageshow", pageshow);
    window.addEventListener(PELATTU_TAPAHTUMA, paivita);
    window.addEventListener("storage", paivita);
    return () => {
      window.removeEventListener("pageshow", pageshow);
      window.removeEventListener(PELATTU_TAPAHTUMA, paivita);
      window.removeEventListener("storage", paivita);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [avain]);
  const ref = useRef<HTMLElement>(null);
  useSeuraavaksiMittaus(ref, meta, valitut.map((v) => v.e.id).join(","));
  if (!valitut.length) return null;

  return (
    <section ref={ref} className="sk-osio" aria-labelledby={`${id}-h`} data-tn-entry={`seuraavaksi:${meta.nakyma}`}>
      <h2 id={`${id}-h`} className="sk-h">{otsikko}</h2>
      <div className="sk-rivi">
        {valitut.map(({ paikka, e }) => (
          <RiviLinkki key={e.id} k={e} data={{ "data-sk-paikka": String(paikka), "data-sk-tyyppi": e.tyyppi, "data-sk-porras": e.porras }} />
        ))}
      </div>
    </section>
  );
}
