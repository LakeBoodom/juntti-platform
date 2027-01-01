// LUETTELOSIVU (rautalanka 4, pelimuotojen vaihe 4, 31.12.2026): yksi pohja Kumpi?-, Yhdistä-, Järjestä- ja Tupla tai kuitti -sivuille.
// Otsikko ja arvolupaus ilman heroa, päivän peli (jos pelissä on sellainen), aiheet kortteina ryhmittäin (ajankohtaiset ensin), muut
// tietopelit ja viimeisenä suljettuna Pelin tausta, jossa on myös Näin pelaat (Heikki 31.12.2026). Uusi luettelo antaa vain tekstit ja ryhmät, ei omaa asettelua.
import type { CSSProperties, ReactNode } from "react";
import Crumbs from "@/components/tn20/Crumbs";
import { HubiOsio } from "@/components/tn20/hubi/Hubipohja";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import NainPelaat, { type OhjeKortti } from "@/components/tn20/ohjeet/NainPelaat";
import { ajankohtaiset } from "@/lib/ajankohtaista";
import { aiheenKuvio, type PeliAihe, type RyhmaAvain } from "@/lib/tietopelit/aiheet";
import { TIETOPELIT, TIETOPELIT_SIVU, type MuotoAvain } from "@/lib/tietopelit/muodot";
import { katko } from "@/lib/tavuta";
import AiheKortti from "./AiheKortti";
import OmaTulos from "./OmaTulos";
import "./luettelo.css";

const RYHMAT: Record<RyhmaAvain, string> = {
  kaikki: "Kaikki aiheet", politiikka: "Politiikka", henkilot: "Tunnetut suomalaiset", suomi: "Suomi ja maailma", viihde: "Viihde ja kulttuuri",
  tiede: "Tiede ja teknologia", urheilu: "Urheilu",
};
const JARJESTYS: RyhmaAvain[] = ["kaikki", "politiikka", "henkilot", "suomi", "viihde", "tiede", "urheilu"];
/** Ajankohtaista-ryhmässä on enintään näin monta aihetta, jotka eivät liity tapahtumaan. */
const UUSIA = 1;

export type LuettelonLisa = { ryhma: RyhmaAvain; sisalto: ReactNode };

/** Sarakkeita leveällä: ryhmä täyttää rivinsä. Kun kortit eivät mahdu yhdelle riville, valitaan määrä, jolla viimeinen rivi jää täysimmäksi. */
const sarakkeet = (n: number, max: number) => (n <= max ? n : [0, 1, 2].map((v) => max - v).reduce((a, b) => ((b - (n % b)) % b < (a - (n % a)) % a ? b : a)));
const korttienTyyli = (n: number) => ({ "--n": n, "--s5": sarakkeet(n, 5), "--s7": sarakkeet(n, 7) }) as CSSProperties;

/** Luettelosivun pohja ilman aineistoa: sama kaikille perheille. Ryhmät (`Ryhma`) tulevat sivulta. */
export function LuetteloPohja({ muoto, koti, nimi, lupaus, paivan, muut, ohjeet, tausta, children }: {
  /** Kuvakkeiden väri (aihekortti.css). */
  muoto: string;
  /** Perheen hubi murupolulla. */
  koti: { nimi: string; href: string };
  nimi: string;
  lupaus: string;
  paivan?: ReactNode;
  /** Perheen muut pelimuodot tekstilinkkeinä. */
  muut: { id: string; otsikko: string; linkit: { nimi: string; href: string }[] };
  ohjeet: [OhjeKortti, OhjeKortti, OhjeKortti];
  tausta?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main id="main" className="hb lu" data-muoto={muoto}>
      <Crumbs items={[{ label: koti.nimi, href: koti.href }, { label: nimi }]} />
      <div className="hb-sivu">
        <header className="lu-paa"><h1>{nimi}</h1><p>{lupaus}</p></header>
        {paivan && <ul className="lu-paivan sk-rivi sk-rivi--hub"><li className="sk-li">{paivan}</li></ul>}
        <div className="lu-ryhmat">{children}</div>
        <HubiOsio id={muut.id} otsikko={muut.otsikko} entry={`${muoto}:${muut.id}`}>
          <ul className="lu-muut">{muut.linkit.map((m) => <li key={m.href}><a href={m.href}>{m.nimi}</a></li>)}</ul>
        </HubiOsio>
        <HubOhjeet className="lu-tausta" kohdat={[{ otsikko: "Pelin tausta", sisalto: <><NainPelaat kohdat={ohjeet} />{tausta}</> }]} />
      </div>
    </main>
  );
}

export function Ryhma({ id, otsikko, entry, n, children }: { id: string; otsikko: string; entry: string; n: number; children: ReactNode }) {
  return <div className="lu-ryhma" style={korttienTyyli(n)}><HubiOsio id={id} otsikko={otsikko} entry={entry}><ul className="lu-kortit">{children}</ul></HubiOsio></div>;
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
  /** Ryhmän loppuun omat kortit (Kumpi?: Putki ja seurat). */
  lisat?: LuettelonLisa[];
  /** Pelin tausta -kohdan oma loppuosa ohjeiden alla (hakuteksti, pelin historia). */
  children?: ReactNode;
}) {
  /* Nostettu aihe siirtyy omasta ryhmästään, joten sama aihe on sivulla kerran. */
  const nostot = (await ajankohtaiset(iso)).flatMap((a) => { const omat = aiheet.filter((x) => x.kokoelma === a.kokoelma); return omat.length ? [{ nyt: a.nyt, omat }] : []; });
  const nyt = nostot.filter((n) => n.nyt);
  const karki = (nyt.length ? nyt : nostot.slice(0, UUSIA)).flatMap((n) => n.omat.map((aihe) => ({ aihe, nyt: n.nyt })));
  const muut = aiheet.filter((a) => !karki.some((k) => k.aihe === a));
  const lisa = (a: PeliAihe) => (muoto === "kumpi" || muoto === "yhdista" ? <OmaTulos peli={muoto} aihe={a.avain} /> : muoto === "tupla" ? <OmaTulos peli="tupla" aihe={a.avain} /> : a.peruste && <small>{a.peruste}</small>);
  return (
    <LuetteloPohja
      muoto={muoto} koti={{ nimi: "Tietopelit", href: TIETOPELIT_SIVU }} nimi={nimi} lupaus={lupaus} paivan={paivan} ohjeet={ohjeet} tausta={children}
      muut={{ id: "muut-tietopelit", otsikko: "Muut tietopelit", linkit: TIETOPELIT.filter((m) => m.avain !== muoto).map((m) => ({ nimi: m.nimi, href: m.luettelo?.href ?? `${TIETOPELIT_SIVU}#${m.avain}` })) }}
    >
        {karki.length > 0 && (
          <Ryhma id="ajankohtaista" otsikko="Ajankohtaista" entry={`${muoto}:ajankohtaista`} n={karki.length}>
            {karki.map(({ aihe: a, nyt: on }) => <li key={a.avain}><AiheKortti href={a.href} nimi={katko(a.nimi, false, 13)} kuva={{ kuvio: aiheenKuvio(a) }} lisa={lisa(a)} merkki={on ? "Nyt" : "Uusin"} /></li>)}
          </Ryhma>
        )}
        {JARJESTYS.map((r) => {
          const omat = muut.filter((a) => a.ryhma === r), oma = lisat.filter((l) => l.ryhma === r);
          return omat.length + oma.length > 0 && (
            <Ryhma key={r} id={r} otsikko={RYHMAT[r]} entry={`${muoto}:${r}`} n={omat.length + oma.length}>
              {omat.map((a) => <li key={a.avain}><AiheKortti href={a.href} nimi={katko(a.nimi, false, 13)} kuva={{ kuvio: aiheenKuvio(a) }} lisa={lisa(a)} /></li>)}
              {oma.map((l, i) => <li key={i}>{l.sisalto}</li>)}
            </Ryhma>
          );
        })}
    </LuetteloPohja>
  );
}
