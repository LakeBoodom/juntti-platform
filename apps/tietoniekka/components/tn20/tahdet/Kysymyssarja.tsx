"use client";
// Tähtivisat (Leijonalegendat, Suomipopin tähdet, Television tutut kasvot) ja kiireetön "Kaikki kasvot ilman kelloa"
// (ALOITA §3–4). Proton kysymysnäkymä: henkilön kuva, kysymys, neljä vaihtoehtoa, iso palaute ja selitys.
// piilota = kuva paljastaisi vastauksen → tähtisymboli, kuva vasta vastauksen jälkeen.
import { useEffect, useMemo, useRef, useState } from "react";
import { TAHDET, TEEMAVISAT } from "@/lib/tahdet/sisalto";
import { arvoitusPaivalle, sekoita } from "@/lib/tahdet/yhteiset";
import { kirjaaTahtipeli } from "@/lib/tahdet/kirjaus";
import Tulosrunko, { Tulosluku, Uudelleen } from "@/components/tn20/jatko/Tulosrunko";
import { useNaytaTulos } from "@/lib/naytaTulos";
import { Kuva, PeliRivi, Tuomio, useTahdet } from "./yhteiset";
import Jatko, { merkitsePelatuksi } from "./Jatko";
import { kirjaaAloitus } from "@/lib/pelimittaus";

type Kysymys = { slug: string; kysymys: string; vaihtoehdot: string[]; oikea: string; selitys: string; piilota?: boolean };

export default function Kysymyssarja({ teema }: { teema: string | null }) {
  const { tahdet, iso, alku, nollaaAlku } = useTahdet();
  const t = teema ? TEEMAVISAT.find((x) => x.slug === teema)! : null;
  const nimi = t?.nimi ?? "Kaikki kasvot";
  const nakyma = teema ? `teema-${teema}` : "kaikki-kasvot";
  /* Edellisen tuloksen kortissa annettu ensimmäinen vastaus: sama kasvo ja samat vaihtoehdot samassa järjestyksessä. */
  const [annettu] = useState(() => alku(nakyma));
  const luo = (): Kysymys[] =>
    t
      ? t.kysymykset
      : sekoita(TAHDET.filter((h) => tahdet[h.slug]?.kuva && h.slug !== arvoitusPaivalle(iso).slug)).map((h) => ({
          slug: h.slug, kysymys: "Kuka hän on?", oikea: h.nimi, vaihtoehdot: h.vaihtoehdot, selitys: h.bio,
        }));
  const [kierros, setKierros] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const kysymykset = useMemo(() => { const k = luo(); return !t && annettu && kierros === 0 ? [...k.filter((x) => x.slug === annettu.slug), ...k.filter((x) => x.slug !== annettu.slug)] : k; }, [teema, kierros]);
  const [n, setN] = useState(0);
  const [pisteet, setPisteet] = useState(0);
  const [valinta, setValinta] = useState<string | null>(null);
  const [valmis, setValmis] = useState(false);
  const lukko = useRef(false);
  const viesti = useRef<HTMLDivElement>(null);
  const seuraavaNappi = useRef<HTMLButtonElement>(null);
  const q = kysymykset[n];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const vaihtoehdot = useMemo(() => (q ? (n === 0 && kierros === 0 && annettu?.vaihtoehdot) || sekoita(q.vaihtoehdot) : []), [q, kierros]);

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
  useEffect(() => {
    if (!annettu) return;
    nollaaAlku();
    vastaa(annettu.valinta);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useNaytaTulos(() => { setPisteet(kysymykset.length - 1); setValmis(true); });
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
      <Tulosrunko
        savy="tahdet" seuraava={<Jatko nyt={nakyma} />} napit={<Uudelleen teksti="Pelaa uudelleen" onClick={uudelleen} />}
        lisaa={teema && (
          <section>
            <h2 className="tl-pieni-h">Visan tähdet</h2>
            <ul className="tl-henkilolinkit">
              {henkilot.map((s) => <li key={s}><a href={tahdet[s].href}>{tahdet[s].nimi}</a></li>)}
            </ul>
          </section>
        )}
      >
        <div className="tr-yla">
          <h1 className="tr-sr">{nimi}: {pisteet}/{kysymykset.length} oikein</h1>
          <Tulosluku n={pisteet} kaikki={kysymykset.length}>oikein<small>{nimi}</small></Tulosluku>
          {pisteet === kysymykset.length && <p className="tr-lause">Täydet pisteet!</p>}
        </div>
      </Tulosrunko>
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
