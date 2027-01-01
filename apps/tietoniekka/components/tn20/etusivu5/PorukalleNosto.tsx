// PORUKALLE-NOSTO etusivulla (Heikki 1.1.2027): peliperheen väri, kuvake ja nimi sekä ajankohtaisen visapaketin kuva. Vie hubiin.
import type { CSSProperties } from "react";
import Hubikuvake, { perheenVarit } from "@/components/tn20/hubi/Hubikuvake";
import { peliperhe } from "@/lib/peliperheet";
import type { KuvaTiedot } from "@/lib/promo/tyypit";

const PERHE = peliperhe("porukalle");

export default function PorukalleNosto({ kuva }: { kuva: KuvaTiedot | null }) {
  return (
    <section className="tn-es-por" style={perheenVarit(PERHE)} aria-labelledby="tn-es-por-h" data-tn-entry="etusivu:porukalle">
      <div className="tn-es-por-teksti">
        <span className="tn-es-por-hubi"><Hubikuvake perhe={PERHE.avain} />{PERHE.nimi}</span>
        <h2 id="tn-es-por-h" className="tn-es-por-h">Kokoa porukka, visa on jo valmis</h2>
        <a className="tn-es-nappi tn-es-por-nappi" href={PERHE.href}>Valitse visapaketti</a>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {kuva && <img className="tn-es-por-kuva" src={kuva.src} srcSet={kuva.srcSet} sizes={kuva.srcSet ? "(min-width: 1100px) 260px, 100vw" : undefined} alt="" loading="lazy" decoding="async" style={{ objectPosition: kuva.pos } as CSSProperties} />}
    </section>
  );
}
