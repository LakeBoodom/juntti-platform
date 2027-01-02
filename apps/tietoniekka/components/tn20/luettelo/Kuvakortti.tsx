// KUVAKORTTI luettelosivulla (Heikki 2.1.2027, CC-brief 2): aiheen kuva, nimi ja esimerkkikysymys. Pelatulla aiheella oma tulos kuvan päällä.
/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import { Aihekuvake } from "@/components/tn20/kumpi15/Kuviot";
import { pisinSana } from "@/components/tn20/kumpi15/PeliPalkki";
import { pieniKuva } from "@/lib/pieniKuva";
import type { Kuva } from "@/lib/seuraavapeli/tyypit";
import { katko, katkoKysymys } from "@/lib/tavuta";
import OmaTulos, { type OmaPeli } from "./OmaTulos";

/** Lähes alkuperäinen leveys: kuvat ovat 640–960 px, ja 640 px:n kopio on vain osasta. */
const ISO_W = 720;

export default function Kuvakortti({ peli, aihe: a, entry }: { peli: OmaPeli; aihe: { avain: string; nimi: string; href: string; kuva: Kuva | null; kysymys: string | null; vari?: string; pysty?: boolean }; entry: string }) {
  const nimi = katko(a.nimi, false, 13), kysymys = a.kysymys && katkoKysymys(a.kysymys), pieni = a.kuva && pieniKuva(a.kuva.src), iso = a.kuva && pieniKuva(a.kuva.src, "640");
  return (
    <a className="lu-kortti" href={a.href} data-tn-entry={entry} data-pysty={a.pysty || undefined} style={{ "--sana": pisinSana(nimi.replaceAll("\u00AD", "-")), ...(a.vari && { "--lu-vari": a.vari }) } as CSSProperties}>
      <span className="lu-kuva" data-koko={a.kuva?.koko || undefined}>
        {a.kuva && pieni ? <img src={pieni} srcSet={iso !== pieni ? `${pieni} 360w, ${iso} ${ISO_W}w` : undefined} sizes={iso !== pieni ? "(min-width: 768px) 290px, 46vw" : undefined} alt="" loading="lazy" decoding="async" style={a.kuva.pos ? { objectPosition: a.kuva.pos } : undefined} /> : <Aihekuvake kuvio="yleis" koko={44} paksuus={1.6} />}
        <OmaTulos peli={peli} aihe={a.avain} />
      </span>
      <span className="lu-tekstit"><b>{nimi}</b>{kysymys && <span style={{ "--sana": pisinSana(kysymys.replaceAll("\u00AD", "-")) } as CSSProperties}>{kysymys}</span>}</span>
    </a>
  );
}
