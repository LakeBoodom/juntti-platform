"use client";
// Pelin tuloksesta takaisin henkilön muihin peleihin (Heikki 12.12.2026: visan lopetusnäkymästä paluuta oli vaikea
// hahmottaa). Heti tuloksen alla visassa ja Järjestä-pelissä: kuva, eteneminen ja nappi, jossa jäljellä olevat pelit.
import { useEteneminen } from "@/lib/henkilohaaste/edistyminen";
import type { HaastePeli } from "@/lib/henkilohaaste/tyypit";
import "./henkilohaaste.css";

export type HaasteJatkoTiedot = { slug: string; nimi: string; kuva: string | null; visaId: string; peleja: number };

/** "Selänne-pelit": sukunimi yhdysmerkillä, ei taivutusta. */
export const henkilonPelit = (nimi: string) => `${nimi.trim().split(/\s+/).pop()}-pelit`;

export default function HaasteJatko({ slug, nimi, kuva, visaId, peleja, pelattu }: HaasteJatkoTiedot & { pelattu: HaastePeli }) {
  const { pelit } = useEteneminen(slug, visaId);
  /* Juuri pelattu peli lasketaan mukaan, vaikka selaimen muisti olisi estetty. */
  const n = Math.min(new Set([...Object.keys(pelit), pelattu]).size, peleja);
  const jaljella = peleja - n;
  return (
    <a className="hh-jatko" href={`/henkilo/${encodeURIComponent(slug)}${jaljella ? "#pelit" : ""}`} data-tn-entry="henkilohaaste:paluu">
      {kuva && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="hh-jatko-kuva" src={kuva} alt="" width={320} height={400} />
      )}
      <span className="hh-jatko-teksti">
        <span className="hh-jatko-rivi">
          <span className="hh-jatko-laji">{jaljella ? "Henkilöhaaste" : "Haaste suoritettu!"}</span>
          <span className="hh-jatko-n"><span className="hh-sr">Pelattu </span>{n}/{peleja}</span>
        </span>
        <span className="hh-jatko-nimi">{nimi}</span>
        <span className="hh-edistys-palkki" aria-hidden="true">
          {Array.from({ length: peleja }, (_, i) => <span key={i} data-on={i < n ? "" : undefined} />)}
        </span>
      </span>
      <span className="hh-jatko-nappi">
        {jaljella > 1 ? `Pelaa loput ${jaljella} peliä` : jaljella === 1 ? "Pelaa viimeinen peli" : `Kaikki ${henkilonPelit(nimi)}`} <span aria-hidden="true">→</span>
      </span>
    </a>
  );
}
