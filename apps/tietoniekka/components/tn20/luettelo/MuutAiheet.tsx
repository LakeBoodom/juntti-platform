// PELAA TOINEN AIHE (Kumpi?- ja Yhdistä-pelin loppunäkymästä, Claude Design 29.12.2026; yhteiseksi osaksi 31.12.2026): aiheet
// laattoina pelin tuloksen alla ennen jakoa. Sama rivi Kumpi?-, Yhdistä-, Järjestä-, Tupla tai kuitti- ja Kaksi totta -peleissä.
import { Aihekuvake, Viivakuva } from "@/components/tn20/kumpi15/Kuviot";
import type { AihekuvioAvain } from "@/lib/aihekuviot";
import type { MuotoAvain } from "@/lib/tietopelit/muodot";
import "./muutAiheet.css";

export type AiheLinkki = { nimi: string; href: string; kuvio: AihekuvioAvain };

export default function MuutAiheet({ muoto, aiheet, kaikki, otsikko = "Pelaa toinen aihe" }: {
  muoto: MuotoAvain;
  aiheet: AiheLinkki[];
  /** Pelimuodon luettelosivu. Puuttuu, kun luetteloa ei ole (Kaksi totta, yksi tarua). */
  kaikki?: string;
  otsikko?: string;
}) {
  return (
    <div className="ma" data-muoto={muoto}>
      <h2 className="ma-h">{otsikko}</h2>
      <ul className="ma-rivi">
        {aiheet.map((a) => (
          <li key={a.href}><a href={a.href}><span aria-hidden="true"><Aihekuvake kuvio={a.kuvio} koko={22} paksuus={1.9} /></span>{a.nimi}</a></li>
        ))}
        {kaikki && <li><a href={kaikki} data-kaikki><span aria-hidden="true"><Viivakuva d="M5 6h14M5 12h14M5 18h14" koko={22} paksuus={1.9} /></span>Kaikki aiheet</a></li>}
      </ul>
    </div>
  );
}
