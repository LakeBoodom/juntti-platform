"use client";
// KUMPI? · KOLME ELÄMÄÄ — /kumpi-sivun Päivän Kumpi? -kortti ja 18 aihelaattaa (Claude Design, lukittu 29.12.2026).
// Paras mitali aiheittain ja päivän tulos luetaan selaimesta (lib/kumpi/tallennus.ts); laatat ovat palvelimen HTML:ssä.
import { useEffect, useState, type CSSProperties } from "react";
import type { AihekuvioAvain } from "@/lib/aihekuviot";
import { helsinginPaiva } from "@/lib/aika";
import { MITALIVARIT, mitaliTaso, tulosTeksti } from "@/lib/kumpi/mitalit";
import { lueEnnatykset, luePaivanTulos } from "@/lib/kumpi/tallennus";
import { Aihekuvake } from "./Kuviot";
import { pisinSana } from "./PeliPalkki";

export type AiheLaatta = { slug: string; nimi: string; href: string; kuvio: AihekuvioAvain };

function Tulos({ n }: { n: number }) {
  const t = mitaliTaso(n);
  return <span className="k3-laatan-tulos"><span aria-hidden="true" data-ei={t === -1 || undefined} style={t === -1 ? undefined : { background: MITALIVARIT[t] }} />{tulosTeksti(n)}</span>;
}

export default function Aihelaatat({ aiheet }: { aiheet: AiheLaatta[] }) {
  const [tulokset, setTulokset] = useState<Record<string, number>>({});
  const [paivan, setPaivan] = useState<number | null>(null);
  useEffect(() => {
    const lue = () => { setTulokset(lueEnnatykset()); setPaivan(luePaivanTulos(helsinginPaiva().iso)?.n ?? null); };
    lue();
    // Selaimen paluu pelistä palauttaa sivun muistista: uusi mitali näkyy heti.
    window.addEventListener("pageshow", lue);
    return () => window.removeEventListener("pageshow", lue);
  }, []);
  return (
    <>
      <a className="k3-paivan" href="/kumpi/paivan">
        <svg aria-hidden="true" viewBox="0 0 360 150" preserveAspectRatio="xMaxYMid slice" fill="none" stroke="#0B1F2A" strokeOpacity="0.16"><g transform="translate(262 10) scale(1.3)"><path d="M10 32C10 15 20 8 31 8C43 8 52 16 52 28C52 40 44 46 38 50C33 54 31 58 31 66V71" strokeWidth="20" /><circle cx="31" cy="89" r="11" fill="#0B1F2A" fillOpacity="0.16" stroke="none" /></g></svg>
        <span className="k3-paivan-nimi">Päivän Kumpi?</span>
        {paivan === null ? null : <Tulos n={paivan} />}
      </a>
      <ul className="k3-laatat">
        {aiheet.map((a) => (
          <li key={a.slug}>
            <a href={a.href}>
              <span className="k3-laatan-kuvake" aria-hidden="true"><Aihekuvake kuvio={a.kuvio} koko={26} paksuus={1.9} /></span>
              <span className="k3-laatan-teksti">
                <span className="k3-laatan-nimi" style={{ "--sana": pisinSana(a.nimi) } as CSSProperties}>{a.nimi}</span>
                {tulokset[a.slug] === undefined ? null : <Tulos n={tulokset[a.slug]} />}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
