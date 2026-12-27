"use client";
// VISASIVU 2.0 — Päivän visa vastattavana: vastaus aloittaa Päivän visan (?paivan_visa=1&aloita=1&k=&valinta=), jossa
// oikeellisuus näkyy. Pelattu-tila samasta tallennuksesta kuin etusivulla. Mittaus sama nostoMittaus kuin etusivun kortissa.
import { useEffect, useState, type CSSProperties } from "react";
import { helsinginPaiva } from "@/lib/aika";
import { kirjaaNosto, useNayttoMittaus } from "@/lib/nostoMittaus";
import type { PaivanVisaTulos } from "@/lib/paivanVisa";
import type { PaivanVisaHeti as Kortti } from "@/lib/visa2/data";
import { kaksiSaraketta } from "@/components/tn20/luonto2/KorttiVisa";

export default function PaivanVisaHeti({ kortti, mitta: sivu = "visasivu2" }: { kortti: Kortti; mitta?: string }) {
  const [k, setK] = useState(kortti);
  const [tulos, setTulos] = useState<PaivanVisaTulos | null>(null);
  useEffect(() => {
    if (helsinginPaiva().iso === k.iso) return;
    let peru = false;
    fetch("/api/visasivu/paivan-visa").then((r) => (r.ok ? r.json() : null)).then((u: Kortti | null) => { if (u && !peru) setK(u); }).catch(() => {});
    return () => { peru = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      const t = JSON.parse(localStorage.getItem(k.pelattuAvain) ?? "null") as PaivanVisaTulos | null;
      setTulos(t && t.quizId === k.quizId ? t : null);
    } catch { /* yksityinen selaus */ }
  }, [k]);
  const mitta = { slotti: "paivan_visa" as const, quizId: k.quizId, intro: k.mitta.intro, kategoria: k.mitta.kategoria };
  const ref = useNayttoMittaus<HTMLElement>(() => kirjaaNosto({ ...mitta, tapahtuma: "naytto" }));
  const klikkaus = () => kirjaaNosto({ ...mitta, tapahtuma: "klikkaus" });
  const q = k.kysymys;
  return (
    <article ref={ref} className="ln-kortti vs2-pv" data-kuvaton={!k.kuva || undefined} style={{ "--pv": `var(--pv-${k.tunnusvari})` } as CSSProperties} aria-label="Päivän visa" data-tn-entry={`${sivu}:paivan-visa`}>
      {k.kuva && (
        <div className="vs2-pv-kuva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={k.kuva} alt="" loading="lazy" decoding="async" style={k.kuvaPos ? { objectPosition: k.kuvaPos } : undefined} />
        </div>
      )}
      <div className="ln-kortti-sisus">
        <div className="ln-kortti-paa">
          <span className="vs2-pv-merkki">Päivän visa · {k.viikonpaiva} {k.pvm}</span>
          <h3 className="ln-kortti-nimi">{k.nimi}</h3>
        </div>
        {tulos ? (
          <>
            <p className="ln-tulos-h"><strong>{tulos.oikein}/{tulos.yhteensa}</strong> oikein</p>
            <a className="vs2-nappi" href={k.vastauksetHref}>Katso vastaukset</a>
          </>
        ) : q ? (
          <>
            <p className="ln-kysymys">{q.teksti}</p>
            <div className="ln-vaihtoehdot" data-kaksi={kaksiSaraketta(q.vaihtoehdot) || undefined} role="group" aria-label={q.teksti}>
              {q.vaihtoehdot.map((v, i) => (
                <a key={v} className="ln-vaihtoehto" rel="nofollow" href={`${k.href}&aloita=1&k=${q.id}&valinta=${i + 1}`} onClick={klikkaus}><span>{v}</span></a>
              ))}
            </div>
          </>
        ) : (
          <a className="vs2-nappi" href={k.href} onClick={klikkaus}>Pelaa päivän visa</a>
        )}
      </div>
    </article>
  );
}
