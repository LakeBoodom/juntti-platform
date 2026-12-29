// VISASIVU 2.0 — kokoelmat ja etusivu pelin tulossivun lopussa (Kelikamera, Sääniekka).
import { KOKOELMA_KORTIT } from "@/lib/kokoelmat/rekisteri";

export default function Kokoelmat({ mitta }: { mitta: string }) {
  const kokoelmat = KOKOELMA_KORTIT.filter((k) => k.avoin !== false).sort((a, b) => a.suosio - b.suosio);
  return (
    <section className="ln-osio" aria-labelledby="vs2-kokoelmat" data-tn-entry={`${mitta}:kokoelmat`}>
      <h2 id="vs2-kokoelmat" className="ln-h2">Kokoelmat</h2>
      <ul className="vs2-kokoelmat">
        {kokoelmat.map((k) => (
          <li key={k.slug}>
            <a href={k.href}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={k.img} alt="" loading="lazy" decoding="async" style={k.pos ? { objectPosition: k.pos } : undefined} />
              <span>{k.nimi}</span>
            </a>
          </li>
        ))}
      </ul>
      <a className="vs2-nappi vs2-etusivulle" href="/">Tietoniekan etusivu</a>
    </section>
  );
}
