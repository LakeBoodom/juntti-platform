// TUPLA TAI KUITTI -PROMO, leveä (CD "Tupla tai kuitti, promot", Etusivu desktop 1120 × 420, 24.12.2026): juontajat, potti ja
// valinta "Ota kuitti" vai "Tuplaa". Luvut pelin omista vakioista. Koko promo on yksi linkki. Mitat runko3-tietokone.css.
import { pieniKuva } from "@/lib/pieniKuva";
import { POTTI, turvassa } from "@/lib/tuplaTaiKuitti";

const OIKEIN = 8;
const POTISSA = POTTI[OIKEIN - 1];

export default function TuplaLevea({ aihe, href }: { aihe: string; href: string }) {
  return (
    <a className="kr3-tl" href={href} aria-label={`Tupla tai kuitti: ${aihe}`}>
      <span className="kr3-tl-kuva" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/20/tupla/juontajat.webp" alt="" width={770} height={700} loading="lazy" decoding="async" />
      </span>
      <span className="kr3-tl-teksti">
        <span className="kr3-tl-paa">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pieniKuva("/20/tupla/logo.webp", "240")} alt="" width={640} height={374} loading="lazy" decoding="async" />
          <span className="kr3-tl-aihe">{aihe}</span>
        </span>
        <span className="kr3-tl-ots">Potissa {POTISSA}.<br />Tuplaatko vai otatko kuitin?</span>
        <span className="kr3-tl-valinnat">
          <span className="kr3-tl-kuitti"><span>Ota kuitti</span><b>{POTISSA}</b><small>Talteen nyt</small></span>
          <span className="kr3-tl-tuplaa"><span>Tuplaa</span><b>{POTISSA * 2}</b><small>Väärin: jää {turvassa(OIKEIN)}</small></span>
          <span className="kr3-tl-nappi">Pelaa</span>
        </span>
      </span>
    </a>
  );
}
