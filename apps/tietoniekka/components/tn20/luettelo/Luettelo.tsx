// LUETTELOSIVU (Heikki 2.1.2027, CC-brief 2, hyväksytyt mallit Kumpi? ja Järjestä): yksi pohja Kumpi?-, Yhdistä-, Järjestä-, Tupla tai
// kuitti- ja Kuvavisat-sivuille. Yläosassa pelin nimi, arvolupaus ja tietorivi sekä peli auki; ryhmissä yksi aihe auki ja muut
// kuvakortteina; lopussa pelin oma lisäosa, muut pelimuodot ja suljettuna Pelin tausta. Uusi luettelo antaa vain tekstit ja aiheet
// (lib/luettelo/hubi.ts), ei omaa asettelua.
import type { CSSProperties, ReactNode } from "react";
import Crumbs from "@/components/tn20/Crumbs";
import { HubiOsio } from "@/components/tn20/hubi/Hubipohja";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import { pisinSana } from "@/components/tn20/kumpi15/PeliPalkki";
import NainPelaat, { type OhjeKortti } from "@/components/tn20/ohjeet/NainPelaat";
import { rivit } from "@/lib/luettelo/rivit";
import type { HubiAihe, HubiRyhma } from "@/lib/luettelo/hubi";
import type { Savy } from "@/lib/seuraavapeli/tyypit";
import { TIETOPELIT, TIETOPELIT_SIVU, type MuotoAvain } from "@/lib/tietopelit/muodot";
import AvoinPeli, { type AvoinAihe } from "./AvoinPeli";
import Kuvakortti from "./Kuvakortti";
import type { OmaPeli } from "./OmaTulos";
import "./luettelo.css";

/** Selaimeen vain avoimen pelin tiedot. */
export const avoin = ({ avain, nimi, href, ehdokas, vari }: HubiAihe): AvoinAihe[] => (ehdokas ? [{ avain, nimi, href, ehdokas, vari }] : []);

/** Muut tietopelit -linkit Tietopelien luetteloille. */
export const muutTietopelit = (muoto: MuotoAvain) => ({
  id: "muut-tietopelit", otsikko: "Muut tietopelit", linkit: TIETOPELIT.filter((m) => m.avain !== muoto).map((m) => ({ nimi: m.nimi, href: m.luettelo?.href ?? `${TIETOPELIT_SIVU}#${m.avain}` })),
});
export const TIETOPELIEN_KOTI = { nimi: "Tietopelit", href: TIETOPELIT_SIVU };

/** Pelin nimi, kysymysmerkki kullalla. */
const Nimi = ({ children: n }: { children: string }) => (n.endsWith("?") ? <>{n.slice(0, -1)}<i>?</i></> : n);

export default function Luettelo({ muoto, peli, savy, koti, nimi, lupaus, tietorivi, nappi, yla, ryhmat, muut, ohjeet, tausta, children }: {
  /** Mittauksen etuliite ("kumpi:auki:jalkapallo"). */
  muoto: string;
  peli: OmaPeli;
  /** Avoimien pelien ja nappien väri (jatko/seuraava.css). */
  savy: Savy;
  /** Perheen hubi murupolulla. */
  koti: { nimi: string; href: string };
  nimi: string;
  lupaus: string;
  /** Luvut aineistosta. */
  tietorivi: string[];
  nappi?: { href: string; teksti: string };
  /** Yläosan avoin peli. */
  yla: ReactNode;
  ryhmat: HubiRyhma[];
  /** Perheen muut pelimuodot tekstilinkkeinä. */
  muut: { id: string; otsikko: string; linkit: { nimi: string; href: string }[] };
  ohjeet: [OhjeKortti, OhjeKortti, OhjeKortti];
  /** Pelin tausta -kohdan oma loppuosa ohjeiden alla (hakuteksti, pelin historia). */
  tausta?: ReactNode;
  /** Pelin omat lisäosat ryhmien jälkeen (Nappiryhma). */
  children?: ReactNode;
}) {
  return (
    <main id="main" className="hb lu" data-savy={savy}>
      <Crumbs items={[{ label: koti.nimi, href: koti.href }, { label: nimi }]} />
      <div className="hb-sivu">
        <header className="lu-paa">
          <div className="lu-alku">
            <h1 style={{ "--sana": pisinSana(nimi) } as CSSProperties}><Nimi>{nimi}</Nimi></h1>
            <p>{lupaus}</p>
            <p className="lu-tieto">{tietorivi.map((t) => <span key={t}>{t}</span>)}</p>
            {nappi && <a className="lu-nappi" href={nappi.href} data-tn-entry={`${muoto}:nappi`}>{nappi.teksti}</a>}
          </div>
          {yla}
        </header>
        {ryhmat.map((r) => <Ryhma key={r.id} r={r} muoto={muoto} peli={peli} savy={savy} />)}
        {children}
        <HubiOsio id={muut.id} otsikko={muut.otsikko} entry={`${muoto}:${muut.id}`}>
          <ul className="lu-muut">{muut.linkit.map((m) => <li key={m.href}><a href={m.href}>{m.nimi}</a></li>)}</ul>
        </HubiOsio>
        <HubOhjeet className="lu-tausta" kohdat={[{ otsikko: "Pelin tausta", sisalto: <><NainPelaat kohdat={ohjeet} />{tausta}</> }]} />
      </div>
    </main>
  );
}

function Ryhma({ r, muoto, peli, savy }: { r: HubiRyhma; muoto: string; peli: OmaPeli; savy: Savy }) {
  const [auki] = r.auki ? avoin(r.auki) : [], n = r.kortit.length;
  /* Kortin leveys sarakkeina: puhelin 2, tabletti 4 (avoin peli omalla rivillään), tietokone 4 (avoin peli vie ensimmäiseltä riviltä kaksi). */
  const p = rivit(n, 2), t = rivit(n, 4), d = rivit(n, 4, auki ? 2 : 0);
  return (
    <HubiOsio id={r.id} otsikko={r.otsikko} entry={`${muoto}:${r.id}`}>
      <ul className="lu-kortit">
        {auki && <li className="lu-auki-li" data-yksin={!n || undefined}><AvoinPeli peli={peli} savy={savy} aihe={auki} entry={`${muoto}:auki:${auki.avain}`} /></li>}
        {r.kortit.map((a, i) => <li key={a.avain} style={{ "--p": p[i], "--t": t[i], "--d": d[i] } as CSSProperties}><Kuvakortti peli={peli} aihe={a} entry={`${muoto}:kortti:${a.avain}`} /></li>)}
      </ul>
    </HubiOsio>
  );
}

/** Nappirivi (Oma Liigaseura, liput maanosittain, vaikeustasot): kaikki vaihtoehdot näkyvissä pelin värillä. */
export const Nappiryhma = ({ id, otsikko, entry, napit }: { id: string; otsikko: string; entry: string; napit: { nimi: string; href: string }[] }) => (napit.length ? (
  <HubiOsio id={id} otsikko={otsikko} entry={entry}><ul className="lu-napit">{napit.map((n) => <li key={n.href}><a href={n.href}>{n.nimi}</a></li>)}</ul></HubiOsio>
) : null);

/** Vaikeustasot riveinä (kuvavisat): aiheen nimi ja sen tasot nappeina. */
export const Tasorivit = ({ id, otsikko, entry, rivit: r }: { id: string; otsikko: string; entry: string; rivit: { nimi: string; napit: { nimi: string; href: string }[] }[] }) => (r.length ? (
  <HubiOsio id={id} otsikko={otsikko} entry={entry}>
    <ul className="lu-tasot">{r.map((a) => <li key={a.nimi}><h3>{a.nimi}</h3><div className="lu-napit">{a.napit.map((n) => <a key={n.href} href={n.href} aria-label={`${a.nimi}: ${n.nimi}`}>{n.nimi}</a>)}</div></li>)}</ul>
  </HubiOsio>
) : null);
