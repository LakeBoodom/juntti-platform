// KOKOELMARUNKO 3 — mainospaikka 300 × 250. Paikka varaa aina saman tilan, joten sisällön voi vaihtaa (promo → AdSense)
// ilman asettelun muutosta: Mainospaikka antaa kehyksen, Promokortti on sen nykyinen sisältö.
import type { ReactNode } from "react";
import KelikameraNosto from "@/components/tn20/etusivu5/KelikameraNosto";
import SaaniekkaKortti from "@/components/tn20/etusivu5/SaaniekkaKortti";
import type { Runko3Data } from "@/lib/kokoelmat/runko3/data";
import type { Promo } from "@/lib/kokoelmat/runko3/promot";
import { pieniKuva } from "@/lib/pieniKuva";
import TuplaPromo from "./TuplaPromo";

export default function Mainospaikka({ entry, children }: { entry: string; children: ReactNode }) {
  return <div className="kr3-mainos" data-tn-entry={entry}>{children}</div>;
}

/** Sääniekka ja Kelikamera ovat etusivun bannerit pienessä muodossa, muut kuvakortteja. */
export function Promokortti({ promo, elavat: { saaniekka, kelikamera }, entry }: { promo: Promo; elavat: Runko3Data["elavat"]; entry: string }) {
  if (promo.avain === "saaniekka" && saaniekka) return <SaaniekkaKortti {...saaniekka} entry={entry} muoto="mainos" />;
  if (promo.avain === "kelikamera" && kelikamera) return <KelikameraNosto {...kelikamera} entry={entry} muoto="mainos" />;
  if (promo.avain === "tupla") return <TuplaPromo aihe={promo.lause} href={promo.href} muoto="mainos" />;
  return (
    <a className="kr3-promo" href={promo.href}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="kr3-promo-kuva" src={pieniKuva(promo.kuva, "640")} alt="" width={300} height={132} loading="lazy" decoding="async" style={promo.kuvaPos ? { objectPosition: promo.kuvaPos } : undefined} />
      <span className="kr3-promo-teksti">
        <span className="kr3-promo-nimi">{promo.nimi}</span>
        <span className="kr3-promo-lause">{promo.lause}</span>
        <span className="kr3-promo-nappi">Pelaa →</span>
      </span>
    </a>
  );
}
