"use client";
// AIKAMATKAN VUOSIVALITSIN (CD kierros 2, Heikki 7.12.2026): laskurin rulla = sama elementti kuin logo.
// - 4 numeroikkunaa, kullakin ▲/▼ (≥ 44 px). Tyhjä numero: ensimmäinen napautus antaa oletuksen 1, 9, 9, 0; muuten
//   ▲ = +1, ▼ = −1 (kiertää 0–9). Ikkunoiden päällä näkymätön numerokenttä: vuoden voi kirjoittaa suoraan.
// - Oikotie rullan alla: vuosikymmenet → vuosikymmenen vuodet. Vuoden napautus kääntää rullan siihen vuoteen.
// - Pelaa-nappi lime vain, kun vuodelle on visa (lista kannasta). Virheviestit datasta, ei kovakoodattuja vuosia.
// - Selain muistaa viimeksi pelatun vuoden (localStorage), konsepti §3.4. Pyyhkäisy jätetty pois (Heikki 7.12.).
import { useEffect, useMemo, useRef, useState } from "react";
import { VUOSIKYMMENET, vuosikymmen, vuosikymmenenVuodet } from "@/lib/aikamatka";
import "./aikamatka.css";

const OLETUS = ["1", "9", "9", "0"];
const MUISTI = "tn-aikamatka-vuosi";
type Numerot = string[]; // " " = tyhjä

const tyhja = (): Numerot => [" ", " ", " ", " "];
const vuodeksi = (n: Numerot) => (n.every((c) => c !== " ") ? Number(n.join("")) : null);

export default function Vuosivalitsin({ vuodet, tamaVuosi }: { vuodet: number[]; tamaVuosi: number }) {
  const valmiit = useMemo(() => new Set(vuodet), [vuodet]);
  const [numerot, setNumerot] = useState<Numerot>(tyhja);
  const [auki, setAuki] = useState<number | null>(null);
  const kymmenRef = useRef<HTMLDivElement>(null);

  const aseta = (n: Numerot) => setNumerot(n);
  /* Kokonainen vuosi rullassa avaa sen vuosikymmenen. */
  useEffect(() => {
    const v = vuodeksi(numerot);
    if (v !== null && VUOSIKYMMENET.some((d) => d.alku === vuosikymmen(v))) setAuki(vuosikymmen(v));
  }, [numerot]);

  useEffect(() => {
    try {
      const v = Number(localStorage.getItem(MUISTI));
      if (valmiit.has(v)) aseta(String(v).split(""));
    } catch {
      /* yksityinen selaustila */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valmiit]);

  /* Mobiilissa vuosikymmenet ovat yksi vierivä rivi (12 vuosikymmentä, 1910-luvulta alkaen). Rivi keskitetään avoimeen
     vuosikymmeneen, alussa 1980-lukuun (kohdeyleisön syntymävuodet). Vain rivin oma vieritys, ei sivun. */
  useEffect(() => {
    const rivi = kymmenRef.current;
    if (!rivi || rivi.scrollWidth <= rivi.clientWidth) return;
    const chip = rivi.querySelector<HTMLElement>(`[data-alku="${auki ?? 1980}"]`);
    if (chip) rivi.scrollLeft = chip.offsetLeft - (rivi.clientWidth - chip.offsetWidth) / 2;
  }, [auki]);

  const vuosi = vuodeksi(numerot);
  const ok = vuosi !== null && valmiit.has(vuosi);
  const min = vuodet[0], max = vuodet[vuodet.length - 1];
  const virhe = vuosi === null || ok
    ? null
    : !vuodet.length
      ? "Aikamatkan vuodet ovat vielä tekeillä."
      : vuosi >= min && vuosi <= Math.max(max, tamaVuosi)
        ? `Vuoden ${vuosi} visa on vielä tekeillä.`
        : `Aikamatkalla ovat vuodet ${min}–${max}.`;

  /* Funktionaalinen päivitys: nopeat peräkkäiset painallukset eivät kumoa toisiaan. */
  const rullaa = (p: number, askel: number) =>
    setNumerot((ed) => {
      const n = ed.slice();
      n[p] = n[p] === " " ? OLETUS[p] : String((Number(n[p]) + askel + 10) % 10);
      return n;
    });

  /* Vuosikymmenet, joilla on ainakin yksi visa. Jos kannassa ei ole vielä yhtään (esikatselu ennen sisältöä), kaikki. */
  const kymmenet = VUOSIKYMMENET.filter((d) => !vuodet.length || vuodet.some((v) => vuosikymmen(v) === d.alku));
  const avoin = kymmenet.find((d) => d.alku === auki) ?? null;

  return (
    <div className="am-valitsin">
      <div className="am-rulla">
        <div className="am-napit am-napit--ylos">
          {numerot.map((_, p) => (
            <button key={p} type="button" className="am-nappi" aria-label={`${p + 1}. numero suuremmaksi`} onClick={() => rullaa(p, 1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg>
            </button>
          ))}
        </div>
        {/* Numerokenttä on ikkunarivin päällä näkymättömänä; ruudunlukija lukee kentän, ei ikkunoita. */}
        <div className="am-ikkunarivi">
          <label className="am-sr" htmlFor="am-vuosi">Minkä vuoden pelaat?</label>
          <input
            id="am-vuosi"
            className="am-syote"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={numerot.join("").replace(/ /g, "")}
            onChange={(e) => aseta(e.target.value.replace(/\D/g, "").slice(0, 4).padEnd(4, " ").split(""))}
          />
          {numerot.map((c, p) => {
            const d = c === " " ? null : Number(c);
            return (
              <span key={p} className="am-ikkuna" data-tyhja={d === null ? "" : undefined} aria-hidden="true">
                <span className="am-viereinen">{d === null ? "" : (d + 1) % 10}</span>
                <span className="am-numero">{d === null ? "–" : d}</span>
                <span className="am-viereinen">{d === null ? "" : (d + 9) % 10}</span>
              </span>
            );
          })}
        </div>
        <div className="am-napit am-napit--alas">
          {numerot.map((_, p) => (
            <button key={p} type="button" className="am-nappi" aria-label={`${p + 1}. numero pienemmäksi`} onClick={() => rullaa(p, -1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          ))}
        </div>
      </div>

      <div className="am-kymmenet" role="group" aria-label="Vuosikymmen" ref={kymmenRef}>
        {kymmenet.map((d) => (
          <button
            key={d.alku}
            type="button"
            data-alku={d.alku}
            className="am-chip"
            style={{ ["--am-c" as string]: d.vari }}
            aria-pressed={d.alku === auki}
            onClick={() => setAuki(d.alku === auki ? null : d.alku)}
          >
            {d.nimi}
          </button>
        ))}
      </div>
      {avoin ? (
        <div className="am-vuodet" role="group" aria-label={avoin.nimi}>
          {vuosikymmenenVuodet(avoin.alku, tamaVuosi)
            .map((y) =>
              valmiit.has(y) ? (
                <button
                  key={y}
                  type="button"
                  className="am-chip am-chip--vuosi"
                  style={{ ["--am-c" as string]: avoin.vari }}
                  aria-pressed={y === vuosi}
                  onClick={() => aseta(String(y).split(""))}
                >
                  {y}
                </button>
              ) : (
                <span key={y} className="am-chip am-chip--vuosi am-chip--tulossa" style={{ ["--am-c" as string]: avoin.vari }}>
                  <span className="am-sr">Tulossa: </span>
                  {y}
                </span>
              ),
            )}
        </div>
      ) : null}

      {ok ? (
        <a
          className="hub-cta tn-cta-lime am-cta"
          href={`/aikamatka/${vuosi}?aloita=1`}
          onClick={() => {
            try {
              localStorage.setItem(MUISTI, String(vuosi));
            } catch {
              /* yksityinen selaustila */
            }
          }}
        >
          Pelaa vuosi {vuosi}
        </a>
      ) : (
        <button type="button" className="hub-cta am-cta am-cta--pois" disabled>
          Pelaa vuosi
        </button>
      )}
      <p className="am-virhe" role="status">{virhe ?? ""}</p>
    </div>
  );
}
