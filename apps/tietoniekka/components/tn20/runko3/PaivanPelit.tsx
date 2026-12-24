// KOKOELMARUNKO 3 — tunnusosa: päivän pelit isoina kuvakortteina (CD "Karttapeli, iso kortti"). Kortin kuva on pelin
// tämänhetkinen sisältö: Kelikameran kuva, Sääniekan kartta asemineen tai Mikä maa? -tutka.
import Tutka from "@/components/tn20/karttapelit/Tutka";
import { SaaKartta } from "@/components/tn20/etusivu5/SaaniekkaKortti";
import { katko } from "@/lib/kokoelmat/data";
import type { PaivanPeliKortti } from "@/lib/kokoelmat/runko3/kartalla";

export default function PaivanPelit({ otsikko, pelit, entry }: { otsikko: string; pelit: PaivanPeliKortti[]; entry: string }) {
  if (!pelit.length) return null;
  return (
    <section className="kr3-osio" aria-labelledby="kr3-paiva-h" data-tn-entry={entry}>
      <div className="kr3-otsake"><h2 id="kr3-paiva-h" className="kr3-h2">{katko(otsikko)}</h2></div>
      <div className="kr3-paiva">
        {pelit.map((p) => (
          <a key={p.avain} className="kr3-peli" href={p.href}>
            <span className="kr3-iso-kuva">
              {p.avain === "mika-maa" && <Tutka />}
              {p.paikat && <SaaKartta paikat={p.paikat} koko="kortti" />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.kuva && <img {...p.kuva} sizes="(min-width: 900px) 360px, (min-width: 600px) 33vw, 90vw" alt="" loading="lazy" decoding="async" />}
            </span>
            <h3 className="kr3-peli-laji">{p.laji}</h3>
            <span className="kr3-peli-kysymys">{katko(p.kysymys)}</span>
            <span className="kr3-go kr3-go--loppu">Pelaa →</span>
          </a>
        ))}
      </div>
    </section>
  );
}
