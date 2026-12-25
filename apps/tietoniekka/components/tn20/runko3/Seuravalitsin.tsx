"use client";
// KOKOELMARUNKO 3 — tunnusosa seuravalitsin (Jääkiekko, Jalkapallo): ryhmäsiru vaihtaa seurat, seura vie seuran visaan.
// Kaikki ryhmät ovat HTML:ssä (hakukone näkee linkit), vain valittu näkyy. Ei logoja: nimi ja seuran värit.
import { useState, type CSSProperties } from "react";
import { katko, pisinSana } from "@/lib/kokoelmat/data";
import type { Seuraryhma } from "@/lib/kokoelmat/runko3/data";

export default function Seuravalitsin({ nimi, ryhmat, entry }: { nimi: string; ryhmat: Seuraryhma[]; entry: string }) {
  const [valittu, setValittu] = useState(ryhmat[0].slug);
  return (
    <section id="seurat" className="kr3-haku" aria-label={nimi} data-tn-entry={entry}>
      {ryhmat.length > 1 && (
        <div className="kr3-hakusirut">
          {ryhmat.map((r) => (
            <button key={r.slug} type="button" className="kr3-hakusiru" aria-pressed={r.slug === valittu} onClick={() => setValittu(r.slug)}>{r.nimi}</button>
          ))}
        </div>
      )}
      {ryhmat.map((r) => (
        <div key={r.slug} className="kr3-seurat" hidden={r.slug !== valittu} style={{ "--lw": Math.max(...r.seurat.map((s) => pisinSana(s.nimi))) } as CSSProperties}>
          {r.seurat.map((s) => (
            <a key={s.id} className="kr3-seura" href={s.href}>
              {s.varit && <i aria-hidden="true" style={{ "--v1": s.varit[0], "--v2": s.varit[1] } as CSSProperties} />}
              <span>{katko(s.nimi)}</span>
            </a>
          ))}
        </div>
      ))}
    </section>
  );
}
