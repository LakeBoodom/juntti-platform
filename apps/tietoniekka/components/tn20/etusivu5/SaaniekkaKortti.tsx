// SÄÄNIEKAN BANNERI (Heikki 23.12.2026): uusimman kierroksen aito lukema ja kysymys "Missä?". Kartalla saman tehtävän muita
// asemia; vastauksen lukema on kulmakyltissä sumennetun täytetekstin kanssa, ei kartalla. Vastaus ei ole propseissa.
// Muoto paikan leveydestä (components/tn20/promot/promot.css); muoto="tiivis" = etusivun sivupalsta tietokoneella,
// muoto="mainos" = kokoelmasivun mainospaikka 300 × 250.
import type { BanneriPaikka, Uutinen } from "@/lib/saaniekka/saa";
import { banneriKartta, KEHYKSET, LAPPU_H } from "@/lib/saaniekka/bannerikartta";
import SaaTila from "./SaaTila";
import "@/components/tn20/promot/promot.css";

/* eslint-disable @next/next/no-img-element */
const PISTEET = [[170.9, 101.9], [188.7, 266.4], [210.8, 35.2], [213.3, 99.5], [228.7, 69.9], [242.9, 111.1]];

/** Suomi yötaivaalla (pelikortin kuvitus, PeliKuvitus.tsx): siluetti ja asemapisteet samassa koordinaatistossa. */
export function SaaSuomi() {
  return (
    <span className="tn-es-saa-suomi" aria-hidden="true">
      <img src="/20/saaniekka/suomi.webp" alt="" width={448} height={900} loading="lazy" />
      <svg viewBox="96 18 200 402">
        {PISTEET.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.5" fill="#8CCBFF" stroke="#10263A" strokeWidth="2.5" />)}
      </svg>
    </span>
  );
}

export function SaaKartta({ paikat, koko }: { paikat: BanneriPaikka[]; koko: keyof typeof KEHYKSET }) {
  const k = KEHYKSET[koko], s = banneriKartta(paikat, k);
  const { z, tx, ty } = s ?? { z: 0.68, tx: 90, ty: 4 };
  return (
    <svg className="tn-pb-kartta" data-koko={koko} viewBox={`0 0 ${k.w} ${k.h}`} role={s ? "img" : undefined} aria-hidden={s ? undefined : true}
      aria-label={s ? `Kartalla ${s.laput.map((p) => `${p.nimi} ${p.lukema}`).join(", ")}` : undefined}>
      <image href="/20/saaniekka/suomi.webp" x={96 * z + tx} y={18 * z + ty} width={200 * z} height={402 * z} preserveAspectRatio="none" />
      {s?.laput.map((p) => (
        <g key={p.nimi}>
          <circle cx={p.X} cy={p.Y} r="6" fill="#8CCBFF" stroke="#10273C" strokeWidth="2.5" />
          <rect x={p.lx} y={p.ly} width={p.lw} height={LAPPU_H} rx="8" fill="#fff" stroke="#10273C" />
          <text x={p.X} y={p.ly + 17.5}>{p.nimi}</text>
          <text x={p.X} y={p.ly + 34.5}>{p.lukema}</text>
        </g>
      ))}
    </svg>
  );
}

const sidottu = (s: string) => s.replace(/ /g, "\u00a0");
export type SaaKorttiData = { href: string; tunnus: string; slotti: "aamu" | "ilta"; uutinen: Uutinen | null; paikat: BanneriPaikka[] };

export default function SaaniekkaKortti({ href, tunnus, slotti, uutinen, paikat, entry, muoto }: SaaKorttiData & { entry: string; muoto?: "tiivis" | "mainos" }) {
  return (
    <div className="tn-pb-paikka" data-muoto={muoto}>
      <div className="tn-pb tn-pb--saa">
        <div className="tn-pb-kuva">
          <SaaKartta paikat={paikat} koko={muoto === "mainos" ? "mainos" : "iso"} />
          {muoto === "tiivis" && <SaaKartta paikat={paikat} koko="tiivis" />}
          <span className="tn-pb-kyltti tn-pb-kyltti--salattu">
            {uutinen && <span className="tn-pb-luku">{sidottu(uutinen.lukema)}</span>}
            <span className="tn-pb-sumu" aria-hidden="true">Paikkakunta</span>
            <span className="tn-pb-kys" aria-hidden="true">?</span>
            <span className="tn-pb-vh">Paikka selviää pelaamalla.</span>
          </span>
        </div>
        <div className="tn-pb-teksti">
          <span className="tn-pb-nimi"><SaaTila tunnus={tunnus} slotti={slotti} osa="nimi" /></span>
          <h3 className="tn-pb-ots">{uutinen ? <>{uutinen.alku} <em>{sidottu(uutinen.lukema)}</em>. Missä?</> : "Missä päin Suomea oli kylmintä?"}</h3>
          {muoto !== "mainos" && <p className="tn-pb-selite"><b>Aito säädata Ilmatieteen laitokselta</b>{uutinen && <span className="tn-pb-pitka">, mitattu {sidottu(uutinen.aika)}.</span>}</p>}
          <a className="tn-pb-cta" href={href} data-tn-entry={entry}><SaaTila tunnus={tunnus} slotti={slotti} osa="nappi" /></a>
        </div>
      </div>
    </div>
  );
}
