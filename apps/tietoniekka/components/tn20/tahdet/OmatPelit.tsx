"use client";
// Tähdet ja legendat: kokoelmasivun omien pelien kortit (Tähtipelit). Pelit avautuvat samalla sivulla (TahdetKehys).
import type { CSSProperties } from "react";
import { teemaPolku, type Teemavisa } from "@/lib/tahdet/sisalto";
import { arvoitusPaivalle, paivanTeema } from "@/lib/tahdet/yhteiset";
import PelimuotoKuvio from "@/components/tn20/pelimuotokortti/PelimuotoKuvio";
import Pelipohja from "@/components/tn20/runko3/Pelipohja";
import KaksiTotta from "./KaksiTotta";
import { Kuva, useTahdet } from "./yhteiset";

/** Päivän pääpelin kortti: ensimmäinen vihje jo kortissa. */
function KukaOlenKortti() {
  const { iso } = useTahdet();
  const a = arvoitusPaivalle(iso);
  return (
    <a className="tl-feature" href="#peli-kuka-olen">
      <span className="tl-pitch">
        <small>✦ Vihjepeli</small>
        <span className="tl-feature-h">Kuka olen?</span>
        <span className="tl-quote">”{a.vihjeet[0]}”</span>
        <span className="tl-cta">Arvaa henkilö →</span>
      </span>
      <Merkki />
    </a>
  );
}

function Merkki() {
  return (
    <svg className="tl-badge" viewBox="0 0 380 330" aria-hidden="true">
      <defs>
        <radialGradient id="tl-sun"><stop stopColor="#fff5aa" /><stop offset="1" stopColor="#eca044" /></radialGradient>
      </defs>
      <g transform="translate(190 166)">
        <circle r="150" fill="none" stroke="#fddc86" opacity=".45" />
        <circle r="139" fill="none" stroke="#fddc86" strokeWidth="4" strokeDasharray="1 9" />
        <circle r="124" fill="url(#tl-sun)" />
        <path fill="#341522" d="M-102 75 Q-100 55 -40 37 L-34 12 Q-42 5 -46 -13 Q-58 -16 -54 -36 L-50 -37 C-74 -133 77 -128 49 -37 Q60 -40 51 -18 L44 -10 L33 12 L39 37 Q100 54 102 75 A126 126 0 0 1 -102 75Z" />
        <text y="12" fill="#ffdb83" textAnchor="middle" fontSize="94" fontWeight="bold">?</text>
        <g fill="#fff5b1">
          <path d="M0 -23 Q2 -2 17 0 Q2 2 0 23 Q-2 2 -17 0 Q-2 -2 0 -23" transform="translate(-125 -80)" />
          <path d="M130 40 l4 17 14 4 -14 4 -4 17 -4 -17 -14 -4 14 -4zM105 -132 l3 11 10 3 -10 3 -3 11 -3 -11 -10 -3 10 -3z" />
        </g>
      </g>
    </svg>
  );
}

/** Teemavisan kortti: kuvanauha, koukku ja kysymysten määrä. */
function TeemaKortti({ teema: t }: { teema: Teemavisa }) {
  return (
    <a className="tl-tile" href={teemaPolku(t.slug)} id={t.slug} style={{ "--rim": t.vari, "--wash": t.tausta } as CSSProperties}>
      <span className="tl-art" aria-hidden="true">{t.kuvat.map((k) => <Kuva key={k.slug} {...k} lataa="lazy" />)}</span>
      <span className="tl-copy">
        <small>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.ikoni} /></svg>
          {t.kategoria}
        </small>
        <span className="tl-h3">{t.nimi}</span>
        <span className="tl-p">{t.koukku}</span>
        <span className="tl-meta">{t.kysymykset.length} kysymystä<span aria-hidden="true">→</span></span>
      </span>
    </a>
  );
}

/** Kokoelman omat pelit Tähtipelit-osiossa: Kuka olen?, päivän teemavisa ja Kaksi totta, yksi tarua. */
export default function OmatPelit({ iso }: { iso: string }) {
  return (
    <div className="tl tl-omat">
      <KukaOlenKortti />
      <TeemaKortti teema={paivanTeema(iso)} />
      <KaksiTotta />
    </div>
  );
}

/* Samat pelit tietokoneen pelirivillä (≥ 768 px) yhteisellä pohjalla. Kaksi totta avautuu omaan pelinäkymäänsä. */
export function KukaOlenPohja() {
  const { iso } = useTahdet();
  return (
    <Pelipohja avain="kuka-olen" nimi="Kuka olen?" href="#peli-kuka-olen">
      <p className="kr3-gk-kysymys">”{arvoitusPaivalle(iso).vihjeet[0]}”</p>
    </Pelipohja>
  );
}

export function TeemaPohja({ iso }: { iso: string }) {
  const t = paivanTeema(iso);
  return (
    <Pelipohja avain="teemavisa" nimi={t.nimi} href={teemaPolku(t.slug)} alue="kuvitus">
      <span className="tl-art" aria-hidden="true">{t.kuvat.map((k) => <Kuva key={k.slug} {...k} lataa="lazy" />)}</span>
    </Pelipohja>
  );
}

export function KaksiTottaPohja() {
  return (
    <Pelipohja avain="kaksi-totta" nimi="Kaksi totta, yksi tarua" href="#peli-kaksi-totta" alue="vari">
      <span className="kr3-gk-kuvio" data-tyyppi="kaksi-totta" aria-hidden="true"><PelimuotoKuvio tyyppi="kaksi-totta" /></span>
      <p className="kr3-gk-kysymys">Mikä väitteistä on tarua?</p>
    </Pelipohja>
  );
}
