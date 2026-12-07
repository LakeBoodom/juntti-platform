"use client";
// AIKAMATKA-BANNERI ETUSIVULLE (CD "Aikamatka – mainosbannerit", Heikki 7.12.2026): Tiesitkö?-osion alla, ennen
// Pelaa aiheittain -osiota. Yksi komponentti, kaksi muotoa: mobiili (kuva ylhäällä, kortti kuvan alareunan päällä) ja
// leveä ≥ 1024 px (kuva vasemmalla, kortti oikealla). Koko banneri on yksi linkki; teksti ja nappi HTML:nä.
// Poikkeamat CD-paketista:
// - Vuosiväli datasta (pelattavat vuodet), ei kovakoodattuna 1917–2026.
// - Kuva = Aikamatka-sivun herokuvan oma kopio (sama kuva), ei uutta PNG:tä.
// - Kiinteät koot (1200×400, 390×480) → responsiivinen 320–1280 px, koot kalibroitu mittaamalla (aikamatka-banneri.css).
// Animaatio (CD): rulla lähtee viimeisestä vuodesta ja kelautuu taaksepäin arvottuun aiempaan vuoteen, kerran kun
// banneri tulee näkyviin; hiiri tai fokus arpoo uuden. Vain transform. prefers-reduced-motion: arvottu vuosi heti.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./aikamatka-banneri.css";

type Tila = { kohde: number | null; kierros: number; liike: boolean };

/** Numeron nauha: lähtönumero ja sen yläpuolinen naapuri, sitten alaspäin kohteeseen ja sen alapuolinen naapuri. */
function nauha(s: number, e: number): number[] {
  const seq = [(s + 1) % 10, s];
  let d = s;
  while (d !== e) {
    d = (d + 9) % 10;
    seq.push(d);
  }
  seq.push((e + 9) % 10);
  return seq;
}

const Nuoli = ({ ylos }: { ylos: boolean }) => (
  <svg className="am-bnr-nuoli" viewBox="0 0 24 24" aria-hidden="true">
    <path d={ylos ? "M6 15 L12 9 L18 15" : "M6 9 L12 15 L18 9"} />
  </svg>
);

export default function AikamatkaBanneri({ min, max, href }: { min: number; max: number; href: string }) {
  const [tila, setTila] = useState<Tila>({ kohde: null, kierros: 0, liike: false });
  const ref = useRef<HTMLAnchorElement>(null);
  const arvo = () => (max > min ? min + Math.floor(Math.random() * (max - min)) : max);
  const pyorayta = () => {
    const hiljaa = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTila((t) => ({ kohde: arvo(), kierros: t.kierros + 1, liike: !hiljaa }));
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) return pyorayta();
    const io = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          io.disconnect();
          pyorayta();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const alku = String(max).padStart(4, "0");
  const loppu = String(tila.kohde ?? max).padStart(4, "0");

  return (
    <a
      ref={ref}
      className="am-bnr"
      href={href}
      aria-label="Aikamatka: valitse vuosi ja lähde aikamatkalle"
      data-tn-entry="etusivu:aikamatka"
      onMouseEnter={pyorayta}
      onFocus={pyorayta}
    >
      <span className="am-bnr-kuva">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/20/aikamatka/hero-900.webp"
          srcSet="/20/aikamatka/hero-900.webp 900w, /20/aikamatka/hero.webp 1672w"
          sizes="(min-width: 1024px) 720px, 100vw"
          alt=""
          width={1672}
          height={941}
          loading="lazy"
          decoding="async"
        />
      </span>
      <span className="am-bnr-kortti">
        <span className="am-bnr-yla">
          <span className="am-bnr-nimi">Aikamatka</span>
          <span className="am-bnr-vali am-bnr-vali--yla">
            <span className="am-bnr-vali-sana">Vuodet</span>
            <span className="am-bnr-vali-luku">{min}–{max}</span>
          </span>
        </span>
        <span className="am-bnr-ots">Kuinka paljon tiedät menneistä vuosista?</span>
        <span className="am-bnr-ala">
          <span className="am-bnr-rulla" aria-hidden="true">
            {[0, 1, 2, 3].map((p) => {
              const s = Number(alku[p]), e = Number(loppu[p]);
              const seq = tila.kohde === null ? nauha(s, s) : nauha(s, e);
              const tyyli = {
                "--fi": 1,
                "--ti": seq.length - 2,
                animationDelay: `${300 + p * 140}ms`,
              } as CSSProperties;
              return (
                <span key={p} className="am-bnr-sarake">
                  <Nuoli ylos />
                  <span className="am-bnr-laatta">
                    <span key={`${tila.kierros}-${p}`} className="am-bnr-nauha" data-liike={tila.liike ? "" : undefined} style={tyyli}>
                      {seq.map((n, i) => (
                        <span key={i} className="am-bnr-n">{n}</span>
                      ))}
                    </span>
                  </span>
                  <Nuoli ylos={false} />
                </span>
              );
            })}
          </span>
          <span className="am-bnr-toimi">
            <span className="am-bnr-vali am-bnr-vali--ala">
              <span className="am-bnr-vali-sana">Vuodet</span>
              <span className="am-bnr-vali-luku">{min}–{max}</span>
            </span>
            <span className="am-bnr-nappi">
              Lähde aikamatkalle
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12 H19" /><path d="M13 6 L19 12 L13 18" /></svg>
            </span>
          </span>
        </span>
      </span>
    </a>
  );
}
