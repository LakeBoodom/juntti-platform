"use client";
// PÄIVÄN VISA 2.0 — Putki-palkki kannessa nimiön alla (CD Putki.dc.html, Heikki hyväksyi tekstit 9.12.2026).
// Kolme tilaa: uusi (ei putkea), palaava (putki voimassa, tänään pelaamatta), pelattu (tänään pelattu).
// Oikealla kuluvan viikon 7 päivää (ma–su): putken päivät täytettyinä, tämä päivä korostettuna. Putki luetaan
// samasta lähteestä kuin ylätunnisteen Putki-nappi (lib/tanaan/tallennus.ts luePutki).
import type { Putki as PutkiData } from "@/lib/tanaan/tallennus";
import "./putki.css";

const PAIVAT = ["ma", "ti", "ke", "to", "pe", "la", "su"];

/** "YYYY-MM-DD" paikallisena päivänä (UTC-keskiyö laskentaa varten). */
const paiva = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const VRK = 86_400_000;

export default function Putki({ putki }: { putki: PutkiData }) {
  const pelattu = putki.viimeisin === putki.tanaan;
  const tila = putki.pituus === 0 ? "uusi" : pelattu ? "pelattu" : "palaava";
  const t = paiva(putki.tanaan);
  const vp = (new Date(t).getUTCDay() + 6) % 7; // ma = 0
  const alku = putki.viimeisin ? paiva(putki.viimeisin) - (putki.pituus - 1) * VRK : Infinity;
  const loppu = putki.viimeisin ? paiva(putki.viimeisin) : -Infinity;
  const viikko = PAIVAT.map((l, i) => {
    const d = t + (i - vp) * VRK;
    return { l, tanaan: i === vp, tayttyy: d >= alku && d <= loppu };
  });
  const [h, s] =
    tila === "uusi" ? ["Joka päivä uusi visa tästä päivästä", "Montako päivää putkeen jaksat?"]
      : tila === "pelattu" ? [`${putki.pituus} päivän putki`, "Huomenna uusi visa."]
        : [`${putki.pituus} päivän putki`, "Pelaa tänään, niin putki jatkuu."];
  return (
    <div className={`tv-pt${tila === "uusi" ? "" : " on"}`} role="group" aria-label={`${h}. ${s}`}>
      <div className="tv-pt-tx" aria-hidden="true">
        <p className="tv-pt-h">
          {tila !== "uusi" && (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z" />
            </svg>
          )}
          {h}
        </p>
        <p className="tv-pt-s">{s}</p>
      </div>
      <div className="tv-pt-wk" aria-hidden="true">
        {viikko.map((d) => (
          <div key={d.l} className="tv-pt-d">
            <span className={`tv-pt-c${d.tayttyy ? " f" : ""}${d.tanaan ? " t" : ""}`}>{d.tayttyy ? "✓" : ""}</span>
            <span className={`tv-pt-l${d.tanaan ? " t" : ""}`}>{d.l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
