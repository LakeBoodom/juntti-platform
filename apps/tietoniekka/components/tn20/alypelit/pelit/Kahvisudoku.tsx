"use client";
// KAHVISUDOKU (Heikki 31.12.2026, prototyyppi ja Claude Designin kahvi-ilme): numerot 1–6 tai 1–9 kerran joka riville,
// sarakkeeseen ja lohkoon. Napauta ruutua, sitten numeroa. Säännöt lib/alypelit/kahvisudoku/peli.ts, muisti tallenne.ts.
// Peli kertoo ristiriidasta, mutta ei paljasta väärää numeroa ennen kuin pelaaja pyytää vihjeen.
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { naytaTulos } from "@/lib/naytaTulos";
import { KAHVISUDOKU, SUDOKU_KOOT, SUDOKU_TASOT, sudokuKoko, sudokuTaso } from "@/lib/alypelit/kahvisudoku/asetukset";
import {
  geometria, merkinnat, ratkaistu, ristiriidat, ruudunNimi, sijoita, sudokuAika, vihje,
  type KahvisudokuTehtava, type SudokuKoko, type SudokuLauta, type SudokuTaso,
} from "@/lib/alypelit/kahvisudoku/peli";
import { lueTallenne, tallenna } from "@/lib/alypelit/kahvisudoku/tallenne";
import { arvoSudoku } from "../kahvisudoku/arvo";
import { useAlku, type LautaProps } from "./yhteiset";
import "../kahvisudoku/kahvisudoku.css";

type Tila = { v: number[]; n: number[] };
/** Valmis lauta näkyy hetken ennen tulosta. */
const VOITON_VIIVE = 900;
const NUOLET: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

/** Lohkojen väli: paksumpi viiva rivin ja sarakkeen jälkeen. */
function lohkoraja(koko: SudokuKoko, i: number) {
  const { br, bc } = geometria(koko);
  const [r, c] = [Math.floor(i / koko) + 1, (i % koko) + 1];
  return { "data-oik": (c % bc === 0 && c < koko) || undefined, "data-ala": (r % br === 0 && r < koko) || undefined };
}

const vaihda = (l: number[], i: number, x: number) => l.map((y, k) => (k === i ? x : y));

export default function Kahvisudoku({ t, odota, onValinta, onUusi, onAloitus, onValmis, alku }: LautaProps<KahvisudokuTehtava> & {
  /** Viimeksi pelattua kokoa ja tasoa ei ole vielä luettu: näytetään tyhjä lauta. */
  odota: boolean;
  onValinta: (koko: SudokuKoko, taso: SudokuTaso) => void;
  onUusi: () => void;
}) {
  const { koko, taso } = t;
  const [p, setP] = useState<SudokuLauta | null>(null);
  const [s, setS] = useState<Tila>({ v: [], n: [] });
  const [hist, setHist] = useState<Tila[]>([]);
  const [valittu, setValittu] = useState(-1);
  const [merkitse, setMerkitse] = useState(false);
  const [viesti, setViesti] = useState<{ teksti: string; laji?: "virhe" | "vihje" }>({ teksti: "" });
  const [fx, setFx] = useState<{ pop?: number; merkki?: number }>({});
  const [valmis, setValmis] = useState(false);
  const vihjeet = useRef(0);
  const kesto = useRef(0);
  const kay = useRef(false);
  const lautaRef = useRef<HTMLDivElement>(null);
  const tila = useRef(s);
  tila.current = s;

  const tulos = useCallback((lauta: SudokuLauta, v: number[], palautettu: boolean) => onValmis({
    pisteet: 1, max: 1, vihjeet: vihjeet.current, kesto: kesto.current, palautettu,
    selite: `${sudokuKoko(koko).kahvi} ${sudokuKoko(koko).selko}, ${sudokuTaso(taso).kahvi.toLowerCase()}, ${sudokuAika(kesto.current)}, ${vihjeet.current ? `vihjeitä ${vihjeet.current}` : "ei vihjeitä"}.`,
    ratkaisut: (
      <div className="ksu-lauta" data-koko={koko} role="img" aria-label="Ratkaistu sudoku">
        {v.map((d, i) => <span key={i} className="ksu-ruutu" data-annettu={!!lauta.annettu[i] || undefined} {...lohkoraja(koko, i)}>{d}</span>)}
      </div>
    ),
  }), [koko, taso, onValmis]);

  useEffect(() => {
    if (odota) return;
    return arvoSudoku(t, (x) => {
      if (naytaTulos()) return tulos(x, x.ratkaisu, true);
      const e = lueTallenne(t);
      const jatko = e && x.annettu.every((d, i) => !d || e.v[i] === d) ? e : null;
      if (jatko) { vihjeet.current = jatko.vihjeet || 0; kesto.current = jatko.sek || 0; }
      if (jatko && ratkaistu(koko, jatko.v)) return tulos(x, jatko.v, true);
      kay.current = !!jatko;
      setS(jatko ? { v: jatko.v, n: jatko.n } : { v: x.annettu.slice(), n: Array(koko * koko).fill(0) });
      setP(x);
    });
    // Kerran tehtävää kohti: tulos-funktio vaihtuu joka piirrolla, tehtävä ei.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [odota, t.tunniste]);

  /* Aika käy ensimmäisestä siirrosta ja pysähtyy, kun sivu on piilossa. Tallennus myös poistuttaessa. */
  useEffect(() => {
    const talteen = () => { if (kay.current) tallenna(t, { ...tila.current, sek: kesto.current, vihjeet: vihjeet.current, valmis: false }); };
    const piiloon = () => { if (document.hidden) talteen(); };
    window.addEventListener("pagehide", talteen);
    document.addEventListener("visibilitychange", piiloon);
    return () => { window.removeEventListener("pagehide", talteen); document.removeEventListener("visibilitychange", piiloon); };
  }, [t]);

  /** Uusi tila laudalle: historia, tallennus ja ratkaisun tarkistus. */
  function aseta(uusi: Tila) {
    setHist((h) => [...h.slice(-299), s]);
    setS(uusi);
    kay.current = true;
    const loppu = ratkaistu(koko, uusi.v);
    if (loppu) kay.current = false;
    tallenna(t, { ...uusi, sek: kesto.current, vihjeet: vihjeet.current, valmis: loppu });
    if (!loppu) return;
    setValmis(true);
    setValittu(-1);
    window.setTimeout(() => tulos(p!, uusi.v, false), VOITON_VIIVE);
  }

  function syota(d: number) {
    const i = valittu;
    if (!p || valmis || i < 0 || p.annettu[i]) return;
    setFx({});
    if (d === 0) {
      if (!s.v[i] && !s.n[i]) return;
      setViesti({ teksti: "" });
      return aseta({ v: vaihda(s.v, i, 0), n: vaihda(s.n, i, 0) });
    }
    if (merkitse && !s.v[i]) return aseta({ v: s.v, n: vaihda(s.n, i, s.n[i] ^ (1 << (d - 1))) });
    if (s.v[i] === d) return;
    const uusi = sijoita(koko, s.v, s.n, i, d);
    setFx({ pop: i });
    setViesti(ristiriidat(koko, uusi.v)[i] ? { teksti: `Numero ${d} on jo samalla rivillä, sarakkeessa tai lohkossa.`, laji: "virhe" } : { teksti: "" });
    aseta(uusi);
    onAloitus();
  }

  useAlku(alku, (i) => { if (p && i < koko * koko && !p.annettu[i]) { setValittu(i); lautaRef.current?.querySelectorAll<HTMLButtonElement>("button")[i]?.focus({ preventScroll: true }); } }, !!p);

  function annaVihje() {
    if (!p || valmis) return;
    const h = vihje(koko, p, s.v);
    if (!h) return;
    vihjeet.current++;
    setValittu(h.ruutu);
    setViesti({ teksti: h.teksti, laji: h.d === null ? "virhe" : "vihje" });
    setFx({ merkki: h.ruutu, ...(h.d === null ? {} : { pop: h.ruutu }) });
    if (h.d !== null) aseta(sijoita(koko, s.v, s.n, h.ruutu, h.d));
    else tallenna(t, { ...s, sek: kesto.current, vihjeet: vihjeet.current, valmis: false });
  }

  function kumoa() {
    const e = hist[hist.length - 1];
    if (!e || valmis) return;
    setHist(hist.slice(0, -1));
    setS(e);
    setFx({});
    setViesti({ teksti: "" });
    tallenna(t, { ...e, sek: kesto.current, vihjeet: vihjeet.current, valmis: false });
  }

  /* Tietokone: numerot, nuolet, pyyhintä ja M = merkinnät. Vain kun fokus on pelissä tai ei missään. */
  const nappain = useRef<(e: KeyboardEvent) => void>(() => {});
  nappain.current = (e) => {
    const el = e.target as HTMLElement | null;
    if (!p || valmis || e.metaKey || e.ctrlKey || e.altKey || (el && el !== document.body && !el.closest(".ksu"))) return;
    const nuoli = NUOLET[e.key];
    if (nuoli) {
      e.preventDefault();
      const [r, c] = valittu < 0 ? [0, 0] : [(Math.floor(valittu / koko) + nuoli[0] + koko) % koko, ((valittu % koko) + nuoli[1] + koko) % koko];
      const i = r * koko + c;
      setValittu(i);
      lautaRef.current?.querySelectorAll<HTMLButtonElement>("button")[i]?.focus({ preventScroll: true });
    } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= koko) syota(Number(e.key));
    else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") { e.preventDefault(); syota(0); }
    else if (e.key === "m" || e.key === "M") setMerkitse((m) => !m);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => nappain.current(e);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const bad = p ? ristiriidat(koko, s.v) : [];
  const numero = valittu >= 0 ? s.v[valittu] : 0;
  const naapurit = new Set(valittu >= 0 ? geometria(koko).peers[valittu] : []);
  const puuttuu = (d: number) => Math.max(0, koko - s.v.filter((x) => x === d).length);
  const ruudut = p ? s.v : Array<number>(koko * koko).fill(0);

  return (
    <div className="ksu" data-taso={taso} data-koko={koko}>
      <h1 className="aly-sr">{KAHVISUDOKU.nimi}</h1>
      <div className="ksu-valinnat">
        <div className="ksu-koot" role="group" aria-label="Koko">
          {SUDOKU_KOOT.map((x) => (
            <button key={x.id} type="button" aria-pressed={!odota && x.id === koko} disabled={valmis} onClick={() => { if (x.id !== koko || !t.paiva) onValinta(x.id, taso); }}><b>{x.kahvi}</b><small>{x.selko}</small></button>
          ))}
        </div>
        <Kello kesto={kesto} kay={kay} />
        <div className="ksu-tasot" role="group" aria-label="Vaikeus">
          {SUDOKU_TASOT.map((x) => (
            <button key={x.id} type="button" aria-pressed={!odota && x.id === taso} disabled={valmis} onClick={() => { if (x.id !== taso || !t.paiva) onValinta(koko, x.id); }}><b>{x.kahvi}</b><small>{x.selko}</small></button>
          ))}
        </div>
      </div>
      <div ref={lautaRef} className="ksu-lauta" data-koko={koko} data-valmis={valmis || undefined} role="group" aria-label="Pelilauta" aria-busy={!p}>
        {ruudut.map((d, i) => {
          const annettu = !!p?.annettu[i];
          const m = p && !d ? merkinnat(koko, s.n[i]) : [];
          return (
            <button key={i} type="button" className="ksu-ruutu" tabIndex={i === Math.max(0, valittu) ? 0 : -1} disabled={!p || valmis}
              data-annettu={annettu || undefined} data-ristiriita={(bad[i] && !annettu) || undefined}
              data-valo={i === valittu ? "valittu" : numero && d === numero ? "sama" : naapurit.has(i) ? "naapuri" : undefined}
              data-pop={fx.pop === i || undefined} data-merkki={fx.merkki === i || undefined} style={{ "--k": Math.floor(i / koko) + (i % koko) } as React.CSSProperties} {...lohkoraja(koko, i)}
              aria-label={p ? ruudunNimi(koko, p, s.v, s.n, i, bad[i]) : undefined} aria-current={i === valittu || undefined} onClick={() => setValittu(i)}>
              {d || (m.length > 0 && <span className="ksu-merkinnat">{Array.from({ length: koko }, (_, k) => <span key={k}>{m.includes(k + 1) ? k + 1 : ""}</span>)}</span>)}
            </button>
          );
        })}
      </div>
      {/* Sääntö ja palaute samassa paikassa: palaute on aina laudan ja numeroiden välissä, eivätkä napit siirry. */}
      <p className="ksu-viesti" data-laji={viesti.laji} role="status">{viesti.teksti || `Numerot 1–${koko} kerran joka riville, sarakkeeseen ja lohkoon.`}</p>
      <div className="ksu-numerot" role="group" aria-label="Numerot">
        {Array.from({ length: koko }, (_, k) => k + 1).map((d) => (
          <button key={d} type="button" disabled={!p || valmis || !puuttuu(d)} aria-label={`Numero ${d}, jäljellä ${puuttuu(d)}`} onClick={() => syota(d)}>{d}<small>{puuttuu(d)}</small></button>
        ))}
        <button type="button" className="ksu-pyyhi" disabled={!p || valmis} onClick={() => syota(0)}>Pyyhi</button>
      </div>
      <div className="ksu-napit">
        <button type="button" onClick={kumoa} disabled={!hist.length || valmis}>Kumoa</button>
        <button type="button" aria-pressed={merkitse} onClick={() => setMerkitse(!merkitse)} disabled={!p || valmis}>Merkinnät</button>
        <button type="button" onClick={annaVihje} disabled={!p || valmis}>Vihje</button>
        <button type="button" onClick={onUusi} disabled={!p || valmis}>Arvo uusi</button>
      </div>
    </div>
  );
}

/** Oma komponentti, jotta sekunnit eivät piirrä lautaa uudelleen. */
function Kello({ kesto, kay }: { kesto: RefObject<number>; kay: RefObject<boolean> }) {
  const [sek, setSek] = useState(0);
  useEffect(() => {
    const a = window.setInterval(() => { if (kay.current && !document.hidden) kesto.current++; setSek(kesto.current); }, 1000);
    return () => window.clearInterval(a);
  }, [kesto, kay]);
  return <span className="ksu-aika" role="timer" aria-label="Aika">{sudokuAika(sek)}</span>;
}
