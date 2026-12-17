"use client";
// TULOSNÄKYMÄ 1.2 (Suositukset 1.2, Heikki 15.12.2026; toimeksianto "Näkymä" 1–5). Vain pilottikokoelmat
// (Juhlat ja pyhät, Luonto, Suomen kaupungit); muut visat käyttävät TulosNakyma-komponenttia ennallaan.
//
//   tulos (luku, pisteet) → onnistumiset ✓/✕ (avaa vastausten tarkistuksen) → pienet toiminnot (Pelaa uudelleen, Jaa visa,
//   paluu kokoelmaan) | pääsuositus (seuraavan visan 1. kysymys) → alempana enintään kolme täsmäsuositusta.
// Puhelimessa allekkain, ≥ 1024 tulos ja pääsuositus vierekkäin, täsmäsuositukset koko leveydeltä.
// Ei automaattisia kehuja. Pitkissä visoissa (> 15 kysymystä) onnistumiset tiivistetään lukuina.
// Jaa visa avaa jakoikkunan (JakoIkkuna): oletuksena nimi + linkki, tulos vain pyynnöstä.
import { useRef, useState } from "react";
import JakoIkkuna from "@/components/tn20/jako/JakoIkkuna";
import type { Jakokanava } from "@/components/tn20/jako/Jakoalue";
import type { Suositukset } from "@/lib/seuraavaksi/tyypit";
import { MuutSuositukset, PaaSuositus, useNakymaId, useSuositukset, useSuositusMittaus } from "@/components/tn20/suositukset/Suositukset";
import type { TulosVastaus } from "./TulosNakyma";
import "@/app/(tn20)/tulosnakyma.css";
import "@/components/tn20/suositukset/suositukset.css";

const TIIVIS = 15;

export default function TulosNakyma12(p: {
  right: number;
  total: number;
  score: number;
  haaste?: { oikein: number; kysymyksia: number } | null;
  vastaukset: TulosVastaus[];
  avaaVastaukset: (i: number, el: HTMLElement) => void;
  jako: { nimi: string; kuva: string | null; tuloslause: string; url: string | null; tulosUrl: string | null; onJaettu?: (k: Jakokanava) => void | Promise<unknown> };
  pelaaUudelleen: (() => void) | null;
  kokoelma: { href: string; teksti: string };
  lisaLinkki?: { href: string; teksti: string } | null;
  suositukset: Suositukset;
  lahtoId: string;
}) {
  const [jakoAuki, setJakoAuki] = useState(false);
  const jakoNappi = useRef<HTMLButtonElement>(null);
  const juuri = useRef<HTMLDivElement>(null);
  const nakymaId = useNakymaId();
  const valitut = useSuositukset(p.suositukset, p.lahtoId);
  const yhteiset = { d: p.suositukset, nakymaId, valitut };
  const nahdyt = useSuositusMittaus(juuri, yhteiset);

  const vaarin = p.vastaukset.filter((v) => v === "bad").length;
  const ohi = p.vastaukset.filter((v) => v !== "ok" && v !== "bad").length;
  const ensimmainenVaarin = Math.max(0, p.vastaukset.findIndex((v) => v === "bad"));
  const h = p.haaste;
  const tuomio = h ? (p.right > h.oikein ? "voitto" : p.right < h.oikein ? "havio" : "tasan") : null;

  return (
    <div ref={juuri} className="tn-tulos sks-tulos" data-haaste={h ? "1" : undefined}>
      <div className="sks-tulos-vasen">
        <section className="tn-tulos-tulos" aria-labelledby="tn-tulos-h">
          {h ? (
            <>
              <div className="tn-tulos-vs">
                <div>
                  <span className="tn-tulos-pikku">Sinä</span>
                  <span className="tn-tulos-luku" aria-hidden="true"><b>{p.right}</b><i>/{p.total}</i></span>
                </div>
                <div className="tn-tulos-kaveri">
                  <span className="tn-tulos-pikku">Kaverisi</span>
                  <span className="tn-tulos-luku tn-tulos-luku--pieni" aria-hidden="true">{h.oikein}/{h.kysymyksia}</span>
                </div>
              </div>
              <span className="tn-sr">Sinä {p.right}/{p.total}, kaverisi {h.oikein}/{h.kysymyksia}.</span>
              <h1 id="tn-tulos-h" className="tn-tulos-tuomio" data-tuomio={tuomio}>
                {tuomio === "voitto" ? "Voitit kaverisi" : tuomio === "havio" ? "Kaverisi voitti" : "Tasapeli"}
              </h1>
            </>
          ) : (
            <div className="tn-tulos-rivi">
              <span className="tn-tulos-luku" aria-hidden="true"><b>{p.right}</b><i>/{p.total}</i></span>
              <div className="tn-tulos-taso">
                <h1 id="tn-tulos-h" className="tn-sr">{p.right}/{p.total} oikein</h1>
                <span className="tn-tulos-pisteet">{p.score} pistettä</span>
              </div>
            </div>
          )}
          {p.lisaLinkki && (
            <a className="tn-tulos-lisa" href={p.lisaLinkki.href}>
              {p.lisaLinkki.teksti} <span aria-hidden="true">→</span>
            </a>
          )}
        </section>

        {/* Onnistumiset symbolein ja värein; koko laatikko avaa vastausten tarkistuksen (virhesuodatin tarkistuksessa). */}
        <button
          type="button"
          className="tn-tulos-vastaukset"
          onClick={(e) => p.avaaVastaukset(ensimmainenVaarin, e.currentTarget)}
          aria-label={`Vastauksesi: ${p.right} oikein, ${vaarin} väärin${ohi ? `, ${ohi} ohitettu` : ""}. Tarkista vastaukset`}
        >
          <span className="tn-tulos-vastaukset-yla">
            <span className="tn-tulos-nayta">Tarkista vastaukset <span aria-hidden="true">▾</span></span>
          </span>
          {p.total > TIIVIS ? (
            <span className="sks-tiivis" aria-hidden="true">
              <span className="sks-tiivis-luku" data-tila="ok">✓ {p.right}</span>
              <span className="sks-tiivis-luku" data-tila="bad">✕ {vaarin}</span>
              {ohi ? <span className="sks-tiivis-luku" data-tila="ohi">– {ohi}</span> : null}
            </span>
          ) : (
            <span className="tn-tulos-ruudut" aria-hidden="true">
              {p.vastaukset.map((v, i) => (
                <span key={i} className="tn-tulos-ruutu" data-tila={v === "ok" ? "ok" : v === "bad" ? "bad" : "ohi"}>
                  {v === "ok" ? "✓" : v === "bad" ? "✕" : "–"}
                </span>
              ))}
            </span>
          )}
        </button>

        <div className="sks-toiminnot">
          {p.pelaaUudelleen && (
            <button type="button" className="sks-toiminto" onClick={p.pelaaUudelleen}>
              <span aria-hidden="true">↻</span> Pelaa uudelleen
            </button>
          )}
          <button ref={jakoNappi} type="button" className="sks-toiminto" onClick={() => setJakoAuki(true)} aria-haspopup="dialog">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" /></svg>
            Jaa visa
          </button>
          <a className="sks-toiminto" href={p.kokoelma.href}>
            {p.kokoelma.teksti} <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      <div className="sks-tulos-oikea">
        <PaaSuositus p={yhteiset} nahdyt={nahdyt} />
      </div>

      <div className="sks-tulos-ala">
        <MuutSuositukset p={yhteiset} nahdyt={nahdyt} />
      </div>

      <JakoIkkuna
        auki={jakoAuki}
        sulje={() => { setJakoAuki(false); jakoNappi.current?.focus(); }}
        nimi={p.jako.nimi}
        kuva={p.jako.kuva}
        tuloslause={p.jako.tuloslause}
        url={p.jako.url}
        tulosUrl={p.jako.tulosUrl}
        onJaettu={p.jako.onJaettu}
      />
    </div>
  );
}
