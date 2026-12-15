"use client";
// JÄRJESTÄ — rivin tarkistus. PELINÄKYMÄ 1.5 (Heikki 15.12.2026): sama lauta kuin järjestäessä (Korjausrivi). Rivit
// pysyvät pelaajan järjestyksessä; jokainen rivi saa arvon ja tilan sanoin ("Oikea paikka" / "Kuuluu paikalle N.").
// Paljastus on nopea hallittu sarja rivi kerrallaan, sen jälkeen palaute "3 / 5 oikealla paikalla" Katso tulos -napin
// vieressä (mobiilissa alareunaan tarttuva), listaa ei toisteta. Rivi on Järjestässä koko peli, joten jatko vie
// nykyiseen loppuosaan (Seuraava rivi, jako, Uusi kierros) eikä suoraan seuraavaan riviin (Heikki 15.12.2026: "ei
// ollut mitään lopetusta"). Nappi poistuu, kun loppuosa on näkyvissä. Ajastimet vain paljastavat kortit, eivät koskaan vaihda näkymää (LIVE-QA 16.9.2026).
// prefers-reduced-motion: sama lopputulos ilman porrastusta.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RankingCard, type RankingCardState } from "./RankingCard";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { PeliAlue, PeliMedia, PeliKysymys, PeliPalaute } from "@/components/tn20/peli15/Peli15";
import type { RiviLauta } from "@/components/tn20/jarjesta/Korjausrivi";

export type RevealItem = {
  id: string;
  name: string;
  image_url: string | null;
  hideThumb?: boolean;
  tunnus?: boolean;
  /** Pelaajan asettama paikka (1-pohjainen): tässä järjestyksessä kortit pysyvät koko paljastuksen ajan. */
  placedPosition: number;
  /** Oikea paikka (1-pohjainen), tasatuloksissa lähin. */
  correctPosition: number;
  /** Arvo oikealla ("1917", "1 317 m"). */
  valueLabel: string;
};

const STAGGER_MS = 90;
const BASE_DELAY_MS = 220;

/** Montako riviä on paljastettu: rivi kerrallaan, kun `kaynnissa` on tosi. Sama sarja pelissä ja hubin rivillä. */
export function useRiviPaljastus(total: number, kaynnissa: unknown) {
  const reducedMotion = usePrefersReducedMotion();
  const [revealedCount, setRevealedCount] = useState(0);
  useEffect(() => {
    setRevealedCount(0);
    if (!kaynnissa) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (reducedMotion) {
      timers.push(setTimeout(() => setRevealedCount(total), 200));
    } else {
      for (let i = 0; i < total; i++) {
        timers.push(setTimeout(() => setRevealedCount((c) => Math.max(c, i + 1)), BASE_DELAY_MS + i * STAGGER_MS));
      }
    }
    return () => timers.forEach(clearTimeout);
  }, [total, kaynnissa, reducedMotion]);
  return revealedCount;
}

export function RevealSequencer({
  items,
  lauta,
  jatko,
  alaviite,
}: {
  items: RevealItem[];
  lauta: RiviLauta;
  /** Jako ja muut lopputoiminnot: näkyvät palautteen alla, kun kaikki on paljastettu. */
  jatko: ReactNode;
  alaviite?: ReactNode;
}) {
  const ordered = [...items].sort((a, b) => a.placedPosition - b.placedPosition);
  const total = ordered.length;
  const revealedCount = useRiviPaljastus(total, items);
  const allRevealed = total > 0 && revealedCount >= total;
  const oikein = ordered.filter((k) => k.placedPosition === k.correctPosition).length;
  const otsikkoRef = useRef<HTMLHeadingElement>(null);
  const loppuRef = useRef<HTMLDivElement>(null);
  const [loppuNakyy, setLoppuNakyy] = useState(false);

  // Katso tulos -nappi vain niin kauan kuin loppuosa (jako, Seuraava rivi, Uusi kierros) on ruudun alapuolella.
  useEffect(() => {
    const el = loppuRef.current;
    if (!allRevealed || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setLoppuNakyy(true); }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [allRevealed]);
  useEffect(() => setLoppuNakyy(false), [items]);

  function katsoTulos() {
    const el = loppuRef.current;
    if (!el) return;
    const vahennetty = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: vahennetty ? "auto" : "smooth", block: "start" });
    setLoppuNakyy(true);
    el.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  }

  // Lukitse rivi -nappi poistui: fokus laudan otsikkoon, ettei se katoa sivun alkuun (näppäimistö, ruudunlukija).
  useEffect(() => {
    otsikkoRef.current?.focus({ preventScroll: true });
  }, [items]);

  return (
    <PeliAlue laji="rivi">
      <div className="tg-grid">
        <PeliMedia kuva={lauta.kuva ?? null} otsikko={lauta.aihe} />
        <section className="tg-tehtava">
          <PeliKysymys ref={otsikkoRef} avain={lauta.lause}>{lauta.lause}</PeliKysymys>
          <span className="tg-raja"><span aria-hidden="true">↑ </span>{lauta.ylin}</span>
          <div className="tg-rivit">
            {ordered.map((item, i) => {
              const isRevealed = i < revealedCount;
              const ok = item.placedPosition === item.correctPosition;
              const state: RankingCardState = isRevealed ? (ok ? "correct" : "wrong") : "idle";
              return (
                <div key={item.id} className={isRevealed ? undefined : "tg-rivi-odottaa"}>
                  <RankingCard
                    person={{ id: item.id, name: item.name, role: "", image_url: item.image_url, hideThumb: item.hideThumb, tunnus: item.tunnus }}
                    position={item.placedPosition}
                    state={state}
                    note={isRevealed ? (ok ? "Oikea paikka" : `Kuuluu paikalle ${item.correctPosition}.`) : null}
                    value={isRevealed ? item.valueLabel : null}
                    readOnly
                  />
                </div>
              );
            })}
          </div>
          {lauta.alin && <span className="tg-raja tg-raja--ala"><span aria-hidden="true">↓ </span>{lauta.alin}</span>}
          {allRevealed ? (
            <PeliPalaute
              tulos={oikein === total ? "ok" : oikein === 0 ? "bad" : "osa"}
              otsikko={`${oikein} / ${total}`}
              lisa="oikealla paikalla"
              jatko={loppuNakyy ? undefined : (
                <button type="button" className="tg-jatko tn-cta-lime" onClick={katsoTulos}>
                  Katso tulos <span aria-hidden="true">↓</span>
                </button>
              )}
            />
          ) : null}
          <p className="tg-sr" aria-live="polite">{allRevealed ? `${oikein} / ${total} oikealla paikalla.` : ""}</p>
          {allRevealed && (
            <div className="tg-lopputoiminnot" ref={loppuRef} style={{ scrollMarginTop: 12 }}>
              {jatko}
              {alaviite && <p className="jr-alaviite">{alaviite}</p>}
            </div>
          )}
        </section>
      </div>
    </PeliAlue>
  );
}
