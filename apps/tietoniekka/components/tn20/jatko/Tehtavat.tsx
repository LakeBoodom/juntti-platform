"use client";
// SEURAAVAN PELIN TEHTÄVÄ: pelikohtainen näkymä kortin sisällä. Jokainen vastaus on linkki samaan peliin (?valinta=), joten se toimii myös
// uuteen välilehteen. Tekstien koko lasketaan pisimmästä sanasta (KORTTISÄÄNTÖ).
/* eslint-disable @next/next/no-img-element */
import dynamic from "next/dynamic";
import { createContext, useContext, useId, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Laatta } from "@/components/tn20/kumpi15/Kuviot";
import { pisinSana } from "@/components/tn20/kumpi15/PeliPalkki";
import { vastausHref, type Kuva, type Lauta, type Pala, type RiviKortti, type SeuraavaData, type Tehtava } from "@/lib/seuraavapeli/tyypit";
import { katko } from "@/lib/tavuta";
import { ehdotukset, tunnista } from "@/lib/vihjepeli/arvonta";
import type { Kohde } from "@/lib/vihjepeli/tyypit";

/* Sudokun ja korttelin moottori ladataan vain, kun sellainen on tarjolla. */
const Pulma = dynamic(() => import("./Pulma"), { ssr: false });

/** true = kortti on sivulla alempana (luettelosivut): kuvat ladataan vasta, kun ne tulevat näkyviin. */
export const LaiskatKuvat = createContext(false);

type Osat = { href: string; /** Piilossa olevan aiheen kuvia ei ladata. */ kuvat: boolean; onLahto: () => void; nimet?: SeuraavaData["nimet"]; /** Avaus samalla sivulla linkin sijaan. */ tassa?: (valinta: string | null) => void };
/** Tavallinen painallus: uusi välilehti ja lataus muokkausnäppäimellä jäävät selaimelle. */
const tavallinen = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey);
type P<L extends Tehtava["laji"]> = Osat & { t: Extract<Tehtava, { laji: L }> };

const sana = (s: string) => ({ "--sana": pisinSana(s) }) as CSSProperties;
const Kysymys = ({ children }: { children: string }) => <h3 className="sp-kysymys" style={sana(children)}>{children}</h3>;
function Kuvaruutu({ kuva, kuvat, luokka = "sp-kuva" }: { kuva: Kuva; kuvat: boolean; luokka?: string }) {
  const laiska = useContext(LaiskatKuvat);
  return <span className={luokka} data-koko={kuva.koko || undefined}>{kuvat && <img src={kuva.src} alt="" loading={laiska ? "lazy" : undefined} decoding="async" style={kuva.pos ? { objectPosition: kuva.pos } : undefined} />}</span>;
}

export function Vastaus({ href, arvo, luokka, onLahto, tassa, children, nimi }: { href: string; arvo: string; luokka: string; onLahto: () => void; tassa?: Osat["tassa"]; children: ReactNode; nimi?: string }) {
  const [odottaa, setOdottaa] = useState(false);
  const paina = (e: MouseEvent) => {
    onLahto();
    if (!tavallinen(e)) return;
    if (tassa) { e.preventDefault(); tassa(arvo); } else setOdottaa(true);
  };
  return <a className={luokka} href={vastausHref(href, arvo)} rel="nofollow" aria-label={nimi} data-odottaa={odottaa || undefined} onClick={paina}>{children}</a>;
}

function KumpiTehtava({ t, ...p }: P<"kumpi">) {
  const laatat = t.laatat && t.laatat.every((l) => l.laji !== "henkilo") ? t.laatat : null;
  return (
    <>
      <Kysymys>{t.kysymys}</Kysymys>
      <div className="sp-pari">
        {t.kohteet.map((nimi, i) => (
          <Vastaus key={nimi} {...p} arvo={String(i + 1)} luokka="sp-vaihto">
            {laatat && p.kuvat ? <Laatta laatta={laatat[i]} ikoni={t.ikoni} /> : laatat ? <span className="k3-laatta" /> : null}
            <span className="sp-nimi" style={sana(nimi)}>{nimi}</span>
          </Vastaus>
        ))}
        <span className="sp-vai" aria-hidden="true">vai</span>
      </div>
    </>
  );
}

function YhdistaTehtava({ t, ...p }: P<"yhdista">) {
  const teksti = (s: string) => <span className="sp-palsta"><span className="sp-teksti" style={sana(s)}>{s}</span></span>;
  return (
    <>
      <Kysymys>{t.kysymys}</Kysymys>
      {t.kuvana ? (
        <div className="sp-yh-kuvina">
          <div className="sp-yh-kuvat" style={{ "--n": t.faktat.length } as CSSProperties}>{t.faktat.map((f, i) => <Vastaus key={i} {...p} arvo={`f${i}`} luokka="sp-yh-ruutu" nimi={`Kuva ${i + 1}`}>{f.kuva && <Kuvaruutu kuva={f.kuva} kuvat={p.kuvat} />}</Vastaus>)}</div>
          <div className="sp-yh-nimet">{t.kohteet.map((k, i) => <Vastaus key={i} {...p} arvo={`k${i}`} luokka="sp-yh-kohde">{teksti(k.nimi)}</Vastaus>)}</div>
        </div>
      ) : (
        <div className="sp-yh">
          <div>{t.kohteet.map((k, i) => <Vastaus key={i} {...p} arvo={`k${i}`} luokka="sp-yh-kohde">{k.kuva && <Kuvaruutu kuva={k.kuva} kuvat={p.kuvat} />}{teksti(k.nimi)}</Vastaus>)}</div>
          <div>{t.faktat.map((f, i) => <Vastaus key={i} {...p} arvo={`f${i}`} luokka="sp-yh-fakta">{teksti(f.teksti)}</Vastaus>)}</div>
        </div>
      )}
    </>
  );
}

function RiviTehtava({ t, ...p }: P<"rivi">) {
  const kuva = (k: RiviKortti) => k.kuva && <Kuvaruutu kuva={{ src: k.kuva }} kuvat={p.kuvat} />;
  return (
    <>
      <div className="sp-rivi-uusi">
        {kuva(t.uusi)}
        <div>
          <p>{t.kysymys}</p>
          <h3 style={sana(t.uusi.nimi)}>{t.uusi.nimi}</h3>
          {t.uusi.tarkenne && <small>{t.uusi.tarkenne}</small>}
        </div>
      </div>
      <div className="sp-rivi">
        {t.paikat.map((teksti, i) => (
          <div key={i}>
            <Vastaus {...p} arvo={String(i)} luokka="sp-paikka">＋ <span>{teksti}</span></Vastaus>
            {t.rivi[i] && <div className="sp-rivi-kortti">{kuva(t.rivi[i])}<span className="sp-palsta"><span className="sp-teksti" style={sana(t.rivi[i].nimi)}>{t.rivi[i].nimi}</span></span><b>{t.rivi[i].arvo}</b></div>}
          </div>
        ))}
      </div>
    </>
  );
}

function ArvausTehtava({ t, href, kuvat, onLahto, tassa, nimet: listat }: P<"arvaus">) {
  const nimet = (t.lista && listat?.[t.lista]) || [];
  const id = useId(), [syote, setSyote] = useState(""), [auki, setAuki] = useState(false), [viesti, setViesti] = useState("");
  const ehdot = auki && syote.trim() ? ehdotukset(nimet, syote, 5) : [];
  const laheta = ({ id: v }: Pick<Kohde, "id">) => { onLahto(); if (tassa) tassa(v); else window.location.assign(vastausHref(href, v)); };
  const arvaa = () => {
    if (!t.lista) return syote.trim() ? laheta({ id: syote.trim() }) : undefined;
    const k = tunnista(nimet, syote) ?? (ehdot.length === 1 ? ehdot[0] : null);
    if (k) return laheta(k);
    setViesti(syote.trim() ? "Nimeä ei löytynyt. Valitse listasta." : "");
    setAuki(true);
  };
  const nappain = (e: KeyboardEvent) => { if (e.key === "Escape") setAuki(false); };
  return (
    <>
      {t.kuva && <Kuvaruutu kuva={t.kuva} kuvat={kuvat} luokka="sp-iso-kuva" />}
      {t.vihje && <h3 className="sp-vihje" style={sana(t.vihje)}>{t.vihje}</h3>}
      {t.lokerot && <ul className="sp-lokerot" aria-hidden="true">{t.lokerot.map((l) => <li key={l}>{l}</li>)}</ul>}
      <form className="sp-arvaus" onSubmit={(e) => { e.preventDefault(); arvaa(); }} onKeyDown={nappain}>
        <div className="sp-haku">
          {/* PELINÄKYMÄSÄÄNTÖ 3: puhelimessa nappirivi kentän yllä (tila varataan, kun kenttä on käytössä), muuten lista kentän alla. */}
          {auki && t.lista && (
            <ul className="sp-ehdotukset" id={id} data-tyhja={!ehdot.length || undefined}>
              {ehdot.map((k) => <li key={k.id}><button type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => laheta(k)}>{k.nimi}</button></li>)}
            </ul>
          )}
          <input
            type="text" value={syote} placeholder={t.kentta} aria-label={t.kentta} maxLength={65} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go"
            aria-controls={ehdot.length ? id : undefined} onFocus={() => setAuki(true)} onChange={(e) => { setSyote(e.target.value); setAuki(true); setViesti(""); }}
          />
        </div>
        <button type="submit">{t.nappi}</button>
      </form>
      <p className="sp-viesti" role="status">{viesti}</p>
    </>
  );
}

const KIRJAIMET = "ABCDEF";
function ValintaTehtava({ t, ...p }: P<"valinta">) {
  const { asettelu } = t, kuvina = asettelu === "kortit";
  return (
    <>
      {t.kuva && <Kuvaruutu kuva={t.kuva} kuvat={p.kuvat} luokka="sp-iso-kuva" />}
      <Kysymys>{t.kysymys}</Kysymys>
      {t.lisa && <p className="sp-lisa">{t.lisa}</p>}
      {t.vihjeet && <ol className="sp-vihjeet">{t.vihjeet.map((v) => <li key={v}>{v}</li>)}</ol>}
      {t.lokerot && <ul className="sp-lokerot" style={{ "--n": t.lokerot.length } as CSSProperties}>{t.lokerot.map((l) => <li key={l}><span className="sp-palsta"><span className="sp-teksti" style={sana(l)}>{l}</span></span></li>)}</ul>}
      <div className="sp-valinnat" data-asettelu={asettelu} data-pitka={t.vaihtoehdot.some((v) => pisinSana(v.teksti) > 10) || undefined} style={{ "--n": t.vaihtoehdot.length } as CSSProperties}>
        {t.vaihtoehdot.map((v, i) => (
          <Vastaus key={i} {...p} arvo={v.arvo ?? String(i + 1)} luokka="sp-valinta">
            {(kuvina || asettelu === "rivit") && v.kuva && <Kuvaruutu kuva={v.kuva} kuvat={p.kuvat} />}
            {asettelu === "vaitteet" && <b aria-hidden="true">{KIRJAIMET[i]}</b>}
            <span className="sp-palsta"><span className="sp-teksti" style={sana(katko(v.teksti))}>{katko(v.teksti)}</span></span>
          </Vastaus>
        ))}
      </div>
    </>
  );
}

const Palansisus = ({ p, kuvat }: { p: Pala; kuvat: boolean }) => (
  <>{p.kuva && <Kuvaruutu kuva={p.kuva} kuvat={kuvat} />}<span className="sp-palsta"><span className="sp-teksti" style={sana(p.nimi)}>{katko(p.nimi, false, 13)}</span>{p.alla && <small>{p.alla}</small>}</span></>
);
function ReittiTehtava({ t, ...p }: P<"reitti">) {
  return (
    <>
      <Kysymys>{t.kysymys}</Kysymys>
      <div className="sp-reitti">
        <div className="sp-paa"><Palansisus p={t.alku} kuvat={p.kuvat} /></div>
        <div className="sp-palat">{t.palat.map((x, i) => <Vastaus key={x.nimi} {...p} arvo={String(i + 1)} luokka="sp-pala"><Palansisus p={x} kuvat={p.kuvat} /></Vastaus>)}</div>
        <div className="sp-paa"><Palansisus p={t.loppu} kuvat={p.kuvat} /></div>
      </div>
    </>
  );
}

/** Sanasokkelo: lähdön viereiset ruudut ovat ensimmäinen siirto. */
function SokkeloTehtava({ t, ...p }: P<"sokkelo">) {
  return (
    <>
      <Kysymys>{t.kysymys}</Kysymys>
      <div className="sp-sokkelo">
        {t.sanat.map((s, i) => {
          const teksti = <span className="sp-palsta"><span className="sp-teksti" style={sana(s)}>{s}</span></span>;
          return i === 1 || i === 4 ? <Vastaus key={i} {...p} arvo={String(i + 1)} luokka="sp-sana">{teksti}</Vastaus> : <span key={i} className="sp-sana" data-rooli={i === 0 ? "lahto" : i === t.maali ? "maali" : undefined}>{teksti}</span>;
        })}
      </div>
    </>
  );
}

/** Pelilaudan alkutilanne. Koko lauta on yksi linkki samaan tehtävään ilman aloitusnäkymää. */
function LautaTehtava({ t, href, kuvat, onLahto, tassa }: P<"lauta">) {
  const [odottaa, setOdottaa] = useState(false);
  return (
    <>
      <Kysymys>{t.kysymys}</Kysymys>
      <a className="sp-lauta" href={href} rel="nofollow" data-tyyppi={t.lauta.tyyppi} data-odottaa={odottaa || undefined} onClick={(e) => { onLahto(); if (!tavallinen(e)) return; if (tassa) { e.preventDefault(); tassa(null); } else setOdottaa(true); }}>
        <Alkulauta l={t.lauta} kuvat={kuvat} />
        <span className="sp-kehote">{t.kehote}</span>
      </a>
    </>
  );
}

function Alkulauta({ l, kuvat }: { l: Lauta; kuvat: boolean }) {
  switch (l.tyyppi) {
    case "kuva": return <Kuvaruutu kuva={l.kuva} kuvat={kuvat} luokka="sp-iso-kuva" />;
    case "sanat": return <span className="sp-sanat" aria-hidden="true">{l.sanat.map((s) => <span key={s} style={sana(s)}>{s}</span>)}</span>;
    case "ruudukko": return (
      <span className="sp-ruudukko" data-muoto={l.muoto} aria-hidden="true" style={{ "--n": l.ruudut[0].length } as CSSProperties}>
        {l.ruudut.flatMap((r, y) => r.map((x, i) => {
          const a = l.alueet?.[y]?.[i], reuna = l.alueet && [a !== l.alueet[y]?.[i + 1] && i < r.length - 1 && "o", a !== l.alueet[y + 1]?.[i] && y < l.ruudut.length - 1 && "a"].filter(Boolean).join("");
          return <i key={`${y}-${i}`} data-alue={a} data-reuna={reuna || undefined} data-tyhja={x == null || undefined}>{x}</i>;
        }))}
      </span>
    );
  }
}

export function TehtavaNakyma({ t, ...p }: Osat & { t: Tehtava }) {
  switch (t.laji) {
    case "kumpi": return <KumpiTehtava t={t} {...p} />;
    case "yhdista": return <YhdistaTehtava t={t} {...p} />;
    case "rivi": return <RiviTehtava t={t} {...p} />;
    case "arvaus": return <ArvausTehtava t={t} {...p} />;
    case "valinta": return <ValintaTehtava t={t} {...p} />;
    case "reitti": return <ReittiTehtava t={t} {...p} />;
    case "sokkelo": return <SokkeloTehtava t={t} {...p} />;
    case "pulma": return <><Kysymys>{t.kysymys}</Kysymys><div className="sp-pulma"><Pulma t={t} auki={p.kuvat} onLahto={p.onLahto} /></div></>;
    case "lauta": return <LautaTehtava t={t} {...p} />;
  }
}
