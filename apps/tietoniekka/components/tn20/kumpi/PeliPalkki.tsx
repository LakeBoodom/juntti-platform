// KUMPI? · KOLME ELÄMÄÄ — pelin ja loppunäkymän yläpalkki: paluu aiheisiin, pelin nimi, aihetunniste ja oikealla elämät tai ennätys.
import type { ReactNode } from "react";
import type { AihekuvioAvain } from "@/lib/aihekuviot";
import { Aihekuvake, Viivakuva } from "./Kuviot";

export type PelinAihe = { slug: string; nimi: string; kuvio: AihekuvioAvain };

/** Pisin katkeamaton pätkä: sana, tai yhdysmerkillä jaetun sanan osa. */
export const pisinSana = (s: string) => Math.max(...s.split(/\s+|(?<=[-–])/).map((w) => w.length));

export default function PeliPalkki({ aihe, paivan, children }: { aihe: PelinAihe; paivan: boolean; children?: ReactNode }) {
  return (
    <header className="k3-palkki">
      <a className="k3-paluu" href="/kumpi" aria-label="Takaisin aiheisiin"><Viivakuva d="M15 5l-7 7 7 7" koko={22} paksuus={2.4} /></a>
      <h1 className="k3-logo">Kumpi<span>?</span><span className="k3-sr"> {paivan ? "Päivän Kumpi?" : aihe.nimi}</span></h1>
      <span className="k3-aihe" aria-hidden="true"><Aihekuvake kuvio={aihe.kuvio} koko={15} />{paivan ? "Päivän peli" : aihe.nimi}</span>
      {children}
    </header>
  );
}
