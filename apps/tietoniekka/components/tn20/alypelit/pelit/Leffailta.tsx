"use client";
// KUKA ISTUU MISSÄ? / Leffailta (02-PELIT): viisi ystävää, viisi numeroitua istuinta vasemmalta oikealle. Korostettu
// aktiivinen paikka, valitse henkilö, korjaa ja vaihda. Vihjeet näkyvät jatkuvasti. Tarkistus vasta täydestä rivistä;
// virheestä kerrotaan montako istuu oikein. Kolme yritystä pulmaa kohti, kolme pulmaa, enintään 3 oikein.
import { useRef, useState } from "react";
import type { Tehtava } from "@/lib/alypelit/paiva";
import type { LeffaVihje } from "@/lib/alypelit/tyypit";
import { Palaute, Tila, type LautaProps } from "./yhteiset";

type T = Extract<Tehtava, { peli: "leffailta" }>;
const YRITYKSIA = 3;
const TASO = ["", "Alkulämmittely", "Pähkinä", "Haaste"];

/** Genetiivi: nimi + n (sisältö käyttää vain nimiä, joiden genetiivi muodostuu näin). */
const gen = (n: string) => `${n}n`;

export function vihjeTeksti([tyyppi, a, b]: LeffaVihje, nimet: string[]): string {
  const x = nimet[a], y = nimet[b];
  switch (tyyppi) {
    case 0: return `${x} istuu keskellä.`;
    case 1: return `${x} istuu jommassakummassa päässä.`;
    case 2: return `${x} istuu heti ${gen(y)} vasemmalla puolella.`;
    case 3: return `${x} istuu jossain ${gen(y)} vasemmalla puolella.`;
    case 4: return `${gen(x)} ja ${gen(y)} välissä istuu yksi ystävä.`;
    case 5: return `${x} ja ${y} istuvat vierekkäin.`;
    case 6: return `${x} ja ${y} eivät istu vierekkäin.`;
  }
}

export default function Leffailta({ t, onAloitus, onValmis }: LautaProps<T>) {
  const [askel, setAskel] = useState(0);
  const [pisteet, setPisteet] = useState(0);
  const [paikat, setPaikat] = useState<(number | null)[]>(Array(5).fill(null));
  const [aktiivinen, setAktiivinen] = useState(0);
  const [yritykset, setYritykset] = useState(0);
  const [viesti, setViesti] = useState("");
  const [tulos, setTulos] = useState<boolean | null>(null);
  const aloitettu = useRef(false);
  const p = t.pulmat[askel];

  function aloita() {
    if (!aloitettu.current) { aloitettu.current = true; onAloitus(); }
  }

  function istuin(i: number) {
    if (tulos !== null) return;
    setViesti("");
    /* Kahden täytetyn paikan napautus peräkkäin vaihtaa paikat. */
    if (i !== aktiivinen && paikat[aktiivinen] != null && paikat[i] != null) {
      const u = paikat.slice();
      [u[aktiivinen], u[i]] = [u[i], u[aktiivinen]];
      setPaikat(u);
      const tyhja = u.indexOf(null);
      setAktiivinen(tyhja >= 0 ? tyhja : i);
      return;
    }
    setAktiivinen(i);
  }

  function nimi(n: number) {
    if (tulos !== null) return;
    aloita();
    setViesti("");
    const u = paikat.slice();
    const vanha = u.indexOf(n);
    if (vanha >= 0) u[vanha] = u[aktiivinen];
    u[aktiivinen] = n;
    setPaikat(u);
    const tyhja = u.indexOf(null);
    if (tyhja >= 0) setAktiivinen(tyhja);
  }

  function tarkista() {
    if (paikat.includes(null) || tulos !== null) return;
    const oikein = paikat.filter((n, i) => n === p.ratkaisu[i]).length;
    if (oikein === 5) { setTulos(true); setPisteet((x) => x + 1); return; }
    const y = yritykset + 1;
    setYritykset(y);
    if (y >= YRITYKSIA) { setTulos(false); setPaikat([...p.ratkaisu]); return; }
    setViesti(`${oikein}/5 istuu oikealla paikalla. Yrityksiä jäljellä ${YRITYKSIA - y}.`);
  }

  function jatka() {
    if (askel + 1 === t.pulmat.length) {
      onValmis({
        pisteet, max: t.pulmat.length,
        ratkaisut: <div>{t.pulmat.map((x) => <div key={x.id} className="aly-ryhma"><b>{TASO[x.vaikeus]}</b>{x.ratkaisu.map((n) => x.nimet[n]).join(" · ")}</div>)}</div>,
      });
      return;
    }
    setAskel(askel + 1); setPaikat(Array(5).fill(null)); setAktiivinen(0); setYritykset(0); setViesti(""); setTulos(null);
  }

  return (
    <div>
      <Tila vasen={`${askel + 1}/${t.pulmat.length} · ${TASO[p.vaikeus]}`} oikea={`${pisteet} oikein`} />
      <h1 className="aly-kysymys">Kuka istuu missä?</h1>
      {tulos === null && <p className="aly-ohje">Valitse nimi korostetulle paikalle. Vaihda kahden paikkaa napauttamalla istuimia peräkkäin.</p>}
      <div className="aly-valkokangas" aria-hidden="true">Valkokangas</div>
      <div className="aly-istuimet">
        {paikat.map((n, i) => (
          <button
            key={i} type="button" className={`aly-istuin${tulos !== null ? " on-oikein" : ""}`}
            aria-current={tulos === null && aktiivinen === i ? "true" : undefined}
            aria-label={`Paikka ${i + 1}: ${n == null ? "tyhjä" : p.nimet[n]}`}
            onClick={() => istuin(i)} disabled={tulos !== null}
          >
            <small>{i + 1}</small>
            <span>{n == null ? "＋" : p.nimet[n]}</span>
          </button>
        ))}
      </div>
      {tulos === null ? (
        <>
          <div className="aly-nimipankki" aria-label="Ystävät">
            {p.nimet.map((x, n) => (
              <button key={x} type="button" className={paikat.includes(n) ? "on-kaytetty" : ""} onClick={() => nimi(n)}>{x}</button>
            ))}
          </div>
          <div className="aly-status" role="status">{viesti}</div>
        </>
      ) : (
        <Palaute ok={tulos} otsikko={tulos ? "✓ Oikein!" : "Ratkaisu"}>{tulos ? "Kaikki vihjeet täsmäävät." : "Näet oikean järjestyksen yllä."}</Palaute>
      )}
      <ol className="aly-vihjeet">
        {p.vihjeet.map((v, i) => <li key={i}>{vihjeTeksti(v, p.nimet)}</li>)}
      </ol>
      {tulos === null ? (
        <>
          <button type="button" className="aly-cta ei-nuolta" onClick={tarkista} disabled={paikat.includes(null)}>Tarkista järjestys</button>
          <div className="aly-napit">
            <button type="button" className="aly-linkki" onClick={() => { setPaikat(Array(5).fill(null)); setAktiivinen(0); setViesti(""); }}>Tyhjennä paikat</button>
          </div>
        </>
      ) : (
        <button type="button" className="aly-cta ei-nuolta" onClick={jatka} autoFocus>{askel + 1 === t.pulmat.length ? "Katso tulos" : "Jatka"}</button>
      )}
    </div>
  );
}
