"use client";
// SEURAAVAN PELIN TEHTÄVÄ: pelikohtainen näkymä kortin sisällä. Jokainen vastaus on linkki samaan peliin (?valinta=), joten se toimii myös
// uuteen välilehteen. Tekstien koko lasketaan pisimmästä sanasta (KORTTISÄÄNTÖ).
/* eslint-disable @next/next/no-img-element */
import { useId, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Laatta } from "@/components/tn20/kumpi15/Kuviot";
import { pisinSana } from "@/components/tn20/kumpi15/PeliPalkki";
import { vastausHref, type Kuva, type RiviKortti, type Tehtava } from "@/lib/seuraavapeli/tyypit";
import { ehdotukset, tunnista } from "@/lib/vihjepeli/arvonta";
import type { Kohde } from "@/lib/vihjepeli/tyypit";

type Osat = { href: string; /** Piilossa olevan aiheen kuvia ei ladata. */ kuvat: boolean; onLahto: () => void; nimet?: Kohde[] };
type P<L extends Tehtava["laji"]> = Osat & { t: Extract<Tehtava, { laji: L }> };

const sana = (s: string) => ({ "--sana": pisinSana(s) }) as CSSProperties;
const Kysymys = ({ children }: { children: string }) => <h3 className="sp-kysymys" style={sana(children)}>{children}</h3>;
const Kuvaruutu = ({ kuva, kuvat, luokka = "sp-kuva" }: { kuva: Kuva; kuvat: boolean; luokka?: string }) => (
  <span className={luokka} data-koko={kuva.koko || undefined}>{kuvat && <img src={kuva.src} alt="" decoding="async" style={kuva.pos ? { objectPosition: kuva.pos } : undefined} />}</span>
);

function Vastaus({ href, arvo, luokka, onLahto, children, nimi }: { href: string; arvo: string; luokka: string; onLahto: () => void; children: ReactNode; nimi?: string }) {
  const [odottaa, setOdottaa] = useState(false);
  return <a className={luokka} href={vastausHref(href, arvo)} rel="nofollow" aria-label={nimi} data-odottaa={odottaa || undefined} onClick={(e) => { if (!(e.metaKey || e.ctrlKey || e.shiftKey)) setOdottaa(true); onLahto(); }}>{children}</a>;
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
            <Vastaus {...p} arvo={String(i)} luokka="sp-paikka">＋ {teksti}</Vastaus>
            {t.rivi[i] && <div className="sp-rivi-kortti">{kuva(t.rivi[i])}<span className="sp-palsta"><span className="sp-teksti" style={sana(t.rivi[i].nimi)}>{t.rivi[i].nimi}</span></span><b>{t.rivi[i].arvo}</b></div>}
          </div>
        ))}
      </div>
    </>
  );
}

function ArvausTehtava({ t, href, onLahto, nimet = [] }: P<"arvaus">) {
  const id = useId(), [syote, setSyote] = useState(""), [auki, setAuki] = useState(false), [viesti, setViesti] = useState("");
  const ehdot = auki && syote.trim() ? ehdotukset(nimet, syote, 5) : [];
  const laheta = (k: Kohde) => { onLahto(); window.location.assign(vastausHref(href, k.id)); };
  const arvaa = () => {
    const k = tunnista(nimet, syote) ?? (ehdot.length === 1 ? ehdot[0] : null);
    if (k) return laheta(k);
    setViesti(syote.trim() ? "Nimeä ei löytynyt. Valitse listasta." : "");
    setAuki(true);
  };
  const nappain = (e: KeyboardEvent) => { if (e.key === "Escape") setAuki(false); };
  return (
    <>
      {t.vihje && <h3 className="sp-vihje" style={sana(t.vihje)}>{t.vihje}</h3>}
      {t.lokerot && <ul className="sp-lokerot" aria-hidden="true">{t.lokerot.map((l) => <li key={l}>{l}</li>)}</ul>}
      <form className="sp-arvaus" onSubmit={(e) => { e.preventDefault(); arvaa(); }} onKeyDown={nappain}>
        <div className="sp-haku">
          {ehdot.length > 0 && (
            <ul className="sp-ehdotukset" id={id}>
              {ehdot.map((k) => <li key={k.id}><button type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => laheta(k)}>{k.nimi}</button></li>)}
            </ul>
          )}
          <input
            type="text" value={syote} placeholder={t.kentta} aria-label={t.kentta} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go"
            aria-controls={ehdot.length ? id : undefined} onFocus={() => setAuki(true)} onChange={(e) => { setSyote(e.target.value); setAuki(true); setViesti(""); }}
          />
        </div>
        <button type="submit">{t.nappi}</button>
      </form>
      <p className="sp-viesti" role="status">{viesti}</p>
    </>
  );
}

export function TehtavaNakyma({ t, ...p }: Osat & { t: Tehtava }) {
  switch (t.laji) {
    case "kumpi": return <KumpiTehtava t={t} {...p} />;
    case "yhdista": return <YhdistaTehtava t={t} {...p} />;
    case "rivi": return <RiviTehtava t={t} {...p} />;
    case "arvaus": return <ArvausTehtava t={t} {...p} />;
  }
  return null;
}
