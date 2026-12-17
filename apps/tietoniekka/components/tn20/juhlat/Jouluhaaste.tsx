"use client";
// JOULUN HAASTE (Heikki 14.12.2026): "3/17" ja pisterivi herossa. Kohteet tulevat palvelimelta (visat, joulupelit, perhevisa),
// pelattu-tieto tästä selaimesta (lib/pelatutPelit.ts). Sama komponentti täyttää "Joulun visat" -otsikon laskurin
// ([data-haaste-visat]) ja merkitsee pelatut visakortit (data-pelattu), joissa ✓ on valmiina piilossa.
import { useEffect, useState } from "react";
import { PELATTU_TAPAHTUMA, luePelatut } from "@/lib/pelatutPelit";

/** Kohde on pelattu, kun jokin sen avaimista on muistissa. */
export default function Jouluhaaste({ kohteet, visat }: { kohteet: string[][]; visat: string[] }) {
  const [pelattu, setPelattu] = useState(0);
  useEffect(() => {
    const paivita = () => {
      const p = luePelatut();
      setPelattu(kohteet.filter((avaimet) => avaimet.some((a) => p.has(a))).length);
      document.querySelectorAll<HTMLElement>("[data-haaste-visat]").forEach((e) => {
        e.textContent = `${visat.filter((id) => p.has(id)).length}/${visat.length} pelattu`;
      });
      document.querySelectorAll<HTMLElement>("[data-visa-id]").forEach((e) => e.toggleAttribute("data-pelattu", p.has(e.dataset.visaId ?? "")));
    };
    const nakyviin = () => { if (document.visibilityState === "visible") paivita(); };
    paivita();
    window.addEventListener(PELATTU_TAPAHTUMA, paivita);
    window.addEventListener("storage", paivita);
    window.addEventListener("pageshow", paivita);
    document.addEventListener("visibilitychange", nakyviin);
    return () => {
      window.removeEventListener(PELATTU_TAPAHTUMA, paivita);
      window.removeEventListener("storage", paivita);
      window.removeEventListener("pageshow", paivita);
      document.removeEventListener("visibilitychange", nakyviin);
    };
  }, [kohteet, visat]);

  const n = kohteet.length;
  return (
    <div className="jv-haaste" role="img" aria-label={`Joulun haaste: pelattu ${pelattu}/${n}`}>
      <span className="jv-haaste-rivi"><b>Joulun haaste</b><span>{pelattu}/{n}</span></span>
      <span className="jv-haaste-pisteet">{kohteet.map((_, i) => <i key={i} data-taysi={i < pelattu || undefined} />)}</span>
    </div>
  );
}
