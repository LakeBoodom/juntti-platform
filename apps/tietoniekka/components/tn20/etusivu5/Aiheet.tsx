// Pelaa aiheittain (Heikki 2.1.2027): neljä ryhmää ja Lapsille, data lib/etusivunAiheet.ts, tyylit aiheet.css.
// Pysyvä nosto on iso kuva vasta 700 px:stä alkaen, puhelimessa se on rivi. Ajankohtainen nosto on iso aina.
import type { CSSProperties } from "react";
import type { Aihe, AiheNosto, Aiheryhma } from "@/lib/etusivunAiheet";
import "./aiheet.css";

// Klikkaukset: lib/aihemittaus.ts lukee data-tn-entry-arvon (nosto tai rivi + aihe).
const LAHDE = "etusivu:kokoelmat";

function Nosto({ a }: { a: AiheNosto }) {
  return (
    <a className="tn-ar-aihe" data-iso={a.merkki ? "nyt" : "pysyva"} href={a.href} data-tn-entry={`${LAHDE}:nosto:${a.slug}`}>
      <picture>
        {!a.merkki && <source media="(max-width: 699.98px)" srcSet={a.kuva} />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="tn-ar-img" src={a.isoKuva} alt="" width={720} height={450} loading="lazy" />
      </picture>
      {a.merkki && <span className="tn-ar-merkki">{a.merkki}</span>}
      <span className="tn-ar-nimi"><span>{a.nimi}</span></span>
    </a>
  );
}

function Rivi({ a }: { a: Aihe }) {
  return (
    <a className="tn-ar-aihe" href={a.href} data-tn-entry={`${LAHDE}:rivi:${a.slug}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="tn-ar-img" src={a.kuva} alt="" width={240} height={150} loading="lazy" />
      <span className="tn-ar-nimi"><span>{a.nimi}</span></span>
    </a>
  );
}

function Ryhma({ r }: { r: Aiheryhma }) {
  return (
    <section className="tn-ar-ryhma" data-ryhma={r.avain} aria-labelledby={`tn-ar-${r.avain}`} style={{ "--ryhma": r.vari } as CSSProperties}>
      <h3 id={`tn-ar-${r.avain}`} className="tn-ar-h">{r.nimi}</h3>
      <div className="tn-ar-aiheet">
        {r.nosto && <Nosto a={r.nosto} />}
        {r.rivit.map((a) => <Rivi key={a.slug} a={a} />)}
      </div>
    </section>
  );
}

export default function Aiheet({ kicker, ryhmat, lapsille }: { kicker: string; ryhmat: Aiheryhma[]; lapsille: Aiheryhma | null }) {
  return (
    <section className="tn-es-osio" aria-labelledby="tn-es-aiheet-h" data-tn-entry={LAHDE}>
      <div className="tn-es-otsake">
        <span className="tn-es-kicker">{kicker}</span>
        <h2 id="tn-es-aiheet-h" className="tn-es-h2">Pelaa aiheittain</h2>
      </div>
      <div className="tn-ar">
        {ryhmat.map((r) => (
          <div key={r.avain} className="tn-ar-palsta">
            <Ryhma r={r} />
            {r.avain === "urheilu" && lapsille && <Ryhma r={lapsille} />}
          </div>
        ))}
      </div>
    </section>
  );
}
