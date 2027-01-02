"use client";
// KUKA KUULUU JOUKKOON? (02-PELIT): kolme lähtönimeä ja kuusi vaihtoehtoa, joista valitaan kaksi. Kolme tehtävää, kolme
// tarkistusta kutakin kohti. Kerro, osuiko toinen vai ei kumpikaan. Yksi vihje. Ratkaisussa kaikki viisi ja perustelu
// myös väärän vastauksen jälkeen. Yksi piste ratkaistusta tehtävästä, enintään 3.
import { useMemo, useRef, useState } from "react";
import type { Tehtava } from "@/lib/alypelit/paiva";
import { arpoja, sekoitettu } from "@/lib/alypelit/jako";
import { Palaute, Tila, useAlku, type LautaProps } from "./yhteiset";

type T = Extract<Tehtava, { peli: "joukko" }>;
const YRITYKSIA = 3;

export default function Joukko({ t, onAloitus, onValmis, alku }: LautaProps<T>) {
  const s = t.sarja;
  const paikat = s.otsikko === "Mitkä kuuluvat joukkoon?";
  const [askel, setAskel] = useState(0);
  const [pisteet, setPisteet] = useState(0);
  const [valitut, setValitut] = useState<string[]>([]);
  const [yritykset, setYritykset] = useState(0);
  const [vihje, setVihje] = useState(false);
  const [viesti, setViesti] = useState("");
  const [tulos, setTulos] = useState<boolean | null>(null);
  const aloitettu = useRef(false);
  const e = s.tehtavat[askel];
  const vaihtoehdot = useMemo(() => sekoitettu([...e.oikeat, ...e.vaarat], arpoja(`${s.id}:${askel}`)), [e, s.id, askel]);

  function valitse(n: string) {
    if (tulos !== null) return;
    if (!aloitettu.current) { aloitettu.current = true; onAloitus(); }
    setViesti("");
    setValitut((v) => (v.includes(n) ? v.filter((x) => x !== n) : v.length < 2 ? [...v, n] : v));
  }

  useAlku(alku, (i) => { if (vaihtoehdot[i]) valitse(vaihtoehdot[i]); });

  function tarkista() {
    if (valitut.length !== 2 || tulos !== null) return;
    const osumat = valitut.filter((n) => (e.oikeat as string[]).includes(n)).length;
    if (osumat === 2) { setTulos(true); setPisteet((p) => p + 1); return; }
    const y = yritykset + 1;
    setYritykset(y);
    if (y >= YRITYKSIA) { setTulos(false); return; }
    setViesti(`${osumat === 1 ? "Toinen sopii joukkoon." : "Kumpikaan ei sovi joukkoon."} Yrityksiä jäljellä ${YRITYKSIA - y}.`);
  }

  function jatka() {
    if (askel + 1 === s.tehtavat.length) {
      onValmis({
        pisteet, max: s.tehtavat.length,
        ratkaisut: <div>{s.tehtavat.map((x, i) => <div key={i} className="aly-ryhma"><b>{[...x.lahto, ...x.oikeat].join(" · ")}</b>{x.perustelu}</div>)}</div>,
      });
      return;
    }
    setAskel(askel + 1); setValitut([]); setYritykset(0); setVihje(false); setViesti(""); setTulos(null);
  }

  return (
    <div>
      <Tila vasen={`${askel + 1}/${s.tehtavat.length}`} oikea={`${pisteet} oikein`} />
      <h1 className="aly-kysymys">{paikat ? "Mitkä kaksi paikkaa puuttuvat?" : "Ketkä kaksi puuttuvat?"}</h1>
      {tulos === null && <p className="aly-ohje">Mikä yhdistää näitä kolmea? Valitse kaksi muuta samaan joukkoon.</p>}
      <div className="aly-lahto">{e.lahto.map((n) => <b key={n}>{n}</b>)}</div>
      <div className="aly-ruudukko kaksi">
        {vaihtoehdot.map((n) => {
          const oikea = (e.oikeat as string[]).includes(n);
          const luokka = tulos === null ? "" : oikea ? " on-oikein" : valitut.includes(n) ? " on-vaarin" : "";
          return (
            <button key={n} type="button" className={`aly-ruutu${luokka}`} aria-pressed={valitut.includes(n)} disabled={tulos !== null} onClick={() => valitse(n)}>
              {tulos !== null && oikea ? "✓ " : ""}{n}
            </button>
          );
        })}
      </div>
      {tulos === null ? (
        <>
          <div className="aly-status" role="status">{viesti}</div>
          <button type="button" className="aly-cta ei-nuolta" onClick={tarkista} disabled={valitut.length !== 2}>Tarkista · {valitut.length}/2</button>
          <div className="aly-napit">
            {vihje ? <p className="aly-ohje" role="status">Vihje: {e.vihje}</p> : <button type="button" className="aly-linkki" onClick={() => setVihje(true)}>Vihje</button>}
          </div>
        </>
      ) : (
        <>
          <Palaute ok={tulos} otsikko={tulos ? "✓ Oikein" : "Ratkaisu"}>{e.perustelu} {[...e.lahto, ...e.oikeat].join(", ")}.</Palaute>
          <button type="button" className="aly-cta ei-nuolta" onClick={jatka} autoFocus>{askel + 1 === s.tehtavat.length ? "Katso tulos" : "Jatka"}</button>
        </>
      )}
    </div>
  );
}
