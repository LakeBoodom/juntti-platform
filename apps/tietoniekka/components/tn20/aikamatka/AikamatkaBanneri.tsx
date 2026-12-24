"use client";
// AIKAMATKAN BANNERI (Heikki 23.12.2026): pelaaja valitsee vuoden jo bannerissa ja siirtyy suoraan sen vuoden 1. kysymykseen.
// Vuosi vaihtuu −/+ -napeilla ja liukusäätimellä, vain pelattavat vuodet. Valinta muistetaan selaimessa kaikille bannereille.
// Vain nappi on linkki. Ilman JavaScriptiä näkyy vuosi 1995 ja toimiva linkki. Tyylit components/tn20/promot/promot.css.
import { useEffect, useState } from "react";
import { vuosikymmen, vuosikymmenTiedot, vuosiPolku } from "@/lib/aikamatka";
import VuosiRulla from "./VuosiRulla";
import "./aikamatka-banneri.css";
import "@/components/tn20/promot/promot.css";

const OLETUS = 1995;
const AVAIN = "tn_aikamatka_vuosi";
/** Lähin pelattava vuosi; suunta 1 / −1 = ensin siihen suuntaan. */
function pelattava(vuodet: number[], v: number, suunta = 0): number {
  if (vuodet.includes(v)) return v;
  const eteen = vuodet.find((x) => x > v), taakse = [...vuodet].reverse().find((x) => x < v);
  if (suunta > 0) return eteen ?? taakse!;
  if (suunta < 0) return taakse ?? eteen!;
  return eteen === undefined ? taakse! : taakse === undefined || eteen - v < v - taakse ? eteen : taakse;
}

export default function AikamatkaBanneri({ vuodet, entry }: { vuodet: number[]; entry: string }) {
  const min = vuodet[0], max = vuodet[vuodet.length - 1];
  const [vuosi, setVuosi] = useState(() => pelattava(vuodet, OLETUS));
  useEffect(() => {
    try {
      const v = Number(localStorage.getItem(AVAIN));
      if (v) setVuosi(pelattava(vuodet, v));
    } catch { /* yksityinen selaus */ }
  }, [vuodet]);
  const vaihda = (v: number) => {
    if (v === vuosi) return;
    const uusi = pelattava(vuodet, v, Math.sign(v - vuosi));
    setVuosi(uusi);
    try { localStorage.setItem(AVAIN, String(uusi)); } catch { /* yksityinen selaus */ }
  };
  const vk = vuosikymmenTiedot(vuosikymmen(vuosi));
  return (
    <div className="tn-pb-paikka">
      <div className="tn-pb tn-pb--aika">
        <div className="tn-pb-kuva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/20/aikamatka/hero-900.webp" srcSet="/20/aikamatka/hero-900.webp 900w, /20/aikamatka/hero.webp 1672w" sizes="(min-width: 768px) 640px, 100vw"
            alt="Laura ja Mikko näyttävät kuvaa itsestään nuorina" width={1672} height={941} loading="lazy" decoding="async" />
        </div>
        <div className="tn-pb-teksti">
          <span className="tn-pb-nimi">Aikamatka</span>
          <h3 className="tn-pb-ots">Minä vuonna täytit 18?</h3>
          <div className="tn-pb-vuosi">
            <button type="button" aria-label="Edellinen vuosi" disabled={vuosi <= min} onClick={() => vaihda(vuosi - 1)}>−</button>
            <VuosiRulla alku={vuosi} />
            <button type="button" aria-label="Seuraava vuosi" disabled={vuosi >= max} onClick={() => vaihda(vuosi + 1)}>+</button>
            <output className="tn-pb-vh" aria-live="polite">{vuosi}</output>
          </div>
          <input type="range" min={min} max={max} value={vuosi} aria-label="Vuosi" onChange={(e) => vaihda(Number(e.target.value))} />
          {vk && (
            <div className="tn-pb-ajalta">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={vk.alku} src={`/20/aikamatka/vuosikymmenet/${vk.alku}-640.webp`} alt={vk.kuvaAlt} width={92} height={58} loading="lazy" decoding="async" />
              <span>{vk.kuvaus}</span>
            </div>
          )}
          <a className="tn-pb-cta" href={`${vuosiPolku(vuosi)}?aloita=1`} data-tn-entry={entry}>Pelaa vuosi {vuosi}</a>
        </div>
      </div>
    </div>
  );
}
