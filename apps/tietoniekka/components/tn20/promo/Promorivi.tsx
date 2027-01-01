// PELIPROMOJEN RIVI (brief 27.12.2026 kohta 2): yksi peli = leveä, kaksi = vaakakortit, 3–4 = pelirivin kortit. Useampi jaetaan
// riveihin saman säännön mukaan (5 = 3 + 2), joten rivi on aina täysi eikä pelirivin kortti veny. Puhelimessa kortit allekkain.
import type { CSSProperties } from "react";
import type { Pelipromo as PelipromoData } from "@/lib/promo/tyypit";
import PaivanPromo from "./PaivanPromo";
import Pelipromo from "./Pelipromo";

/** Rivien koot, kun rivillä on enintään `enintaan` korttia: mahdollisimman tasan, isommat ensin. */
export function rivikoot(maara: number, enintaan: number): number[] {
  const riveja = Math.ceil(maara / enintaan);
  return Array.from({ length: riveja }, (_, i) => Math.floor(maara / riveja) + (i < maara % riveja ? 1 : 0));
}
/** Kortin leveys 12-osaisessa ruudukossa. */
const osuudet = (maara: number, enintaan: number) => rivikoot(maara, enintaan).flatMap((n) => Array<number>(n).fill(12 / n));

export default function Promorivi({ promot, entry, kopio, tunnukset, tilat }: { promot: PelipromoData[]; entry?: (avain: string) => string; kopio?: boolean; /** Korttien id:t (kokoelmasivun pelimuotorivi). */ tunnukset?: string[]; /** Päivän pelien kortit näyttävät tilansa (Kesken, Tehty). */ tilat?: boolean }) {
  const [s2, s3, s4] = [2, 3, 4].map((n) => osuudet(promot.length, n));
  return (
    <div className="pp-rivi" data-maara={promot.length}>
      {promot.map((p, i) => {
        const Kortti = tilat && p.paivan ? PaivanPromo : Pelipromo;
        return <Kortti key={`${p.avain}:${p.href}`} promo={p} entry={entry?.(p.avain)} kopio={kopio} tunnus={tunnukset?.[i]} style={{ "--s2": s2[i], "--s3": s3[i], "--s4": s4[i] } as CSSProperties} />;
      })}
    </div>
  );
}
