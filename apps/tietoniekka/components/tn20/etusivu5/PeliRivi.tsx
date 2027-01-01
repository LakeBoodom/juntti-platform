// PÄIVÄN PELIEN MUOTO "RIVI" (Claude Design "Etusivu ja hubibannerit", Heikki 1.1.2027): kuva vasemmalla, pelin nimi ja koukku
// oikealla, koko rivi on yksi linkki. Pelien omat nostot (SaaniekkaKortti, KelikameraNosto, ReittiNosto, MikaMaaBanneri,
// KerrostaloKortti) antavat kuvan ja tekstit. Puhelin 116 px ilman nappia, tietokoneen sivupalsta ≈ 250 px ja nappi tekstin alla,
// Päivän älypeli matalana rivinä nappi oikealla. CSS: rivi.css.
import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";
import "./rivi.css";

/** Pisimmän sanan pituus (KORTTISÄÄNTÖ --lw). Katkokohdat: väli, yhdysmerkki, ajatusviiva, tavuviiva. */
const pisin = (t: string) => Math.max(6, ...t.split(/[\s\-–\u00AD]+/).map((w) => w.length));

type Props = Omit<ComponentPropsWithRef<"a">, "children"> & {
  entry: string;
  /** Pelin väri: nimi, napin reunus ja kortin reuna. */
  vari: string;
  kuvanTausta?: string;
  kuva: ReactNode;
  nimi: ReactNode;
  otsikko: ReactNode;
  /** Otsikko tekstinä pisimmän sanan mittaan, kun otsikko on muuta kuin merkkijono. */
  otsikkoTeksti?: string;
  /** Kokonainen virke (Mikä maa? -vihje) tavallisin kirjaimin. */
  virke?: boolean;
  nappi: ReactNode;
  tehty?: boolean;
};

export default function PeliRivi({ entry, vari, kuvanTausta, kuva, nimi, otsikko, otsikkoTeksti, virke, nappi, tehty, ...a }: Props) {
  const lw = pisin(otsikkoTeksti ?? String(otsikko));
  return (
    <div className="tn-ri-paikka">
      <a className="tn-ri" data-tn-entry={entry} style={{ "--v": vari, "--kt": kuvanTausta } as CSSProperties} {...a}>
        <span className="tn-ri-kuva">{kuva}</span>
        <span className="tn-ri-teksti">
          <span className="tn-ri-nimi" data-tehty={tehty || undefined}>{nimi}</span>
          <span className="tn-ri-ots" data-virke={virke || undefined} style={{ "--lw": lw } as CSSProperties}>{otsikko}</span>
        </span>
        <span className="tn-ri-nappi">{nappi}</span>
      </a>
    </div>
  );
}
