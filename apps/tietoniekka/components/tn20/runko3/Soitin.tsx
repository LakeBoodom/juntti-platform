"use client";
// KOKOELMARUNKO 3 — äänikysymyksen soitin (aalto 3, Heikki 25.12.2026). Ääni alkaa vain napautuksesta. Tilat: ei vielä
// soitettu, soi, tauolla ja soitettu. Jos ääni ei ala soida (selain estää, tiedosto puuttuu tai lataus jää jumiin),
// onVirhe vaihtaa kysymyksen kuvakysymykseksi. Soitto loppuu, kun kysymys vaihtuu.
import { useEffect, useRef, useState } from "react";

const PALKIT = [8, 14, 22, 12, 26, 30, 18, 10, 24, 28, 16, 8, 20, 30, 22, 12, 26, 16, 8, 18, 24, 12, 6, 16];
/** Näin kauan odotetaan, että ääni alkaa tai jatkuu. */
const ODOTUS_MS = 6000;
const KUVAKE = { soita: "M7 4l13 8-13 8z", tauko: "M6 4h4v16H6zM14 4h4v16h-4z" };

type Tila = "alku" | "soi" | "tauolla" | "soitettu";
const NIMI: Record<Tila, string> = { alku: "Kuuntele ääni", soi: "Pysäytä ääni", tauolla: "Jatka ääntä", soitettu: "Kuuntele uudelleen" };
const aika = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function Soitin({ src, kesto, onVirhe }: { src: string; kesto: number | null; onVirhe: () => void }) {
  const [tila, setTila] = useState<Tila>("alku");
  const [kohta, setKohta] = useState(0);
  const soitin = useRef<HTMLAudioElement | null>(null);
  const odotus = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const lopeta = () => {
    clearTimeout(odotus.current);
    const a = soitin.current;
    soitin.current = null;
    a?.pause();
  };
  useEffect(() => lopeta, []);

  const luo = () => {
    const a = new Audio(src);
    /* Tapahtumat vain nykyisestä äänestä: lopetettu soitin ei saa enää vaihtaa tilaa. */
    const kun = (nimi: string, f: () => void) => a.addEventListener(nimi, () => { if (soitin.current === a) f(); });
    kun("playing", () => { clearTimeout(odotus.current); setTila("soi"); });
    kun("timeupdate", () => { clearTimeout(odotus.current); setKohta(a.currentTime); });
    kun("pause", () => { if (!a.ended) setTila("tauolla"); });
    kun("ended", () => { setTila("soitettu"); setKohta(0); });
    kun("error", virhe);
    return a;
  };
  const virhe = () => { lopeta(); onVirhe(); };

  const napauta = () => {
    if (tila === "soi") return soitin.current?.pause();
    const a = (soitin.current ??= luo());
    clearTimeout(odotus.current);
    odotus.current = setTimeout(virhe, ODOTUS_MS);
    setTila("soi");
    /* AbortError = pelaaja ehti pysäyttää ennen kuin ääni alkoi. Se ei ole virhe. */
    a.play().catch((e: unknown) => {
      if (soitin.current !== a) return;
      if (e instanceof DOMException && e.name === "AbortError") return clearTimeout(odotus.current);
      virhe();
    });
  };

  const soitettuja = kesto && tila !== "soitettu" ? Math.round((kohta / kesto) * PALKIT.length) : 0;
  const kello = tila === "soi" || tila === "tauolla" ? kohta : kesto;
  return (
    <div className="kr3-soitin">
      <button type="button" className="kr3-soita" aria-label={NIMI[tila]} onClick={napauta}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          {tila === "soitettu"
            ? <path d="M4 4v6h6M4.6 10a8 8 0 1 1-.5 4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            : <path d={tila === "soi" ? KUVAKE.tauko : KUVAKE.soita} />}
        </svg>
      </button>
      <span className="kr3-aalto" data-tila={tila} aria-hidden="true">
        {PALKIT.map((h, i) => <i key={i} style={{ height: h }} data-on={i < soitettuja || undefined} />)}
      </span>
      {kello != null && <span className="kr3-aika" aria-hidden="true">{aika(kello)}</span>}
    </div>
  );
}
