// PELAA TOINEN AIHE (Kumpi?- ja Yhdistä-pelin loppunäkymästä, Claude Design 29.12.2026; yhteiseksi osaksi 31.12.2026): aiheet
// laattoina pelin tuloksen alla ennen jakoa. Sama rivi Kumpi?-, Yhdistä-, Järjestä-, Tupla tai kuitti- ja Kaksi totta -peleissä.
import type { AihekuvioAvain } from "@/lib/aihekuviot";
import type { MuotoAvain } from "@/lib/tietopelit/muodot";
import AiheKortti from "./AiheKortti";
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
          <li key={a.href}><AiheKortti href={a.href} nimi={a.nimi} kuva={{ kuvio: a.kuvio }} /></li>
        ))}
        {kaikki && <li><AiheKortti href={kaikki} nimi="Kaikki aiheet" kuva={{ viiva: "M5 6h14M5 12h14M5 18h14" }} kaikki /></li>}
      </ul>
    </div>
  );
}
