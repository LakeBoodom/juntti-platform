"use client";
// "Kenet tunnet seuraavaksi?" (henkilöhaasteen pilotti 12.12.2026): muut haasteen henkilöt ja oma eteneminen.
// Suhde vain kannan tiedoista (sama syntymäkaupunki tai -vuosi); muilla ei tunnistetta.
import { useEteneminen } from "@/lib/henkilohaaste/edistyminen";
import type { HaasteHenkilo } from "@/lib/henkilohaaste/tyypit";

function Kortti({ h }: { h: HaasteHenkilo }) {
  const { pelit } = useEteneminen(h.slug, h.visaId);
  const n = Math.min(Object.keys(pelit).length, h.peleja);
  return (
    <a className="hh-henkilo" href={`/henkilo/${encodeURIComponent(h.slug)}`} data-tn-entry="henkilohaaste:seuraava">
      <span className="hh-henkilo-kuva">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {h.kuva && <img src={h.kuva} alt="" loading="lazy" decoding="async" width={320} height={400} style={{ objectPosition: h.pos }} />}
      </span>
      <span className="hh-henkilo-nimi">{h.nimi}</span>
      {h.suhde && <span className="hh-henkilo-suhde">{h.suhde}</span>}
      <span className="hh-henkilo-ala">
        <span className="hh-henkilo-palkki" aria-hidden="true">
          {Array.from({ length: h.peleja }, (_, i) => <span key={i} data-on={i < n ? "" : undefined} />)}
        </span>
        <span className="hh-henkilo-tila">{n === 0 ? `${h.peleja} peliä` : n === h.peleja ? "✓ Suoritettu" : `${n}/${h.peleja} pelattu`}</span>
      </span>
    </a>
  );
}

export default function HaasteHenkilot({ henkilot }: { henkilot: HaasteHenkilo[] }) {
  if (!henkilot.length) return null;
  return (
    <section className="hh-osio" id="seuraavaksi" aria-labelledby="hh-seuraavaksi-h">
      <h2 id="hh-seuraavaksi-h" className="hh-osio-h">Kenet tunnet seuraavaksi?</h2>
      <div className="hh-henkilot">{henkilot.map((h) => <Kortti key={h.slug} h={h} />)}</div>
    </section>
  );
}
