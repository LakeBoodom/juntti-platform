// AIHEKORTTI (Kumpi?-pelin loppunäkymästä, Claude Design 29.12.2026; yhteiseksi osaksi 31.12.2026): sama pieni kortti Pelaa toinen aihe
// -rivillä ja luettelosivuilla. Luettelossa kortilla voi olla alarivi, oma paras tulos ja Nyt-merkki. Värit: data-muoto kääreessä.
import type { ReactNode } from "react";
import { Aihekuvake, Viivakuva } from "@/components/tn20/kumpi15/Kuviot";
import type { AihekuvioAvain } from "@/lib/aihekuviot";
import "./aihekortti.css";

/** Aiheen kuvake tai oma viivakuva (SVG-polku 24 × 24). */
export type KortinKuva = { kuvio: AihekuvioAvain } | { viiva: string };

export function AiheKortinSisalto({ nimi, kuva, lisa, merkki }: { nimi: string; kuva: KortinKuva; lisa?: ReactNode; merkki?: ReactNode }) {
  return (
    <>
      <span className="ak-kuva" aria-hidden="true">{"kuvio" in kuva ? <Aihekuvake kuvio={kuva.kuvio} koko={22} paksuus={1.9} /> : <Viivakuva d={kuva.viiva} koko={22} paksuus={1.9} />}</span>
      {merkki && <span className="ak-merkki">{merkki}</span>}
      <span className="ak-nimi">{nimi}{lisa}</span>
    </>
  );
}

export default function AiheKortti({ href, kaikki, ...sisalto }: { href: string; /** Kaikki aiheet -kortti: reunaviiva ilman täyttöä. */ kaikki?: boolean; nimi: string; kuva: KortinKuva; lisa?: ReactNode; merkki?: string }) {
  return <a className="ak" href={href} data-kaikki={kaikki || undefined}><AiheKortinSisalto {...sisalto} /></a>;
}
