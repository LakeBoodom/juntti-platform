// KOKOELMARUNKO 3 — mainospaikka 300 × 250. Paikka varaa aina saman tilan, joten sisällön voi vaihtaa (promo → AdSense)
// ilman asettelun muutosta: Mainospaikka antaa kehyksen, Promokortti on sen nykyinen sisältö.
import type { ReactNode } from "react";
import type { Promo, PromoAvain } from "@/lib/kokoelmat/runko3/promot";

export default function Mainospaikka({ entry, children }: { entry: string; children: ReactNode }) {
  return <div className="kr3-mainos" data-tn-entry={entry}>{children}</div>;
}

const IKKUNAT = [0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0];

function Kuvitus({ avain, vuosi }: { avain: PromoAvain; vuosi: number | null }) {
  switch (avain) {
    case "aikamatka":
      return <>{String(vuosi ?? "").split("").map((n, i) => <span key={i} className="kr3-numero">{n}</span>)}</>;
    case "kerrostalokyttaaja":
      return (
        <svg width="150" height="78" viewBox="0 0 150 78">
          <rect x="1" y="1" width="148" height="76" rx="6" fill="#131109" />
          {IKKUNAT.map((valo, i) => <rect key={i} x={12 + (i % 5) * 27} y={10 + Math.floor(i / 5) * 22} width="20" height="16" rx="2" fill={valo ? "#E8A320" : "#3A3526"} />)}
        </svg>
      );
    case "mika-maa":
      return (
        <svg width="190" height="70" viewBox="0 0 190 70" fill="none">
          <circle cx="35" cy="35" r="27" stroke="#E8A320" strokeWidth="3" />
          <path d="M8 35h54M35 8c-12 8-12 46 0 54M35 8c12 8 12 46 0 54" stroke="#E8A320" strokeWidth="2" />
          {/* Kuusi vihjettä */}
          {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={84 + i * 18} cy="35" r="6" fill={i < 2 ? "#E8A320" : "#4A4431"} />)}
        </svg>
      );
    case "kelikamera":
      // eslint-disable-next-line @next/next/no-img-element
      return <img src="/20/kelikamera/kortti.webp" alt="" loading="lazy" decoding="async" />;
  }
}

export function Promokortti({ promo, vuosi }: { promo: Promo; vuosi: number | null }) {
  return (
    <a className="kr3-promo" href={promo.href}>
      <span className="kr3-promo-kuva" data-peli={promo.avain} aria-hidden="true"><Kuvitus avain={promo.avain} vuosi={vuosi} /></span>
      <span className="kr3-promo-teksti">
        <span className="kr3-promo-nimi">{promo.nimi}</span>
        <span className="kr3-promo-lause">{promo.lause}</span>
        <span className="kr3-promo-nappi">Pelaa →</span>
      </span>
    </a>
  );
}
