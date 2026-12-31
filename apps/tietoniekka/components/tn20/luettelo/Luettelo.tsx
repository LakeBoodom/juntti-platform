// LUETTELOSIVU (rautalanka 4, pelimuotojen vaihe 4, 31.12.2026): yksi pohja Kumpi?-, Yhdistä-, Järjestä- ja Tupla tai kuitti -sivuille.
// Otsikko ja arvolupaus ilman heroa, päivän peli (jos pelissä on sellainen), aiheet riveinä ryhmittäin (ajankohtaiset ensin), muut
// tietopelit ja viimeisenä suljettuna Pelin tausta, jossa on myös Näin pelaat (Heikki 31.12.2026). Uusi luettelo antaa vain tekstit ja ryhmät, ei omaa asettelua.
import type { ReactNode } from "react";
import Crumbs from "@/components/tn20/Crumbs";
import { HubiOsio } from "@/components/tn20/hubi/Hubipohja";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import NainPelaat, { type OhjeKortti } from "@/components/tn20/ohjeet/NainPelaat";
import { ajankohtaiset } from "@/lib/ajankohtaista";
import type { PeliAihe, RyhmaAvain } from "@/lib/tietopelit/aiheet";
import { TIETOPELIT, TIETOPELIT_SIVU, type MuotoAvain } from "@/lib/tietopelit/muodot";
import OmaTulos from "./OmaTulos";
import "./luettelo.css";

const RYHMAT: Record<RyhmaAvain, string> = {
  kaikki: "Kaikki aiheet", politiikka: "Politiikka", henkilot: "Tunnetut suomalaiset", suomi: "Suomi ja maailma", viihde: "Viihde ja kulttuuri",
  tiede: "Tiede ja teknologia", urheilu: "Urheilu", luvut: "Määrät ja ennätykset",
};
const JARJESTYS: RyhmaAvain[] = ["kaikki", "politiikka", "henkilot", "suomi", "viihde", "tiede", "urheilu", "luvut"];
/** Ajankohtaista-ryhmässä on enintään näin monta aihetta, jotka eivät liity tapahtumaan. */
const UUSIA = 1;

export type LuettelonLisa = { ryhma: RyhmaAvain; sisalto: ReactNode };

export function LuetteloRivi({ href, nimi, lisa, merkki }: { href: string; nimi: string; lisa?: ReactNode; merkki?: string }) {
  return (
    <a className="lu-rivi" href={href}>
      <span className="lu-nimi">{nimi}{lisa}</span>
      {merkki ? <span className="lu-merkki">{merkki}</span> : <span className="lu-nuoli" aria-hidden="true">→</span>}
    </a>
  );
}

export default async function Luettelo({ muoto, nimi, lupaus, ohjeet, iso, aiheet, paivan, lisat = [], children }: {
  muoto: MuotoAvain;
  nimi: string;
  lupaus: string;
  ohjeet: [OhjeKortti, OhjeKortti, OhjeKortti];
  /** Helsingin päivä. */
  iso: string;
  aiheet: PeliAihe[];
  /** Päivän peli, jos pelissä on päivittäin vaihtuva versio. */
  paivan?: ReactNode;
  /** Ryhmän loppuun omat rivit (Kumpi?: Putki ja seurat). */
  lisat?: LuettelonLisa[];
  /** Pelin tausta -kohdan oma loppuosa ohjeiden alla (hakuteksti, pelin historia). */
  children?: ReactNode;
}) {
  /* Nostettu aihe siirtyy omasta ryhmästään, joten sama aihe on sivulla kerran. */
  const nostot = (await ajankohtaiset(iso)).flatMap((a) => { const omat = aiheet.filter((x) => x.kokoelma === a.kokoelma); return omat.length ? [{ nyt: a.nyt, omat }] : []; });
  const nyt = nostot.filter((n) => n.nyt);
  const karki = (nyt.length ? nyt : nostot.slice(0, UUSIA)).flatMap((n) => n.omat.map((aihe) => ({ aihe, nyt: n.nyt })));
  const muut = aiheet.filter((a) => !karki.some((k) => k.aihe === a));
  const lisa = (a: PeliAihe) => (muoto === "kumpi" || muoto === "yhdista" ? <OmaTulos peli={muoto} aihe={a.avain} /> : a.peruste && <small>{a.peruste}</small>);
  return (
    <main id="main" className="hb lu">
      <Crumbs items={[{ label: "Tietopelit", href: TIETOPELIT_SIVU }, { label: nimi }]} />
      <div className="hb-sivu">
        <header className="lu-paa"><h1>{nimi}</h1><p>{lupaus}</p></header>
        {paivan && <ul className="lu-paivan sk-rivi sk-rivi--hub"><li className="sk-li">{paivan}</li></ul>}
        {karki.length > 0 && (
          <HubiOsio id="ajankohtaista" otsikko="Ajankohtaista" entry={`${muoto}:ajankohtaista`}>
            <ul className="lu-rivit">{karki.map(({ aihe: a, nyt: on }) => <li key={a.avain}><LuetteloRivi href={a.href} nimi={a.nimi} lisa={lisa(a)} merkki={on ? "Nyt" : "Uusin"} /></li>)}</ul>
          </HubiOsio>
        )}
        {JARJESTYS.map((r) => {
          const omat = muut.filter((a) => a.ryhma === r), oma = lisat.filter((l) => l.ryhma === r);
          return omat.length + oma.length > 0 && (
            <HubiOsio key={r} id={r} otsikko={RYHMAT[r]} entry={`${muoto}:${r}`}>
              <ul className="lu-rivit">
                {omat.map((a) => <li key={a.avain}><LuetteloRivi href={a.href} nimi={a.nimi} lisa={lisa(a)} /></li>)}
                {oma.map((l, i) => <li key={i}>{l.sisalto}</li>)}
              </ul>
            </HubiOsio>
          );
        })}
        <HubiOsio id="muut-tietopelit" otsikko="Muut tietopelit" entry={`${muoto}:muut-tietopelit`}>
          <ul className="lu-muut">{TIETOPELIT.filter((m) => m.avain !== muoto).map((m) => <li key={m.avain}><a href={m.luettelo?.href ?? `${TIETOPELIT_SIVU}#${m.avain}`}>{m.nimi}</a></li>)}</ul>
        </HubiOsio>
        <HubOhjeet className="lu-tausta" kohdat={[{ otsikko: "Pelin tausta", sisalto: <><NainPelaat kohdat={ohjeet} />{children}</> }]} />
      </div>
    </main>
  );
}
