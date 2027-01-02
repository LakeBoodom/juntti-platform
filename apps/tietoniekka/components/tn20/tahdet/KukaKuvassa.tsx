"use client";
// KUKA KUVASSA? — nopeuspeli (Tähdet ja legendat, ALOITA §3). Kymmenen eri kasvoa, neljä vaihtoehtoa, 4,0 s kuvaa
// kohti. Kello käynnistyy vasta, kun kuva on purettu ja vaihtoehdot näkyvissä; seuraava kuva esiladataan.
// Viallinen kuva ohitetaan ilman menetettyä yritystä (tilalle uusi kasvo). Oikeasta 100 p + 20 p jokaisesta
// täydestä jäljellä olevasta sekunnista (enintään 160 p/kuva); väärä tai myöhästynyt 0. Vastaus lukitaan kerran,
// iso palaute, automaattinen siirtymä. Ajastimet perutaan poistuttaessa (lippu + clearTimeout/cancelAnimationFrame).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TAHDET } from "@/lib/tahdet/sisalto";
import { arvoitusPaivalle, sekoita } from "@/lib/tahdet/yhteiset";
import { kirjaaTahtipeli } from "@/lib/tahdet/kirjaus";
import Tulosrunko, { Tulosluku, Uudelleen } from "@/components/tn20/jatko/Tulosrunko";
import { useNaytaTulos } from "@/lib/naytaTulos";
import { PeliRivi, Tuomio, useTahdet } from "./yhteiset";
import Jatko, { merkitsePelatuksi, nollaaHeti, onkoHeti } from "./Jatko";
import { kirjaaAloitus } from "@/lib/pelimittaus";

const KESTO = 4000;
export const pisteetJaljella = (jaljella: number) => (jaljella > 0 ? 100 + 20 * Math.min(3, Math.floor(jaljella / 1000)) : 0);

/* Kierrosten välinen pakka: samat kasvot eivät toistu ennen kuin kaikki on nähty. */
let pakka: string[] = [];
function nosta(n: number, pois: Set<string>): string[] {
  const out: string[] = [];
  while (out.length < n) {
    if (!pakka.length) pakka = sekoita(TAHDET.map((t) => t.slug).filter((s) => !pois.has(s)));
    const s = pakka.shift();
    if (s && !out.includes(s)) out.push(s);
    if (!pakka.length && out.length < n && TAHDET.length - pois.size <= out.length) break;
  }
  return out;
}

/** Jatkonosto näyttää seuraavan kierroksen kolme ensimmäistä kasvoa: pakka täytetään, mutta mitään ei nosteta. */
export function kurkista(n: number, pois: Set<string>): string[] {
  if (pakka.length < 10) pakka = [...pakka, ...sekoita(TAHDET.map((t) => t.slug).filter((s) => !pois.has(s) && !pakka.includes(s)))];
  pakka = pakka.filter((s) => !pois.has(s));
  return pakka.slice(0, n);
}

type Vaihe = "valmis" | "laskenta" | "peli" | "tulos";
type Tulos = { slug: string; ok: boolean; pts: number };

export default function KukaKuvassa() {
  const { tahdet, iso, avaa } = useTahdet();
  const [vaihe, setVaihe] = useState<Vaihe>("valmis");
  const [laskuri, setLaskuri] = useState(3);
  const [kohteet, setKohteet] = useState<string[]>([]);
  const [n, setN] = useState(0);
  const [tulokset, setTulokset] = useState<Tulos[]>([]);
  const [vastaus, setVastaus] = useState<{ valinta: string | null; ok: boolean; pts: number; myohassa: boolean } | null>(null);
  const [auki, setAuki] = useState(false);

  const lippu = useRef(0);
  const ajastin = useRef<ReturnType<typeof setTimeout>>(undefined);
  const kehys = useRef(0);
  const asti = useRef(0);
  const lukittu = useRef(true);
  const kello = useRef<HTMLElement>(null);
  const palkki = useRef<HTMLDivElement>(null);
  const kuva = useRef<HTMLImageElement>(null);
  const kaytetyt = useRef(new Set<string>());
  /** Kuvan indeksi, jolle kello on jo käynnistetty (ei tuplakäynnistystä). */
  const kaynnistetty = useRef(-1);
  const osumaRef = useRef<(v: string | null) => void>(() => {});

  const pysayta = useCallback(() => {
    lippu.current++;
    clearTimeout(ajastin.current);
    cancelAnimationFrame(kehys.current);
    lukittu.current = true;
  }, []);
  useEffect(() => pysayta, [pysayta]);
  /* Jatkonostosta tultaessa suoraan lähtölaskentaan. */
  useEffect(() => {
    if (onkoHeti()) aloita();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pois = new Set([arvoitusPaivalle(iso).slug, ...TAHDET.filter((t) => !tahdet[t.slug]?.kuva).map((t) => t.slug)]);

  const aloita = () => {
    pysayta();
    const lista = nosta(10, pois);
    kaytetyt.current = new Set(lista);
    setKohteet(lista);
    setTulokset([]);
    setN(0);
    setVastaus(null);
    setAuki(false);
    kaynnistetty.current = -1;
    setLaskuri(3);
    setVaihe("laskenta");
    const id = lippu.current;
    let c = 3;
    const askel = () => {
      if (id !== lippu.current) return;
      c--;
      if (c <= 0) {
        nollaaHeti();
        return setVaihe("peli");
      }
      setLaskuri(c);
      ajastin.current = setTimeout(askel, 700);
    };
    ajastin.current = setTimeout(askel, 700);
    /* Ensimmäinen kuva latautumaan lähtölaskennan aikana. */
    const eka = tahdet[lista[0]]?.kuva;
    if (eka) new Image().src = eka;
  };

  useNaytaTulos(() => { setTulokset(nosta(10, pois).map((slug, i) => ({ slug, ok: i < 7, pts: i < 7 ? 140 : 0 }))); setVaihe("tulos"); });

  const nykyinen = kohteet[n];

  /* Uusi kuva: vaihtoehdot sekaisin; napit lukossa, kunnes kuva on purettu ja kello käynnistyy. */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const vaihtoehdot = useMemo(() => (nykyinen ? sekoita(TAHDET.find((t) => t.slug === nykyinen)!.vaihtoehdot) : []), [nykyinen, n, kohteet.length]);
  useEffect(() => {
    if (vaihe !== "peli") return;
    const seuraava = kohteet[n + 1] && tahdet[kohteet[n + 1]]?.kuva;
    if (seuraava) new Image().src = seuraava;
  }, [vaihe, n, kohteet, tahdet]);

  const kaynnista = useCallback(() => {
    const id = ++lippu.current;
    requestAnimationFrame(() => {
      if (id !== lippu.current) return;
      lukittu.current = false;
      setAuki(true);
      asti.current = performance.now() + KESTO;
      const tick = () => {
        if (id !== lippu.current || lukittu.current) return;
        const jaljella = Math.max(0, asti.current - performance.now());
        if (kello.current) kello.current.textContent = `${(Math.ceil(jaljella / 100) / 10).toFixed(1).replace(".", ",")} s`;
        if (palkki.current) {
          palkki.current.style.transform = `scaleX(${jaljella / KESTO})`;
          if (jaljella < 1500) palkki.current.dataset.loppu = "";
        }
        if (jaljella <= 0) return osumaRef.current(null);
        kehys.current = requestAnimationFrame(tick);
      };
      tick();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Kuva valmis → kello käyntiin (decode, jotta kuva on oikeasti näkyvissä). */
  const kuvaValmis = () => {
    const im = kuva.current;
    if (!im || kaynnistetty.current === n) return;
    kaynnistetty.current = n;
    (im.decode ? im.decode() : Promise.resolve()).then(kaynnista, kaynnista);
  };

  /* Välimuistista tullut kuva voi olla valmis ennen kuin onLoad ehtii kiinnittyä (esiladattu jatkonostossa). */
  useEffect(() => {
    if (vaihe !== "peli") return;
    const im = kuva.current;
    if (im?.complete && im.naturalWidth > 0) kuvaValmis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vaihe, n, nykyinen]);

  /* Viallinen kuva: tilalle uusi kasvo, ei menetettyä yritystä. */
  const kuvaVirhe = () => {
    const korvaava = TAHDET.map((t) => t.slug).find((s) => !kaytetyt.current.has(s) && !pois.has(s));
    if (!korvaava) return osuma(null);
    kaytetyt.current.add(korvaava);
    setKohteet((k) => k.map((s, i) => (i === n ? korvaava : s)));
  };

  function osuma(valinta: string | null) {
    if (lukittu.current) return;
    lukittu.current = true;
    kirjaaAloitus("kuka_kuvassa", null);
    cancelAnimationFrame(kehys.current);
    const jaljella = Math.max(0, asti.current - performance.now());
    const nimi = TAHDET.find((t) => t.slug === nykyinen)!.nimi;
    const ok = jaljella > 0 && valinta === nimi;
    const pts = ok ? pisteetJaljella(jaljella) : 0;
    if (jaljella <= 0) {
      if (kello.current) kello.current.textContent = "0,0 s";
      if (palkki.current) palkki.current.style.transform = "scaleX(0)";
    }
    setVastaus({ valinta, ok, pts, myohassa: jaljella <= 0 });
    const uudet = [...tulokset, { slug: nykyinen, ok, pts }];
    setTulokset(uudet);
    const id = lippu.current;
    ajastin.current = setTimeout(() => {
      if (id !== lippu.current) return;
      if (n + 1 < kohteet.length) {
        setVastaus(null);
        setAuki(false);
        return setN(n + 1);
      }
      merkitsePelatuksi("kuka-kuvassa");
      setVaihe("tulos");
      const oikein = uudet.filter((t) => t.ok).length;
      kirjaaTahtipeli({ peli: "kuka_kuvassa", avain: "sprintti", oikein, yhteensa: uudet.length, pisteet: uudet.reduce((s, t) => s + t.pts, 0) });
    }, ok ? 1050 : 1600);
  }

  osumaRef.current = osuma;

  const pisteet = tulokset.reduce((s, t) => s + t.pts, 0);

  if (vaihe === "valmis")
    return (
      <div className="tl-game">
        <small>⚡ Nopeuspeli</small>
        <div className="tl-big">Kuka kuvassa?</div>
        <p>Tunnista 10 tähteä. Sinulla on 4 sekuntia jokaiseen kuvaan.</p>
        <p className="tl-vali">Oikeasta nimestä saat 100 pistettä ja jokaisesta täydestä jäljellä olevasta sekunnista 20 lisää. Väärästä tai myöhästyneestä vastauksesta saat 0 pistettä. Täydet pisteet ovat 1 600.</p>
        <p className="tl-muted">Seuraava kuva vaihtuu automaattisesti.</p>
        <button type="button" className="tl-cta" onClick={aloita}>Aloita lähtölaskenta →</button>
        <a className="tl-long" href="#peli-kaikki-kasvot" onClick={(e) => { e.preventDefault(); avaa("kaikki-kasvot"); }}>Pelaa ilman kelloa <span aria-hidden="true">→</span></a>
      </div>
    );

  if (vaihe === "laskenta")
    return (
      <div className="tl-game">
        <small>Kuka kuvassa?</small>
        <div className="tl-stars" aria-live="assertive">{laskuri}</div>
      </div>
    );

  if (vaihe === "tulos") {
    const oikein = tulokset.filter((t) => t.ok).length;
    return (
      <Tulosrunko
        savy="tahdet" seuraava={<Jatko nyt="kuka-kuvassa" />} napit={<Uudelleen teksti="Uusi sprintti" onClick={aloita} />}
        lisaa={
          <section>
            <h2 className="tl-pieni-h">Kierroksen tähdet</h2>
            <ul className="tl-henkilolinkit">
              {tulokset.map((t) => (
                <li key={t.slug}><a href={tahdet[t.slug]?.href}>{t.ok ? "✓ " : "× "}{tahdet[t.slug]?.nimi}</a></li>
              ))}
            </ul>
          </section>
        }
      >
        <div className="tr-yla">
          <h1 className="tr-sr">Kuka kuvassa? {pisteet} pistettä</h1>
          <Tulosluku n={pisteet}>pistettä<small>{oikein}/10 oikein</small></Tulosluku>
          <p className="tr-lause">Oikeista vastauksista {oikein * 100} p ja nopeudesta {pisteet - oikein * 100} p. Täydet pisteet 1 600.</p>
        </div>
      </Tulosrunko>
    );
  }

  const t = tahdet[nykyinen];
  const nimi = TAHDET.find((x) => x.slug === nykyinen)?.nimi ?? "";
  return (
    <div className="tl-game tl-quick">
      <PeliRivi nimi={`⚡ ${n + 1}/10`}>
        <strong>{pisteet} p</strong>
        <strong className="tl-clock" ref={kello}>4,0 s</strong>
      </PeliRivi>
      <div className="tl-rush" aria-hidden="true"><div ref={palkki} /></div>
      <div className="tl-pic" data-oikein={vastaus?.ok || undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={nykyinen} ref={kuva} src={t?.kuva ?? ""} alt="Kuka kuvassa?" style={{ objectPosition: `50% ${t?.kuvaY ?? 30}%` }} onLoad={kuvaValmis} onError={kuvaVirhe} />
        {vastaus && <Tuomio ok={vastaus.ok} otsikko={vastaus.ok ? "Oikein!" : vastaus.myohassa ? "Aika loppui!" : "Ohi!"} arvo={vastaus.ok ? `+${vastaus.pts} p` : nimi} />}
      </div>
      <div className="tl-options">
        {vaihtoehdot.map((x) => (
          <button
            key={x}
            type="button"
            disabled={!auki || !!vastaus}
            className={vastaus ? (x === nimi ? "good" : x === vastaus.valinta ? "bad" : "") : ""}
            onClick={() => osuma(x)}
          >
            {x}
          </button>
        ))}
      </div>
    </div>
  );
}
