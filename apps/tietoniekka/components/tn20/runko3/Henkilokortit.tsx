"use client";
// KOKOELMARUNKO 3 — henkilökortit: pyöreä kuva ja nimi, kortti vie henkilösivulle. Sama osa henkilöosioissa ja haun
// rajauksessa. Näkyvissä yksi rivi (kolme, tietokoneella kuusi), loput napista "Näytä kaikki n". Selainosa, jotta satojen
// korttien rakenne ei kulje sivun mukana kahdesti: palvelin lähettää HTML:n lisäksi vain nimet, osoitteet ja kuvat.
import type { CSSProperties } from "react";
import { katko, pisinSana, tavuta } from "@/lib/kokoelmat/data";
import NaytaKaikki from "./NaytaKaikki";

export type Henkilokortti = { nimi: string; href: string; kuva: string | null; kuvaPos?: string };

/** Yli 12-kirjaiminen nimi tavutetaan, muuten se ei mahdu 320 px:n puhelimessa kolmannekseen (85 px) 12 px:n koossa. */
const NIMI_MAX = 12;
const PITKA_NIMI = /[\p{L}]{13,}/gu;

export default function Henkilokortit({ id, kortit }: { id: string; kortit: Henkilokortti[] }) {
  const n = kortit.length;
  return (
    <div className="kr3-henkilot-paa" data-koko={n > 6 ? "iso" : n > 3 ? "keski" : undefined}>
      <div id={id} className="kr3-henkilot">
        {kortit.map((v) => (
          <a key={v.href} className="kr3-henkilo" href={v.href}>
            <span className="kr3-kasvo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {v.kuva ? <img src={v.kuva} alt="" loading="lazy" decoding="async" style={v.kuvaPos ? { objectPosition: v.kuvaPos } : undefined} /> : <span aria-hidden="true">{v.nimi.split(/\s+/).map((s) => s[0]).slice(0, 2).join("")}</span>}
            </span>
            <h3 className="kr3-henkilo-nimi" style={{ "--lw": Math.min(NIMI_MAX, pisinSana(v.nimi)) } as CSSProperties}>{katko(v.nimi).replace(PITKA_NIMI, tavuta)}</h3>
            <span className="kr3-go">Pelaa →</span>
          </a>
        ))}
      </div>
      {n > 3 && <NaytaKaikki maara={n} kortit={id} />}
    </div>
  );
}
