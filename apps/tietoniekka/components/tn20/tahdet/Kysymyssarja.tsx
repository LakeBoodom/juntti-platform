"use client";
// Tähtivisat (Leijonalegendat, Suomipopin tähdet, Television tutut kasvot) ja kiireetön "Kaikki kasvot ilman kelloa"
// (ALOITA §3–4). Proton kysymysnäkymä: henkilön kuva, kysymys, neljä vaihtoehtoa, iso palaute ja selitys.
// piilota = kuva paljastaisi vastauksen → tähtisymboli, kuva vasta vastauksen jälkeen.
import { useMemo, useRef, useState } from "react";
import { TAHDET, TEEMAVISAT } from "@/lib/tahdet/sisalto";
import { arvoitusPaivalle, sekoita } from "@/lib/tahdet/yhteiset";
import { kirjaaTahtipeli } from "@/lib/tahdet/kirjaus";
import { Kuva, PeliRivi, Tuomio, useTahdet } from "./yhteiset";
import Jatko, { merkitsePelatuksi, useJatkoKohde } from "./Jatko";
import { kirjaaAloitus } from "@/lib/pelimittaus";

type Kysymys = { slug: string; kysymys: string; vaihtoehdot: string[]; oikea: string; selitys: string; piilota?: boolean };

export default function Kysymyssarja({ teema }: { teema: string | null }) {
  const { tahdet, iso, avaa, sulje } = useTahdet();
  const t = teema ? TEEMAVISAT.find((x) => x.slug === teema)! : null;
  const nimi = t?.nimi ?? "Kaikki kasvot";
  const luo = (): Kysymys[] =>
    t
      ? t.kysymykset
      : sekoita(TAHDET.filter((h) => tahdet[h.slug]?.kuva && h.slug !== arvoitusPaivalle(iso).slug)).map((h) => ({
          slug: h.slug, kysymys: "Kuka hän on?", oikea: h.nimi, vaihtoehdot: h.vaihtoehdot, selitys: h.bio,
        }));
  const [kierros, setKierros] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const kysymykset = useMemo(luo, [teema, kierros]);
  const [n, setN] = useState(0);
  const [pisteet, setPisteet] = useState(0);
  const [valinta, setValinta] = useState<string | null>(null);
  const [valmis, setValmis] = useState(false);
  const lukko = useRef(false);
  const viesti = useRef<HTMLDivElement>(null);
  const seuraavaNappi = useRef<HTMLButtonElement>(null);
  const q = kysymykset[n];
  const nakyma = teema ? `teema-${teema}` : "kaikki-kasvot";
  const jatko = useJatkoKohde(nakyma);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const vaihtoehdot = useMemo(() => (q ? sekoita(q.vaihtoehdot) : []), [q, kierros]);

  const vastaa = (x: string) => {
    if (lukko.current) return;
    lukko.current = true;
    kirjaaAloitus("tahtivisa", teema ?? "kaikki-kasvot");
    setValinta(x);
    if (x === q.oikea) setPisteet((p) => p + 1);
    /* Palaute näkyviin; Seuraava on mobiilissa kiinteä alapalkki, desktopilla heti palautteen alla. */
    requestAnimationFrame(() => {
      viesti.current?.scrollIntoView({ block: "nearest" });
      seuraavaNappi.current?.focus({ preventScroll: true });
    });
  };
  const seuraava = () => {
    if (n + 1 < kysymykset.length) {
      setN(n + 1);
      setValinta(null);
      lukko.current = false;
      window.scrollTo({ top: document.getElementById("tl-peli")?.offsetTop ?? 0 });
      return;
    }
    merkitsePelatuksi(nakyma);
    setValmis(true);
    kirjaaTahtipeli({ peli: "tahtivisa", avain: teema ?? "kaikki-kasvot", oikein: pisteet, yhteensa: kysymykset.length });
  };
  const uudelleen = () => {
    setKierros((k) => k + 1);
    setN(0);
    setPisteet(0);
    setValinta(null);
    setValmis(false);
    lukko.current = false;
  };

  if (valmis) {
    const henkilot = [...new Set(kysymykset.map((k) => k.slug))].filter((s) => tahdet[s]).slice(0, 12);
    return (
      <div className="tl-game">
        <small>{nimi}</small>
        <div className="tl-stars">{pisteet} / {kysymykset.length}</div>
        <h2>{pisteet === kysymykset.length ? "Täydet pisteet!" : "Vielä yksi kierros?"}</h2>
        <Jatko nyt={nakyma} />
        <button type="button" className="tl-row" onClick={uudelleen}>Pelaa uudelleen <span aria-hidden="true">↻</span></button>
        {TEEMAVISAT.filter((x) => x.slug !== teema && `teema-${x.slug}` !== jatko).map((x) => (
          <a key={x.slug} className="tl-row" href={`#peli-teema-${x.slug}`} onClick={(e) => { e.preventDefault(); avaa(`teema-${x.slug}`); }}>
            {x.nimi} <span aria-hidden="true">→</span>
          </a>
        ))}
        {teema && (
          <>
            <h3 className="tl-pieni-h">Visan tähdet</h3>
            <ul className="tl-henkilolinkit">
              {henkilot.map((s) => <li key={s}><a href={tahdet[s].href}>{tahdet[s].nimi}</a></li>)}
            </ul>
          </>
        )}
        <button type="button" className="tl-long" onClick={sulje}>Kaikki pelit <span aria-hidden="true">→</span></button>
      </div>
    );
  }

  const vastattu = valinta !== null;
  const ok = valinta === q.oikea;
  return (
    <div className="tl-game" data-vastattu={vastattu || undefined}>
      <PeliRivi nimi={nimi}>
        <strong>{n + 1} / {kysymykset.length}</strong>
      </PeliRivi>
      <div className="tl-track" aria-hidden="true"><div style={{ transform: `scaleX(${(n + 1) / kysymykset.length})` }} /></div>
      {q.piilota && !vastattu ? <div className="tl-stars" aria-hidden="true">♫</div> : <Kuva slug={q.slug} lataa="eager" />}
      <h2>{q.kysymys}</h2>
      <div className="tl-options">
        {vaihtoehdot.map((x) => (
          <button key={x} type="button" disabled={vastattu} className={vastattu ? (x === q.oikea ? "good" : x === valinta ? "bad" : "") : ""} onClick={() => vastaa(x)}>
            {x}
          </button>
        ))}
      </div>
      <div className="tl-msg" ref={viesti}>
        {vastattu && (
          <>
            <Tuomio ok={ok} otsikko={ok ? "Oikein!" : "Oikea vastaus"} arvo={ok ? "" : q.oikea} />
            <p>{q.selitys || q.oikea}</p>
            <div className="tl-seuraava-palkki">
              <button type="button" className="tl-cta tl-seuraava" onClick={seuraava} ref={seuraavaNappi}>
                {n === kysymykset.length - 1 ? "Näytä tulos" : "Seuraava kysymys"} <span aria-hidden="true">→</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
