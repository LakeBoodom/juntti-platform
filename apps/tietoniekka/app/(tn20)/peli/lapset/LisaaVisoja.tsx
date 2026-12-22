"use client";
// LASTEN VISASIVU 2.0 (Heikki 22.12.2026) — aloituksen ja tulosnäkymän alla lisää lasten visoja, ei koskaan aikuisten sisältöä.
// Isommat: seuraava visa vastattavana korttina (ensimmäinen, jota laitteella ei ole pelattu). Vastaus vie visaan (?valinta=).
import { useEffect, useState } from "react";
import type { LastenHaastekortti, LastenKortti } from "@/lib/lapset/data";
import { IKA_MERKKI, LASTEN_AIHEET } from "@/lib/lapset/juontajat";
import { luePelatut } from "@/lib/pelatutPelit";
import { pieniKuva } from "@/lib/pienetKuvat";

export default function LisaaVisoja({ muut, haasteet, kaikki }: { muut: LastenKortti[]; haasteet: LastenHaastekortti[]; kaikki: string | null }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const pelatut = luePelatut();
    const n = haasteet.findIndex((h) => !pelatut.has(h.id));
    if (n > 0) setI(n);
  }, [haasteet]);
  const h = haasteet[i];
  const loput = muut.filter((m) => m.slug !== h?.slug).slice(0, h ? 4 : 6);
  if (!muut.length) return null;
  return (
    <section className="lp-lv" aria-labelledby="lp-lv-h" data-tn-entry="lasten-visasivu">
      <h2 id="lp-lv-h">Lisää lasten visoja</h2>
      {h && (
        <div className="lp-haaste" data-tn-entry="lasten-visasivu:haaste">
          {(h.kysymyskuva ?? h.kuva) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pieniKuva(h.kysymyskuva ?? h.kuva!)} alt="" loading="lazy" fetchPriority="low" decoding="async" style={h.kysymyskuva && h.kuvaKohdistus ? { objectPosition: h.kuvaKohdistus } : undefined} />
          )}
          <div className="lp-haaste-t">
            <h3>{h.otsikko}</h3>
            <p id="lp-haaste-q">{h.kysymys}</p>
            <div className="lp-haaste-vaihtoehdot" data-n={h.vaihtoehdot.length} role="group" aria-labelledby="lp-haaste-q">
              {h.vaihtoehdot.map((v, n) => <a key={v} href={`/visa/${h.slug}?valinta=${n + 1}`} rel="nofollow">{v}</a>)}
            </div>
          </div>
        </div>
      )}
      <div className="lp-lv-rivi" data-n={loput.length}>
        {loput.map((m) => {
          const a = m.aihe ? LASTEN_AIHEET[m.aihe] : null;
          return (
            <a key={m.slug} className="lp-lv-kortti" href={`/visa/${m.slug}`}>
              <span className="lp-lv-kuva" style={m.kuva ? undefined : { background: a?.aksentti ?? "#2F6B45" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {m.kuva ? <img src={pieniKuva(m.kuva)} alt="" loading="lazy" fetchPriority="low" decoding="async" /> : a ? <span aria-hidden="true">{a.emoji}</span> : null}
              </span>
              <span className="lp-lv-t">
                <span className="lp-ika lp-ika--pieni">{IKA_MERKKI[m.ika]}</span>
                <span className="lp-lv-nimi">{m.otsikko}</span>
              </span>
            </a>
          );
        })}
      </div>
      {kaikki && <a className="lp-toissijainen lp-lv-kaikki" href={kaikki}>Kaikki lasten visat</a>}
    </section>
  );
}
