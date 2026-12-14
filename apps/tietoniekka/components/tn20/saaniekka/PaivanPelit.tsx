"use client";
// SÄÄNIEKKA-HUBI — päivän kierrosten tila tämän selaimen muistista (SaaniekkaClient: tn_saaniekka[tunnus].p).
// HeroPeli = heron ainoa toiminto: uusin kierros, pelaamisen jälkeen oma tulos ja seuraavan kierroksen aika.
// PaivanPelit = aamun ja illan kierros riveinä: pelattu, pelaamatta tai alkamisaika.
import { useEffect, useState } from "react";
import "../seuraavaksi/seuraavaksi.css";

export type HubinKierros = { tunnus: string; nimi: string; pvm: string; /** null = ei vielä alkanut. */ href: string | null; alkaa: string };

function usePisteet(): Record<string, number> {
  const [p, setP] = useState<Record<string, number>>({});
  useEffect(() => {
    const lue = () => {
      try {
        const m = JSON.parse(localStorage.getItem("tn_saaniekka") ?? "{}") as Record<string, { p?: unknown }>;
        setP(Object.fromEntries(Object.entries(m).flatMap(([k, v]) => (typeof v?.p === "number" ? [[k, v.p]] : []))));
      } catch { /* yksityinen selaus */ }
    };
    lue();
    window.addEventListener("pageshow", lue); /* paluu takaisin-napilla (bfcache) */
    return () => window.removeEventListener("pageshow", lue);
  }, []);
  return p;
}

export function HeroPeli({ kierros, seuraava, max }: { kierros: HubinKierros; seuraava: string; max: number }) {
  const p = usePisteet()[kierros.tunnus];
  if (p === undefined) return <a className="hub-cta tn-cta-lime" href={kierros.href!} data-tn-entry="saaniekka:hero">Pelaa {kierros.nimi} <span aria-hidden="true">→</span></a>;
  return (
    <div className="sh-tulos">
      <a href={kierros.href!}><b>{p}</b> / {max} p<span className="pk-sr">, katso tulos: {kierros.nimi}</span></a>
      <span>Seuraava kierros {seuraava}</span>
    </div>
  );
}

export default function PaivanPelit({ kierrokset, max }: { kierrokset: HubinKierros[]; max: number }) {
  const pisteet = usePisteet();
  return (
    <ul className="sk-rivi sk-rivi--hub" aria-label="Päivän kierrokset">
      {kierrokset.map((k) => {
        const p = pisteet[k.tunnus];
        const sisus = (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="sk-kuva"><img src="/20/rivi/peli-saaniekka.webp" alt="" width={288} height={216} decoding="async" /></span>
            <span className="sk-teksti">
              <span className="sk-merkki sk-merkki--rivi">{k.pvm}</span>
              <span className="sk-nimi">{k.nimi}</span>
              <span className="sk-syy">{!k.href ? `Alkaa ${k.alkaa}` : p === undefined ? "Pelaamatta" : `Pelattu · ${p}/${max} p`}</span>
            </span>
          </>
        );
        return (
          <li key={k.tunnus} className="sk-li">
            {k.href ? <a className="sk-kortti" href={k.href} data-tn-entry="saaniekka:paivan">{sisus}</a> : <a className="sk-kortti sh-odottaa" aria-disabled="true">{sisus}</a>}
          </li>
        );
      })}
    </ul>
  );
}
