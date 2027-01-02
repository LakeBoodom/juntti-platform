"use client";
// VISASIVU 3: näkymä tuloksen jälkeen (Heikki 25.12.2026). Tulos ja taso, vastausrivi ja toiminnot, seuraavan visan
// ensimmäinen kysymys heti vastattavana (näkymän ainoa lime-kehys), oman kokoelman banneri, Kokeile heti, Ajankohtaista nyt ja
// Lisää pelattavaa (järjestys Heikki 1.1.2027).
import { useRef, type CSSProperties } from "react";
import type { GameQuiz } from "@/app/(tn20)/peli/GameClient";
import TopBar from "@/components/tn20/TopBar";
import { PaaSuositus, useNakymaId, useSuositukset, useSuositusMittaus } from "@/components/tn20/suositukset/Suositukset";
import JaaVisa, { type VisanJako } from "@/components/tn20/tulos/JaaVisa";
import type { TulosVastaus } from "@/components/tn20/jatko/Vastausruudut";
import { PAIKKA, type Suositukset } from "@/lib/seuraavaksi/tyypit";
import type { Visa3 } from "@/lib/visa3/tyypit";
import { PelattuTila } from "../runko3/Pelattu";
import { Aiheet, Ajankohtaista } from "./JaettuLohko";
import { KokeileHeti, Kokoelma } from "./TuloksenNostot";
import "../runko3/runko3.css";
import "./visa3.css";

const TYHJA: Suositukset = { pilotti: "yleinen", kokoelma: "", versio: "tulos-1.2", paa: [], lisaa: [], toimitus: [], suosittu: [], valinta: null, suosioJakso: null, lahde: "" };
const NIMET = { ok: "oikein", bad: "väärin", skipped: "ohitettu" } as const;

function Seuraava({ d, lahtoId, nakymaId, valitut }: { d: Suositukset; lahtoId: string; nakymaId: string; valitut: ReturnType<typeof useSuositukset> }) {
  const juuri = useRef<HTMLDivElement>(null);
  /* Vain pääsuositus näkyy tässä näkymässä, joten vain se mitataan. */
  const p = { d, nakymaId, valitut };
  const nahdyt = useSuositusMittaus(juuri, p);
  return <div ref={juuri} className="v3-seuraava" data-tn-entry="tulos:seuraava" data-lahto={lahtoId}><PaaSuositus p={p} nahdyt={nahdyt} muoto="v3" /></div>;
}

export default function Tulos({ quiz, v, vari, right, total, taso, vastaukset, avaaVastaukset, jako }: {
  quiz: GameQuiz;
  v: Visa3; vari: string;
  right: number;
  total: number;
  /** Tasonimi tai visan oma fanitaso. */
  taso: string;
  vastaukset: TulosVastaus[];
  avaaVastaukset: (i: number, el: HTMLElement) => void;
  jako: VisanJako;
}) {
  const h = quiz.haaste ?? null;
  const nakymaId = useNakymaId();
  const kaikki = useSuositukset(quiz.suositukset ?? TYHJA, quiz.id);
  const valitut = kaikki.filter((x) => x.paikka === PAIKKA.paa);
  const ensimmainenVaarin = Math.max(0, vastaukset.findIndex((x) => x === "bad"));
  const nakyma = { nakymaId, d: quiz.suositukset ?? TYHJA };
  /* Sama visa näkyy vain kerran: seuraavan visan kysymys ei ole bannerissa eikä Ajankohtaista nyt -osiossa. */
  const seuraava = valitut.flatMap(({ e }) => [e.id, e.href, e.visaPolku].filter((x): x is string => !!x));
  return (
    <PelattuTila>
      <TopBar pakota />
      <main className="kr3 v3" data-vaihe="tulos" style={{ "--kr3-k": vari } as CSSProperties}>
        <div className="v3-palstat">
          <div className="v3-vasen">
            <section className="v3-tulos" aria-labelledby="v3-tulos-h">
              <h1 id="v3-tulos-h" className="kr3-sr">{quiz.title}: {right}/{total} oikein</h1>
              <p className="v3-tulos-rivi">
                <b aria-hidden="true">{right}/{total}</b>
                <span>{h ? (right > h.oikein ? "Voitit kaverisi" : right < h.oikein ? "Kaverisi voitti" : "Tasapeli") : taso}</span>
              </p>
              {h && <p className="v3-tulos-kaveri">Kaverisi sai {h.oikein}/{h.kysymyksia}</p>}
              <ol className="v3-vastaukset" aria-label="Vastauksesi">
                {vastaukset.map((x, i) => (
                  <li key={i} data-tila={x ?? "skipped"}>
                    <span aria-hidden="true">{x === "ok" ? "✓" : x === "bad" ? "✕" : "–"}</span>
                    <span className="kr3-sr">{NIMET[x ?? "skipped"]}</span>
                  </li>
                ))}
              </ol>
              <div className="sks-toiminnot v3-toiminnot">
                <button type="button" className="sks-toiminto" onClick={(e) => avaaVastaukset(ensimmainenVaarin, e.currentTarget)}>Katso vastaukset</button>
                <JaaVisa jako={jako} />
              </div>
            </section>
          </div>
          <div className="v3-oikea">
            {quiz.suositukset && <Seuraava d={quiz.suositukset} lahtoId={quiz.id} nakymaId={nakymaId} valitut={valitut} />}
          </div>
        </div>
        {v.tulos && <Kokoelma b={v.tulos.banneri} linkki={v.tulos.linkki} pois={seuraava} nakyma={nakyma} />}
        <KokeileHeti pelit={v.tulos?.pelit ?? []} omat={v.tulos?.omat ?? []} oma={v.kokoelmaHref} nakyma={nakyma} />
        <Ajankohtaista visaId={quiz.id} polku={quiz.challengePath ?? null} paikka="tulos" poisVisat={seuraava} riveja={v.tanaanRiveja} />
        <Aiheet paikka="tulos" oma={v.kokoelmaHref} />
      </main>
    </PelattuTila>
  );
}
