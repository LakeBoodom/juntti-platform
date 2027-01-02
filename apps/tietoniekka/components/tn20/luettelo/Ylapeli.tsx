"use client";
// YLÄOSAN PÄIVÄN TAI VIIKON PELI (Kumpi? ja kuvavisat): kun se on jo pelattu, tilalla on tulos ja seuraava pelaamaton aihe auki. Pelattu-tila
// luetaan selaimen muistista ennen ensimmäistä piirtoa (Merkitse), joten välimuistissa oleva sivu ei vilku eikä hypähdä.
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { luePaivanTulos } from "@/lib/kumpi/tallennus";
import { luePelatut } from "@/lib/pelatutPelit";
import { lueViikkoTulos } from "@/lib/viikkovisa";
import type { Savy } from "@/lib/seuraavapeli/tyypit";
import AvoinPeli, { type AvoinAihe } from "./AvoinPeli";
import type { OmaPeli } from "./OmaTulos";

/** Muistin avain, kenttä ja arvo, joista tämän päivän tai viikon peli tunnistetaan pelatuksi. */
const MUISTI = { paiva: ["kumpi_paivan", "pvm"], viikko: ["tn_viikkovisa_tulos", "avain"] } as const;
const js = (s: string) => JSON.stringify(s).replace(/</g, "\\u003c");

export default function Ylapeli({ jakso, tunnus, peli, savy, entry, varat, href, sana, nimi, children }: {
  jakso: keyof typeof MUISTI;
  /** Helsingin päivä tai viikon avain. */
  tunnus: string;
  peli: OmaPeli;
  savy: Savy;
  /** Mittauksen alku: "kumpi:auki". */
  entry: string;
  /** Aiheet, joista ensimmäinen pelaamaton avataan. */
  varat: AvoinAihe[];
  /** Pelatun päivän tai viikon peli: merkki "Tänään 7/10" vie tulokseen. */
  href: string;
  sana: string;
  nimi: string;
  /** Pelaamaton päivän tai viikon peli. */
  children: ReactNode;
}) {
  const juuri = useRef<HTMLDivElement>(null);
  const [tila, setTila] = useState<{ tulos: string; i: number }>({ tulos: "", i: 0 });
  useLayoutEffect(() => {
    const lue = () => {
      const paiva = jakso === "paiva" ? luePaivanTulos(tunnus)?.osumat : null, viikko = jakso === "viikko" ? lueViikkoTulos(tunnus) : null;
      const tulos = paiva ? `${paiva.filter(Boolean).length}/${paiva.length}` : viikko ? `${viikko.oikein}/${viikko.kysymyksia}` : "", pelatut = luePelatut();
      juuri.current?.toggleAttribute("data-pelattu", !!tulos && varat.length > 0);
      setTila({ tulos, i: Math.max(0, varat.findIndex((v) => !pelatut.has(`${peli}:${v.avain}`))) });
    };
    lue();
    window.addEventListener("pageshow", lue);
    return () => window.removeEventListener("pageshow", lue);
  }, [jakso, tunnus, peli, varat]);
  const [avain, kentta] = MUISTI[jakso], vara = varat[tila.i];
  return (
    <div ref={juuri} className="lu-vaihtuva" suppressHydrationWarning>
      {vara && <script dangerouslySetInnerHTML={{ __html: `try{if((JSON.parse(localStorage.getItem(${js(avain)}))||{})[${js(kentta)}]===${js(tunnus)})document.currentScript.parentElement.setAttribute("data-pelattu","")}catch(e){}` }} />}
      <div className="lu-nyt">{children}</div>
      {vara && <div className="lu-vara"><AvoinPeli yla peli={peli} savy={savy} aihe={vara} entry={`${entry}:${vara.avain}`} leima={<a className="lu-leima" href={href} aria-label={`${nimi}: ${sana.toLowerCase()} ${tila.tulos}`}>{sana} {tila.tulos}</a>} /></div>}
    </div>
  );
}
