"use client";
// LÖYDÄ YHTEYS (02-PELIT): 12 sekoitettua kohdetta, kolme neljän ryhmää. Valitse neljä, tarkista, sekoita tai tyhjennä.
// Oikea ryhmä lukitaan ja nimetään. Kolme neljästä → "Yksi pielessä". Sama väärä nelikko eri järjestyksessä ei maksa
// uutta yritystä. Neljäs eri virhe tai kaikki ryhmät päättää pelin. Pisteet 0–3.
import { useMemo, useState } from "react";
import type { Tehtava } from "@/lib/alypelit/paiva";
import { arpoja, sekoitettu } from "@/lib/alypelit/jako";
import { Palaute, Tila, useAlku, type LautaProps } from "./yhteiset";

type T = Extract<Tehtava, { peli: "loyda-yhteys" }>;
const VIRHEITA = 4;

export default function LoydaYhteys({ t, onAloitus, onValmis, alku }: LautaProps<T>) {
  const r = t.ruudukko;
  const kohteet = useMemo(() => r.ryhmat.flatMap((g, gi) => g.kohteet.map((k) => ({ k, g: gi }))), [r]);
  const [jarjestys, setJarjestys] = useState(() => sekoitettu(kohteet.map((_, i) => i), arpoja(r.id)));
  const [valitut, setValitut] = useState<number[]>([]);
  const [loydetyt, setLoydetyt] = useState<number[]>([]);
  const [kokeillut, setKokeillut] = useState<string[]>([]);
  const [virheet, setVirheet] = useState(0);
  const [viesti, setViesti] = useState("");
  const [aloitettu, setAloitettu] = useState(false);
  const musiikki = r.laji === "musiikki";

  const ratkaisut = (
    <div>{r.ryhmat.map((g) => <div key={g.nimi} className="aly-ryhma"><b>{g.nimi}</b>{g.kohteet.join(" · ")}</div>)}</div>
  );

  function valitse(i: number) {
    if (!aloitettu) { setAloitettu(true); onAloitus(); }
    setViesti("");
    setValitut((v) => (v.includes(i) ? v.filter((x) => x !== i) : v.length < 4 ? [...v, i] : v));
    if (valitut.length >= 4 && !valitut.includes(i)) setViesti("Vaihda valinta napauttamalla valittua kohdetta.");
  }

  useAlku(alku, (i) => { if (jarjestys[i] !== undefined) valitse(jarjestys[i]); });

  function tarkista() {
    if (valitut.length !== 4) return;
    const avain = valitut.slice().sort((a, b) => a - b).join();
    const paras = Math.max(...r.ryhmat.map((_, g) => valitut.filter((i) => kohteet[i].g === g).length));
    if (paras === 4) {
      const g = kohteet[valitut[0]].g;
      const l = [...loydetyt, g];
      setLoydetyt(l);
      setValitut([]);
      if (l.length === 3) onValmis({ pisteet: 3, max: 3, ratkaisut });
      return;
    }
    if (kokeillut.includes(avain)) { setViesti("Kokeilit jo tätä yhdistelmää."); return; }
    setKokeillut((k) => [...k, avain]);
    const v = virheet + 1;
    setVirheet(v);
    if (v >= VIRHEITA) { onValmis({ pisteet: loydetyt.length, max: 3, ratkaisut }); return; }
    setViesti(paras === 3 ? "Yksi pielessä. Vaihda yksi kohde." : "Kohteet kuuluvat eri ryhmiin. Kokeile uudelleen.");
  }

  const jaljella = jarjestys.filter((i) => !loydetyt.includes(kohteet[i].g));

  return (
    <div>
      <Tila vasen={`${loydetyt.length}/3 ryhmää`} oikea={`${VIRHEITA - virheet} virhettä jäljellä`} />
      <h1 className="aly-kysymys">{musiikki ? "Mitkä neljä biisiä ovat saman bändin?" : "Mitkä neljä kuuluvat yhteen?"}</h1>
      <p className="aly-ohje">{r.ohje}</p>
      {loydetyt.map((g) => (
        <div key={g} className="aly-ryhma"><b>✓ {r.ryhmat[g].nimi}</b>{r.ryhmat[g].kohteet.join(" · ")}</div>
      ))}
      <div className="aly-ruudukko">
        {jaljella.map((i) => (
          <button key={i} type="button" className="aly-ruutu" aria-pressed={valitut.includes(i)} onClick={() => valitse(i)}>
            {kohteet[i].k}
          </button>
        ))}
      </div>
      <div className="aly-status" role="status">{viesti}</div>
      {viesti.startsWith("Yksi pielessä") && <Palaute ok={false} otsikko="Lähellä!" />}
      <button type="button" className="aly-cta ei-nuolta" onClick={tarkista} disabled={valitut.length !== 4}>
        Tarkista ryhmä · {valitut.length}/4
      </button>
      <div className="aly-napit">
        <button type="button" className="aly-linkki" onClick={() => setJarjestys((j) => sekoitettu(j, Math.random))}>Sekoita</button>
        <button type="button" className="aly-linkki" onClick={() => { setValitut([]); setViesti(""); }}>Poista valinnat</button>
      </div>
    </div>
  );
}
