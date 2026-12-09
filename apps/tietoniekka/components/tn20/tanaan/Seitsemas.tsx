"use client";
// PÄIVÄN VISA 2.0 — kysymys 7 (CD Pahkina.dc.html, toteutusbrief 9.12.2026 vaihe 2). Tumma laatikko (radius 16),
// juonto ylimpänä. Muoto: Kumpi? (kaksi korttia, ensimmäinen napautus lukitsee) tai Järjestä (napauta neljä
// järjestyksessä; napautus sijoitettuun kohteeseen tai Kumoa peruu). Ei ohitusta. Järjestä on piste vain täysin oikein.
// Vastaus tallennetaan heti lukittuessa (onVastaa), "Katso tulos" vie tulokseen (onTulos).
import { useState } from "react";
import type { Seitsemas as SeitsemasData, Vastaus7 } from "@/lib/tanaan/tyypit";

export default function Seitsemas({ data, vastaus, onVastaa, onTulos, otsikkoRef }: {
  data: SeitsemasData;
  /** Lukittu vastaus (jatkettu peli tai paluu tuloksesta). */
  vastaus: Vastaus7 | null;
  onVastaa: (v: Vastaus7) => void;
  onTulos: () => void;
  otsikkoRef?: (el: HTMLElement | null) => void;
}) {
  const p = data.peli;
  const kysymys = p.muoto === "kumpi" ? p.kysymys : p.saanto;
  return (
    <section className="tv-pk" aria-labelledby="tv-pk-h">
      <div className="tv-pk-k">
        <Merkki muoto={p.muoto} />
        <h2 id="tv-pk-h" tabIndex={-1} ref={otsikkoRef}>{data.kicker}</h2>
      </div>
      {data.juonto && <p className="tv-pk-j">{data.juonto}</p>}
      <p className="tv-pk-s" id="tv-pk-kysymys">{kysymys}</p>
      {p.muoto === "kumpi"
        ? <Kumpi data={p} vastaus={vastaus} onVastaa={onVastaa} />
        : <Jarjesta data={p} vastaus={vastaus} onVastaa={onVastaa} />}
      {vastaus && (
        <div className="tv-pk-act">
          <button type="button" className="tv-cta" onClick={onTulos}>Katso tulos <Nuoli /></button>
        </div>
      )}
    </section>
  );
}

type KumpiData = Extract<SeitsemasData["peli"], { muoto: "kumpi" }>;
type JarjestaData = Extract<SeitsemasData["peli"], { muoto: "jarjesta" }>;

function Kumpi({ data, vastaus, onVastaa }: { data: KumpiData; vastaus: Vastaus7 | null; onVastaa: (v: Vastaus7) => void }) {
  // Animaatio vain juuri lukitulle vastaukselle (ei jatketulle pelille).
  const [tuore, setTuore] = useState(false);
  const valinta = vastaus?.valinta[0] ?? null;
  const auki = valinta != null;
  return (
    <>
      <div className="tv-pk-kp" role="group" aria-labelledby="tv-pk-kysymys">
        {[data.a, data.b].map((o, i) => {
          const oikea = i === data.oikea;
          const cls = !auki ? "" : oikea ? "ok" : i === valinta ? "no" : "";
          const merkki = !auki ? "" : oikea ? "✓" : i === valinta ? "✗" : "";
          return (
            <button
              key={i}
              type="button"
              className={`tv-pk-kc ${cls}${tuore ? "" : " still"}`}
              aria-disabled={auki || undefined}
              aria-label={o.teksti + (auki ? `, ${o.arvo}${oikea ? ", oikea" : ""}${i === valinta ? ", valintasi" : ""}` : "")}
              onClick={() => { if (auki) return; setTuore(true); onVastaa({ ok: i === data.oikea, valinta: [i] }); }}
            >
              <span className="tv-pk-kn">{o.teksti}</span>
              <span className="tv-pk-kv">{auki ? o.arvo : ""}</span>
              <span className="tv-pk-m" aria-hidden="true">{merkki}</span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {auki && <p className="tv-pk-res">{vastaus!.ok ? "✓ Oikein" : "✗ Ei tällä kertaa"}</p>}
      </div>
    </>
  );
}

function Jarjesta({ data, vastaus, onVastaa }: { data: JarjestaData; vastaus: Vastaus7 | null; onVastaa: (v: Vastaus7) => void }) {
  const [napit, setNapit] = useState<number[]>([]);
  const taps = vastaus ? vastaus.valinta : napit;
  const valmis = !!vastaus;
  const k = data.kohteet;
  const oikeat = [...k].sort((a, b) => a.sija - b.sija);

  function napauta(i: number) {
    if (valmis) return;
    const pos = napit.indexOf(i);
    const uusi = pos >= 0 ? napit.slice(0, pos) : [...napit, i];
    setNapit(uusi);
    if (uusi.length === k.length) onVastaa({ ok: uusi.every((idx, s) => k[idx].sija === s + 1), valinta: uusi });
  }

  return (
    <>
      <div className="tv-pk-list" role="group" aria-labelledby="tv-pk-kysymys">
        {k.map((it, i) => {
          const pos = taps.indexOf(i);
          const on = pos >= 0;
          const oikein = valmis && it.sija === pos + 1;
          const cls = valmis ? (oikein ? "ok" : "no") : on ? "sel" : "";
          return (
            <button
              key={i}
              type="button"
              className={`tv-pk-c ${cls}`}
              aria-disabled={valmis || undefined}
              aria-label={it.teksti + (on ? `, sija ${pos + 1}` : "") + (valmis ? `, ${it.arvo}${oikein ? ", oikein" : `, oikea sija ${it.sija}`}` : "")}
              onClick={() => napauta(i)}
            >
              <span className={`tv-pk-b${on ? " on" : ""}`} aria-hidden="true">{on ? pos + 1 : ""}</span>
              <span className="tv-pk-ct">{it.teksti}</span>
              <span className="tv-pk-v" aria-hidden="true">
                {valmis && <span className="tv-pk-val">{it.arvo}</span>}
                {valmis && <span className="tv-pk-h">{oikein ? `✓ ${it.sija}.` : `✗ oikea ${it.sija}.`}</span>}
              </span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {valmis && (
          <p className="tv-pk-res">
            {vastaus!.ok ? "✓ Oikea järjestys" : "✗ Järjestys meni ristiin"}
            {!vastaus!.ok && <small>Oikein: {oikeat.map((o) => o.teksti).join(" → ")}</small>}
          </p>
        )}
      </div>
      {!valmis && (
        <div className="tv-pk-act">
          <button type="button" className="tv-pk-sec" aria-disabled={napit.length === 0 || undefined} onClick={() => setNapit((n) => n.slice(0, -1))}>
            Kumoa
          </button>
        </div>
      )}
    </>
  );
}

function Merkki({ muoto }: { muoto: "kumpi" | "jarjesta" }) {
  return muoto === "kumpi" ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4v16M17 4v16M3 8l4-4 4 4M13 16l4 4 4-4" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M10 6h10M10 12h10M10 18h10M4 6h1M4 12h1M4 18h1" />
    </svg>
  );
}

export function Nuoli() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
