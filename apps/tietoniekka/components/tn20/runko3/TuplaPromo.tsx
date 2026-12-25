// TUPLA TAI KUITTI -PROMO (CD "Tupla tai kuitti, promot", 24.12.2026): kolikot ja kuitti, josta tuplataan. Kaksi muotoa:
// "kapea" = CD Kapea A kokoelman Pelaa-osiossa, "mainos" = mainospaikan 300 × 250. Mitat runko3.css (kr3-tupla).
import { pieniKuva } from "@/lib/pieniKuva";
import { POTTI } from "@/lib/tuplaTaiKuitti";

const KUITTI = POTTI[7];

const Nuoli = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

export default function TuplaPromo({ aihe, href, muoto }: { aihe: string; href: string; muoto: "kapea" | "mainos" }) {
  return (
    <a className="kr3-tupla" data-muoto={muoto} href={href}>
      <span className="kr3-kolikot" aria-hidden="true" />
      <span className="kr3-kuitti" aria-hidden="true"><span>Kuitti</span><b>{KUITTI}</b></span>
      <span className="kr3-tupla-teksti">
        <span className="kr3-tupla-rivi">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pieniKuva("/20/tupla/logo.webp", "240")} alt="Tupla tai kuitti" width={640} height={374} loading="lazy" decoding="async" />
          <span className="kr3-tupla-aihe">{aihe}</span>
        </span>
        <span className="kr3-tupla-ots">Kuitti nyt vai<br />tuplana <em>{KUITTI * 2}?</em></span>
        <span className="kr3-tupla-nappi">Pelaa <Nuoli /></span>
      </span>
    </a>
  );
}
