"use client";
// VISASIVU 3: näkymä ennen peliä (Heikki 25.12.2026). Kuva, aihe, otsikko ja haaste tiiviisti, sitten visan ensimmäinen kysymys
// heti vastattavana samassa lime-kehyksessä kuin kokoelmasivun avausvisa. Vastaus aloittaa pelin. Kysymys on lomake: ennen
// kuin sivun JavaScript on latautunut, napautus avaa saman visan vastaus mukana (?aloita=1&k=…&valinta=…).
import type { CSSProperties } from "react";
import type { GameQuiz } from "@/app/(tn20)/peli/GameClient";
import TopBar from "@/components/tn20/TopBar";
import { katko, katkoKysymys } from "@/lib/kokoelmat/data";
import { pieniKuva } from "@/lib/pieniKuva";
import type { Visa3 } from "@/lib/visa3/tyypit";
import { PelattuTila } from "../runko3/Pelattu";
import { Aiheet, Ajankohtaista, Samasta, Sisar, Suosittelee } from "./JaettuLohko";
import "../runko3/runko3.css";
import "./visa3.css";

/** Pisin sana otsikon kokorajaan (KORTTISÄÄNTÖ). */
const lw = (t: string) => ({ "--lw": Math.max(...katko(t).split(/[\s\u200B\u00AD]+/).map((s) => s.length), 6) }) as CSSProperties;

export default function Alku({ quiz, v, vari, kaveri, vastaa }: { quiz: GameQuiz; v: Visa3; vari: string; kaveri: string | null; vastaa: (i: number) => void }) {
  const q = quiz.questions[0];
  const muoto = v.kuva ? v.kuva.muoto : "ei";
  const otsikko = (
    <div className="v3-nimi" data-haaste={v.haaste ? "" : undefined}>
      <p className="v3-aihenimi">{v.aihe}</p>
      <h1 className="v3-h1" style={lw(quiz.title)}>{katko(quiz.title)}</h1>
      {v.haaste && <p className="v3-haaste" style={{ ...lw(v.haaste), "--mm": v.haaste.length } as CSSProperties}>{katko(v.haaste)}</p>}
    </div>
  );
  const samastaPelit = (v.samasta?.pelit ?? []).map((p) => p.laji);
  return (
    <PelattuTila>
      <TopBar pakota />
      <main className="kr3 v3" data-vaihe="alku" style={{ "--kr3-k": vari } as CSSProperties}>
        <div className="v3-palstat">
          <div className="v3-vasen">
            <header className="v3-paa" data-muoto={muoto}>
              {v.kuva && (
                <span className="v3-kuva">
                  {/* Puhelimessa kaista on matala ja rajattu: puolet ruudun leveydestä riittää terävyyteen, ja kuva pysyy kevyenä. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={v.kuva.muoto === "henkilo" ? pieniKuva(v.kuva.src) : v.kuva.src} srcSet={v.kuva.srcSet ?? undefined}
                    sizes={v.kuva.srcSet ? (v.kuva.muoto === "henkilo" ? "(min-width: 768px) 320px, 160px" : "(min-width: 768px) 584px, 50vw") : undefined}
                    alt="" fetchPriority="high" decoding="async" style={{ objectPosition: v.kuva.pos }}
                  />
                </span>
              )}
              {otsikko}
            </header>
            {kaveri && <p className="v3-kaveri">{kaveri}</p>}
          </div>
          <div className="v3-oikea">
            <form className="kr3-visa-kortti v3-avaus" action={quiz.challengePath} aria-labelledby="v3-q">
              <input type="hidden" name="aloita" value="1" />
              {quiz.isSankari && <input type="hidden" name="paivan_visa" value="1" />}
              {q.id && <input type="hidden" name="k" value={q.id} />}
              {quiz.haaste && <input type="hidden" name="tulos" value={`${quiz.haaste.oikein}-${quiz.haaste.kysymyksia}`} />}
              <div className="kr3-askeleet" aria-hidden="true">{quiz.questions.map((x, i) => <i key={x.id ?? i} data-on={i === 0 || undefined} />)}</div>
              <h2 id="v3-q" className="kr3-kysymys">{katkoKysymys(q.question)}</h2>
              <div className="kr3-vaihtoehdot" role="group" aria-label="Vastausvaihtoehdot">
                {q.options.map((o, i) => (
                  <button key={o} type="submit" name="valinta" value={i + 1} className="kr3-vaihtoehto" onClick={(e) => { e.preventDefault(); vastaa(i); }}>
                    <span>{katko(o)}</span>
                  </button>
                ))}
              </div>
            </form>
          </div>
        </div>
        {v.samasta && <Samasta d={v.samasta} paikka="alku" />}
        {v.sisar && <Sisar d={v.sisar} paikka="alku" />}
        <Ajankohtaista visaId={quiz.id} polku={quiz.challengePath ?? null} paikka="alku" pois={samastaPelit} riveja={v.tanaanRiveja} />
        <Suosittelee paikka="alku" pois={samastaPelit} />
        <Aiheet paikka="alku" oma={v.kokoelmaHref} />
      </main>
    </PelattuTila>
  );
}
