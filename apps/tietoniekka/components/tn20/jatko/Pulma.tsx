"use client";
// SEURAAVA SUDOKU TAI KORTTELI: tehtävä arvotaan selaimessa samalla moottorilla kuin pelissä, kun aihe on auki. Ruutu on linkki peliin
// samalla tehtävällä (?t=): sudokussa ruutu on valittuna, korttelissa siinä on ensimmäinen talo.
import { useEffect, useState, type CSSProperties } from "react";
import { arvoSudoku } from "@/components/tn20/alypelit/kahvisudoku/arvo";
import { arvoLauta } from "@/components/tn20/alypelit/kerrostalo/arvo";
import { piirraLauta } from "@/components/tn20/alypelit/kerrostalo/piirto";
import { geometria, sudokuTehtava, type SudokuLauta } from "@/lib/alypelit/kahvisudoku/peli";
import { kerrostaloTehtava, type Lauta } from "@/lib/alypelit/kerrostalo/peli";
import { alyHref } from "@/lib/alypelit/pelit";
import type { Tehtava } from "@/lib/seuraavapeli/tyypit";
import { Vastaus } from "./Tehtavat";
import "@/components/tn20/alypelit/kerrostalo/kerrostalo.css";

type P = { t: Extract<Tehtava, { laji: "pulma" }>; auki: boolean; onLahto: () => void };
const siemen = () => Math.floor(Math.random() * 0x7fffffff);

export default function Pulma(p: P) {
  return p.t.peli === "kahvisudoku" ? <Sudoku {...p} t={p.t} /> : <Kortteli {...p} t={p.t} />;
}

function Sudoku({ t: { koko, taso }, auki, onLahto }: P & { t: { peli: "kahvisudoku" } }) {
  const [x, setX] = useState<{ tunniste: string; lauta: SudokuLauta } | null>(null);
  useEffect(() => {
    if (!auki || x) return;
    const t = sudokuTehtava(koko, taso, siemen(), null);
    return arvoSudoku(t, (lauta) => setX({ tunniste: t.tunniste, lauta }));
  }, [auki, x, koko, taso]);
  const { br, bc } = geometria(koko), href = x ? alyHref("kahvisudoku", { t: x.tunniste, l: "tulos" }) : "";
  return (
    <div className="sp-sudoku" data-pulma style={{ "--n": koko } as CSSProperties}>
      {Array.from({ length: koko * koko }, (_, i) => {
        const r = Math.floor(i / koko) + 1, c = (i % koko) + 1, d = x?.lauta.annettu[i];
        const reuna = { "data-oik": (c % bc === 0 && c < koko) || undefined, "data-ala": (r % br === 0 && r < koko) || undefined };
        return <span key={i} {...reuna}>{d ? d : x ? <Vastaus href={href} arvo={String(i + 1)} luokka="sp-ruutu" nimi={`Rivi ${r}, sarake ${c}, tyhjä`} onLahto={onLahto}>{null}</Vastaus> : null}</span>;
      })}
    </div>
  );
}

function Kortteli({ t: { taso }, auki, onLahto }: P & { t: { peli: "kerrostalokyttaaja" } }) {
  const [x, setX] = useState<{ tunniste: string; lauta: Lauta; html: string } | null>(null);
  useEffect(() => {
    if (!auki || x) return;
    const t = kerrostaloTehtava(taso, siemen(), null);
    return arvoLauta(t.taso, t.siemen, (lauta) => {
      if (lauta) setX({ tunniste: t.tunniste, lauta, html: piirraLauta(lauta, Array(lauta.n * lauta.n).fill(0), [], { valmis: false, haamu: -1, fx: {} }) });
    });
  }, [auki, x, taso]);
  const n = x?.lauta.n ?? 1, href = x ? alyHref("kerrostalokyttaaja", { t: x.tunniste, l: "tulos" }) : "";
  return (
    <div className="krt-lauta sp-kortteli" data-pulma>
      {x && <svg className="krt-piirros" viewBox={`0 0 ${n * 100} ${n * 100}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: x.html }} />}
      {x && (
        <div className="krt-ruudut" style={{ gridTemplate: `repeat(${n}, 1fr) / repeat(${n}, 1fr)` }}>
          {x.lauta.shore.map((s, i) => s < 0 ? <span key={i} /> : <Vastaus key={i} href={href} arvo={String(i + 1)} luokka="sp-ruutu" nimi={`Rakenna talo: rivi ${Math.floor(i / n) + 1}, sarake ${(i % n) + 1}`} onLahto={onLahto}>{null}</Vastaus>)}
        </div>
      )}
    </div>
  );
}
