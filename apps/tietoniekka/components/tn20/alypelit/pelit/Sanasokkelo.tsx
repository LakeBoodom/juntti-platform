"use client";
// SANASOKKELO (02-PELIT, proto 1.4 maze/): neljä saraketta, helppo 4×4, keskivaikea 4×5, vaikea 4×6. Lähtö valmiina.
// Eteneminen viereiseen ruutuun pysty- tai vaakasuunnassa niin, että peräkkäiset sanat muodostavat yhdyssanan. Ei
// diagonaalia eikä ruudun uudelleenkäyttöä. Napautus ja sormella vetäminen, aiempaan kohtaan paluu, peruminen, vihje ja
// näppäimistö (nuolinäppäimet siirtävät fokusta, Enter/välilyönti valitsee). Kelpoisuus tulee sanastosta: kaikki
// sanaston mukaiset reitit hyväksytään. Puuttuvaa sanaa ei väitetä vääräksi suomeksi ("ei ole pelin sanastossa").
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Tehtava } from "@/lib/alypelit/paiva";
import { yhdyssana } from "@/lib/alypelit/sisalto/sanasto";
import { Palaute, Tila, useAlku, type LautaProps } from "./yhteiset";

type T = Extract<Tehtava, { peli: "sanasokkelo" }>;
const SARAKKEET = 4;
const iso = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const vierekkain = (a: number, b: number) => Math.abs((a % SARAKKEET) - (b % SARAKKEET)) + Math.abs(Math.floor(a / SARAKKEET) - Math.floor(b / SARAKKEET)) === 1;

export default function Sanasokkelo({ t, onAloitus, onValmis, alku }: LautaProps<T>) {
  const s = t.sokkelo;
  const sanat = s.sanat;
  const helppo = s.taso === "helppo";
  const [polku, setPolku] = useState<number[]>([0]);
  const [virhe, setVirhe] = useState(-1);
  const [vihje, setVihje] = useState(-1);
  const [viesti, setViesti] = useState<{ teksti: string; laji: "" | "ok" | "ei" }>({
    teksti: helppo ? "Jatka vihreästä sanasta. Saat palautteen heti." : "Rakenna reitti ja tarkista se itse. Saat kokeilla rauhassa.",
    laji: "",
  });
  const [valmis, setValmis] = useState(false);
  const [vihjeita, setVihjeita] = useState(0);
  const [tarkistuksia, setTarkistuksia] = useState(0);
  const aloitettu = useRef(false);
  const lauta = useRef<HTMLDivElement>(null);
  const [viivat, setViivat] = useState<string[]>([]);
  const veto = useRef<{ id: number; viimeinen: number } | null>(null);

  const kelpaa = useCallback((a: number, b: number) => yhdyssana(sanat[a], sanat[b]), [sanat]);
  const pari = (a: number, b: number) => iso(sanat[a] + sanat[b]);
  const ensimmainenVirhe = (p: number[]) => p.findIndex((v, i) => i > 0 && !kelpaa(p[i - 1], v));

  /** Syvyyshaku sanaston mukaan: jatkuuko polku maaliin? */
  const ratkaise = useCallback((p: number[]): number[] | null => {
    if (ensimmainenVirhe(p) >= 0) return null;
    const n = p[p.length - 1];
    if (n === s.maali) return p;
    for (const k of [n + 1, n - 1, n + SARAKKEET, n - SARAKKEET]) {
      if (k >= 0 && k < sanat.length && vierekkain(n, k) && !p.includes(k) && kelpaa(n, k)) {
        const r = ratkaise([...p, k]);
        if (r) return r;
      }
    }
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kelpaa, s.maali, sanat.length]);

  function viesti_(teksti: string, laji: "" | "ok" | "ei" = "") { setViesti({ teksti, laji }); }

  function valmista(p: number[]) {
    setValmis(true); setVirhe(-1); setVihje(-1);
    viesti_(`✓ Perillä! ${p.length - 1} yhdyssanaa · vihjeitä ${vihjeita}`, "ok");
    onValmis({
      pisteet: 1, max: 1,
      ratkaisut: <p className="aly-parit">{p.slice(1).map((b, j) => pari(p[j], b)).join(" → ")}</p>,
    });
  }

  function siirto(k: number, vedolla = false) {
    if (valmis) return;
    const n = polku[polku.length - 1];
    if (n === k) return;
    const j = polku.indexOf(k);
    if (j >= 0) {
      if (vedolla && j !== polku.length - 2) return;
      setPolku(polku.slice(0, j + 1)); setVirhe(-1); setVihje(-1);
      viesti_(`Jatka sanasta ${sanat[k]}.`);
      return;
    }
    if (n === s.maali) { viesti_("Tarkista reitti tai palaa aiempaan sanaan."); return; }
    if (!vierekkain(n, k)) { if (!vedolla) viesti_("Valitse ruutu suoraan vierestä, ylhäältä tai alhaalta."); return; }
    if (virhe >= 0 && polku.includes(virhe)) { viesti_("Palaa virhettä edeltävään sanaan.", "ei"); return; }
    if (!aloitettu.current) { aloitettu.current = true; onAloitus(); }
    setVihje(-1); setVirhe(-1);
    if (helppo && !kelpaa(n, k)) {
      setVirhe(k);
      viesti_(`${pari(n, k)} ei ole pelin sanastossa. Kokeile toista suuntaa.`, "ei");
      return;
    }
    const p = [...polku, k];
    setPolku(p);
    if (helppo && k === s.maali) { valmista(p); return; }
    if (helppo && !sanat.some((_, a) => vierekkain(a, k) && kelpaa(k, a) && !p.includes(a))) {
      viesti_(`${pari(n, k)} käy, mutta reitti päättyy tähän. Palaa aiempaan sanaan.`);
      return;
    }
    viesti_(k === s.maali ? "Olet maalissa! Tarkista vielä yhdyssanat." : `${pari(n, k)}${helppo ? " ✓" : " ?"}`, helppo ? "ok" : "");
  }

  useAlku(alku, (i) => { if (sanat[i]) siirto(i); });

  function tarkista() {
    if (valmis || polku.length < 2) return;
    setTarkistuksia((x) => x + 1); setVihje(-1);
    const i = ensimmainenVirhe(polku);
    if (i >= 0) {
      setVirhe(polku[i]);
      viesti_(`${pari(polku[i - 1], polku[i])} puuttuu pelin sanastosta. Palaa sanaan ${sanat[polku[i - 1]]}.`, "ei");
      return;
    }
    if (polku[polku.length - 1] === s.maali) { valmista(polku); return; }
    viesti_("Kaikki tähänastiset parit sopivat. Löydätkö jatkon?", "ok");
  }

  function anna_vihje() {
    if (valmis) return;
    setVihjeita((x) => x + 1); setVirhe(-1);
    let p = polku.slice();
    let r: number[] | null = null;
    while (p.length && !(r = ratkaise(p))) p = p.slice(0, -1);
    if (!r) return;
    if (p.length < polku.length) {
      const k = p[p.length - 1];
      setVihje(k);
      viesti_(`Tästä ei pääse maaliin. Palaa sanaan ${sanat[k]}.`);
      return;
    }
    if (r.length === p.length) { tarkista(); return; }
    setVihje(r[p.length]);
    viesti_(`Kokeile seuraavaksi sanaa ${sanat[r[p.length]]}.`);
  }

  /* Reittiviivat ruutujen keskipisteiden välille (koriste: polku näkyy myös ruutujen väreinä ja tekstinä). */
  const piirra = useCallback(() => {
    const el = lauta.current;
    if (!el) return;
    const napit = Array.from(el.querySelectorAll<HTMLButtonElement>("button[data-k]"));
    const kp = (k: number) => { const b = napit[k]; return b ? [b.offsetLeft + b.offsetWidth / 2, b.offsetTop + b.offsetHeight / 2, b.offsetWidth, b.offsetHeight] : [0, 0, 0, 0]; };
    setViivat(polku.slice(1).map((b, j) => {
      const [x, y, w, h] = kp(polku[j]);
      const [u, v] = kp(b);
      const dx = Math.sign(u - x), dy = Math.sign(v - y);
      return `M${x + dx * (w / 2 - 2)} ${y + dy * (h / 2 - 2)}L${u - dx * (w / 2 - 2)} ${v - dy * (h / 2 - 2)}`;
    }));
  }, [polku]);
  useLayoutEffect(piirra, [piirra]);
  useEffect(() => {
    window.addEventListener("resize", piirra);
    return () => window.removeEventListener("resize", piirra);
  }, [piirra]);

  function nappain(e: React.KeyboardEvent<HTMLButtonElement>, k: number) {
    const siirrot: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -SARAKKEET, ArrowDown: SARAKKEET };
    const d = siirrot[e.key];
    if (d === undefined) return;
    const u = k + d;
    if (u < 0 || u >= sanat.length || !vierekkain(k, u)) return;
    e.preventDefault();
    lauta.current?.querySelector<HTMLButtonElement>(`button[data-k="${u}"]`)?.focus();
  }

  const n = polku[polku.length - 1];
  return (
    <div>
      <Tila vasen={`${s.taso === "helppo" ? "Helppo" : s.taso === "keskivaikea" ? "Keskivaikea" : "Vaikea"} · ${s.rivit}×${SARAKKEET}`} oikea={`${polku.length - 1} paria`} />
      <h1 className="aly-maali">
        <span className="lahto">{iso(sanat[0])}</span><span aria-hidden="true">⟶</span><span className="aly-sr">maaliin</span><span className="kohde">{iso(sanat[s.maali])}</span>
      </h1>
      <p className="aly-ohje">Kulje sanasta toiseen niin, että jokainen pari muodostaa yhdyssanan. Vain vaaka- ja pystysuunta.</p>
      <div
        ref={lauta}
        className="aly-sokkelo"
        onPointerDown={(e) => {
          if (e.button !== 0 || valmis) return;
          const k = Number((e.target as HTMLElement).closest<HTMLElement>("[data-k]")?.dataset.k);
          if (!Number.isInteger(k)) return;
          veto.current = { id: e.pointerId, viimeinen: k };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          siirto(k);
          e.preventDefault();
        }}
        onPointerMove={(e) => {
          const v = veto.current;
          if (!v || e.pointerId !== v.id) return;
          const k = Number((document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-k]")?.dataset.k);
          if (Number.isInteger(k) && k !== v.viimeinen) { v.viimeinen = k; siirto(k, true); }
        }}
        onPointerUp={() => { veto.current = null; }}
        onPointerCancel={() => { veto.current = null; }}
      >
        {sanat.map((w, k) => {
          const luokat = [
            "aly-sana",
            k === 0 ? "on-lahto" : "", k === s.maali ? "on-maali" : "",
            polku.includes(k) && k !== 0 ? "on-polulla" : "", k === n ? "on-nykyinen" : "",
            !valmis && n !== s.maali && vierekkain(n, k) && !polku.includes(k) ? "on-lahella" : "",
            k === virhe ? "on-virhe" : "", k === vihje ? "on-vihje" : "",
          ].filter(Boolean).join(" ");
          return (
            <button
              key={k} type="button" data-k={k} className={luokat} aria-pressed={polku.includes(k)}
              aria-label={`${k === 0 ? "Lähtö, " : k === s.maali ? "Maali, " : ""}${w}`}
              onClick={(e) => { if (e.detail === 0) siirto(k); }}
              onKeyDown={(e) => nappain(e, k)}
            >
              {w}
            </button>
          );
        })}
        <svg aria-hidden="true">
          {viivat.map((d, i) => <path key={i} d={d} stroke={valmis ? "#c0ff58" : "#5b3aa6"} strokeWidth="6" strokeLinecap="round" />)}
        </svg>
      </div>
      <div className={`aly-status`} role="status" style={viesti.laji === "ei" ? { color: "#ffb4a8" } : viesti.laji === "ok" ? { color: "#b9ffda" } : undefined}>
        {viesti.teksti}
      </div>
      <p className="aly-parit">{polku.length > 1 ? polku.slice(1).map((b, j) => pari(polku[j], b)).join(" → ") : ""}</p>
      {valmis ? <Palaute ok otsikko="✓ Perillä!" /> : (
        <div className="aly-napit">
          <button type="button" className="aly-toissijainen" disabled={polku.length < 2} onClick={() => siirto(polku[polku.length - 2])}>↶ Peru</button>
          <button type="button" className="aly-toissijainen" onClick={anna_vihje}>Vihje</button>
          {helppo
            ? <button type="button" className="aly-toissijainen" disabled={polku.length < 2} onClick={() => { setPolku([0]); setVirhe(-1); setVihje(-1); viesti_("Reitti tyhjennetty. Kokeile uutta suuntaa."); }}>Alusta</button>
            : <button type="button" className="aly-cta ei-nuolta" style={{ width: "auto", marginTop: 0 }} disabled={polku.length < 2} onClick={tarkista}>Tarkista</button>}
          <button
            type="button" className="aly-linkki"
            onClick={() => {
              const r = ratkaise([0]) ?? s.ratkaisu;
              setPolku(r); setValmis(true);
              viesti_("Ratkaisu näkyy ruudukossa.");
              onValmis({ pisteet: 0, max: 1, luovutus: true, ratkaisut: <p className="aly-parit">{r.slice(1).map((b, j) => pari(r[j], b)).join(" → ")}</p> });
            }}
          >
            Näytä ratkaisu
          </button>
        </div>
      )}
      <span className="aly-sr">Tarkistuksia {tarkistuksia}</span>
    </div>
  );
}
