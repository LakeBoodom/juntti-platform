// KOKOELMARUNKO 3 — tunnusosa sijoitusnauha (Euroviisut): vuosi ja sijoitus samassa vieritettävässä nauhassa kuin aikajana
// (kr3-aikajana). Uusin vuosi on oikeassa reunassa, ja nauha avautuu siitä (row-reverse). Vain vuosi, jolla on sivulla
// oma visa, on linkki, ja vain sillä on nuoli.
import type { SijoitusVuosi } from "@/lib/kokoelmat/runko3/data";

export default function Sijoitusnauha({ nimi, vuodet, entry }: { nimi: string; vuodet: SijoitusVuosi[]; entry: string }) {
  return (
    <nav className="kr3-aikajana kr3-sijoitukset" aria-label={nimi} data-tn-entry={entry} tabIndex={0}>
      {vuodet.map((v) => {
        const sisus = (
          <>
            <span className="kr3-siru-vuodet" aria-hidden="true">{v.vuosi}</span>
            <b aria-hidden="true">{v.arvo}</b>
            {v.href && <span className="kr3-sija-nuoli" aria-hidden="true">→</span>}
            <span className="kr3-vh">{v.kuvaus}</span>
          </>
        );
        return v.href
          ? <a key={v.vuosi} className="kr3-sija" data-taso={v.taso} href={v.href}>{sisus}</a>
          : <span key={v.vuosi} className="kr3-sija" data-taso={v.taso}>{sisus}</span>;
      })}
    </nav>
  );
}
