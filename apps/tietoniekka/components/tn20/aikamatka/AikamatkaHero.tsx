// AIKAMATKAN HERO (Heikki 7.12.2026): koko sivun levyinen kuvanauha, jonka päällä nimi, intro ja vuosivalitsin.
// - Heron ainoa tehtävä on tietyn vuoden valinta; vuosikymmenet ovat sivulla alempana (Vuodet vuosikymmenittäin).
// - Teksti on omalla umpinaisella pohjallaan (paneeli), ei suoraan kuvan päällä (UI-sääntö 9 / hub-runko §1).
// - Kuvan henkilöt täyttävät koko kuvan leveyden, joten ≥ 1200 px kuva on nauhan vasemmalla puolella ja häivytetään
//   oikeasta reunasta nauhan taustaan; paneeli on häivytyksen päällä. Alle 1200 px kuva reunasta reunaan ja paneeli
//   nousee kuvan alareunan päälle.
import Vuosivalitsin from "./Vuosivalitsin";
import "./aikamatka.css";

export default function AikamatkaHero({ korostus, intro, kehote, lisa, vuodet, tamaVuosi }: {
  korostus: string;
  intro: string;
  kehote: string;
  lisa?: string;
  vuodet: number[];
  tamaVuosi: number;
}) {
  return (
    <header className="am-hero">
      <div className="am-hero-kuva">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/20/aikamatka/hero.webp"
          srcSet="/20/aikamatka/hero-900.webp 900w, /20/aikamatka/hero.webp 1672w"
          sizes="(max-width: 1199px) 100vw, 70vw"
          alt="Laura ja Mikko näyttävät valokuva-albumista kuvaa itsestään nuorina"
          width={1672}
          height={941}
          fetchPriority="high"
        />
      </div>
      <div className="am-hero-sisa">
        <div className="am-paneeli">
          <h1 className="hub-h1">Aikamatka</h1>
          <p className="hub-intro">
            <strong>{korostus}</strong> {intro}
          </p>
          <Vuosivalitsin vuodet={vuodet} tamaVuosi={tamaVuosi} kehote={kehote} />
          {lisa ? <p className="hub-lisa">{lisa}</p> : null}
        </div>
      </div>
    </header>
  );
}
