// KUMPI? JA YHDISTÄ — pelin ja loppunäkymän yläpalkki: paluu Tietopelit-hubiin, pelin nimi, aihetunniste ja oikealla elämät tai ennätys.
import type { ReactNode } from "react";
import type { AihekuvioAvain } from "@/lib/aihekuviot";
import { pelinKoti } from "@/lib/peliperheet";
import { Aihekuvake, Viivakuva } from "./Kuviot";

export type PelinAihe = { slug: string; nimi: string; kuvio: AihekuvioAvain };
/** Sama runko kahdelle pelille: palkki, väliruudut, loppunäkymä ja aihesivu (Claude Design, 29.12.2026). */
export type KolmenElamanPeli = "kumpi" | "yhdista";

/** Pisin katkeamaton pätkä: sana, tai yhdysmerkillä jaetun sanan osa. */
export const pisinSana = (s: string) => Math.max(...s.split(/\s+|(?<=[-–])/).map((w) => w.length));

/** Yhdistän tunnus: kaksi toisiinsa lukittua kultarengasta. */
export const Renkaat = ({ className }: { className?: string }) => (
  <svg className={className} aria-hidden="true" width="23" height="14" viewBox="0 0 23 14" fill="none" stroke="#E8A320" strokeWidth="2.6"><circle cx="7" cy="7" r="5" /><circle cx="16" cy="7" r="5" /></svg>
);

export const PelinLogo = ({ peli }: { peli: KolmenElamanPeli }) => (peli === "kumpi" ? <>Kumpi<span>?</span></> : <>Yhdistä<Renkaat className="k3-renkaat" /></>);

export default function PeliPalkki({ peli = "kumpi", aihe, paivan = false, children }: { peli?: KolmenElamanPeli; aihe: PelinAihe; paivan?: boolean; children?: ReactNode }) {
  const koti = pelinKoti(peli);
  return (
    <header className="k3-palkki">
      <a className="k3-paluu" href={koti.href} aria-label={koti.nimi}><Viivakuva d="M15 5l-7 7 7 7" koko={22} paksuus={2.4} /></a>
      <h1 className="k3-logo"><PelinLogo peli={peli} /><span className="k3-sr"> {paivan ? "Päivän Kumpi?" : aihe.nimi}</span></h1>
      <span className="k3-aihe" aria-hidden="true"><Aihekuvake kuvio={aihe.kuvio} koko={15} />{paivan ? "Päivän peli" : aihe.nimi}</span>
      {children}
    </header>
  );
}
