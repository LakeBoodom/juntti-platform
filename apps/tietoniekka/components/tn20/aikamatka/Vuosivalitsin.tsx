"use client";
// AIKAMATKAN VUOSIVALITSIN (CD kierros 2; heron uudistus Heikki 7.12.2026): laskurin rulla = sama elementti kuin logo.
// - Heron ainoa tehtävä on tietyn vuoden valinta: ei vuosikymmen- eikä vuosichippejä (ne ovat sivun Kaikki vuodet -osiossa).
// - Rullassa on aina vuosi valmiina (1990 tai viimeksi pelattu), jotta näkee heti, että sitä voi vaihtaa, ja Pelaa-nappi
//   on heti käytössä. Näkyvä kehote on numerokentän label.
// - 4 numeroikkunaa, kullakin ▲/▼ (≥ 44 px). Rulla kiertää vain numeroita, joilla vuosi voi osua pelattavien vuosien
//   väliin (ensimmäinen numero 1 tai 2), ja vuosi rajataan väliin (Heikki 7.12.2026: ei mahdottomia vuosia). Ikkunoiden
//   päällä näkymätön numerokenttä: vuoden voi kirjoittaa suoraan; välin ulkopuolinen vuosi antaa virheviestin.
// - Vuosiväli näkyy herossa vain virheviestissä (ei erillistä riviä, ei toistoa).
// - Pelaa-nappi lime vain, kun vuodelle on peli (lista korteista). Virheviestit datasta, ei kovakoodattuja vuosia.
// - Selain muistaa viimeksi pelatun vuoden (localStorage), konsepti §3.4. Pyyhkäisy jätetty pois (Heikki 7.12.).
import { useEffect, useMemo, useState } from "react";
import "./aikamatka.css";

const OLETUS = 1990;
const MUISTI = "tn-aikamatka-vuosi";
type Numerot = string[]; // " " = tyhjä

const vuodeksi = (n: Numerot) => (n.every((c) => c !== " ") ? Number(n.join("")) : null);
const numeroiksi = (v: number): Numerot => String(v).split("");

export default function Vuosivalitsin({ vuodet, tamaVuosi, kehote }: { vuodet: number[]; tamaVuosi: number; kehote: string }) {
  const valmiit = useMemo(() => new Set(vuodet), [vuodet]);
  /* Valmis vuosi: 1990, jos pelattava, muuten lähin pelattava (sama palvelimella ja selaimessa → ei hydraatioeroa). */
  const alku = valmiit.has(OLETUS) || !vuodet.length
    ? OLETUS
    : vuodet.reduce((a, b) => (Math.abs(b - OLETUS) < Math.abs(a - OLETUS) ? b : a));
  const [numerot, setNumerot] = useState<Numerot>(() => numeroiksi(alku));

  useEffect(() => {
    try {
      const v = Number(localStorage.getItem(MUISTI));
      if (valmiit.has(v)) setNumerot(numeroiksi(v));
    } catch {
      /* yksityinen selaustila */
    }
  }, [valmiit]);

  const vuosi = vuodeksi(numerot);
  const ok = vuosi !== null && valmiit.has(vuosi);
  const min = vuodet[0] ?? alku, max = vuodet[vuodet.length - 1] ?? alku;
  const virhe = vuosi === null || ok
    ? null
    : !vuodet.length
      ? "Aikamatkan vuodet ovat vielä tekeillä."
      : vuosi >= min && vuosi <= Math.max(max, tamaVuosi)
        ? `Vuoden ${vuosi} visa on vielä tekeillä.`
        : `Valitse vuosi väliltä ${min}–${max}.`;

  /* Funktionaalinen päivitys: nopeat peräkkäiset painallukset eivät kumoa toisiaan. Numero p kiertää vain arvoja,
     joilla vuosi voi osua väliin min–max (edeltävät numerot ennallaan); lopuksi vuosi rajataan väliin. */
  const rullaa = (p: number, askel: number) =>
    setNumerot((ed) => {
      const n = String(vuodeksi(ed) ?? alku).padStart(4, "0").slice(0, 4).split("").map(Number);
      const alkuosa = n.slice(0, p).join("");
      const sallitut = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => {
        const ala = Number(alkuosa + d + "0".repeat(3 - p)), yla = Number(alkuosa + d + "9".repeat(3 - p));
        return yla >= min && ala <= max;
      });
      if (!sallitut.length) return numeroiksi(Math.min(max, Math.max(min, alku)));
      const i = sallitut.indexOf(n[p]);
      n[p] = i < 0 ? sallitut[askel > 0 ? 0 : sallitut.length - 1] : sallitut[(i + askel + sallitut.length) % sallitut.length];
      return numeroiksi(Math.min(max, Math.max(min, Number(n.join("")))));
    });

  return (
    <div className="am-valitsin">
      <label className="am-kehote" htmlFor="am-vuosi">{kehote}</label>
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
          <input
            id="am-vuosi"
            className="am-syote"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={numerot.join("").replace(/ /g, "")}
            onChange={(e) => setNumerot(e.target.value.replace(/\D/g, "").slice(0, 4).padEnd(4, " ").split(""))}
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
