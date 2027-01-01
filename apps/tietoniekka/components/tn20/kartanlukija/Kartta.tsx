"use client";
// KARTANLUKIJAN KARTTA: Suomi vektorina, zoom 1–24 (nipistys, rulla, painikkeet, + ja −), siirto vetämällä ja merkki napautuksella tai
// nuolinäppäimillä. Nimi tai piste valitsee kaupungin, vapaa merkki tarttuu kaupunkiin 5 km:n säteellä (lib/kartanlukija tartu).
// Nimiä tulee näkyviin sitä enemmän, mitä lähempänä kartta on. Lappiin mahtuvat kaikki heti.
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import KARTTA from "@/lib/kartanlukija/kartta.json";
import { KM, PISTEET, tartu, type Piste, type Viitta } from "@/lib/kartanlukija/kartanlukija";
import { KAUPUNGIT } from "@/lib/kartanlukija/kaupungit";

type Nakyma = { x: number; y: number; z: number };
const KOKO: Nakyma = { x: 182, y: 219, z: 1 };
const LEVEYS = 293, KORKEUS = 455;
const rajaa = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v));
const sisalla = (n: Nakyma): Nakyma => (n.z <= 1 ? KOKO : { z: Math.min(24, n.z), x: rajaa(48, 319, n.x), y: rajaa(5, 438, n.y) });

const Maa = memo(function Maa() {
  return (
    <>
      <path fill="#d0dfcf" d={KARTTA[0]} />
      <path fill="#f3edc8" stroke="#79987b" strokeWidth=".7" d={KARTTA[1]} />
      <path fill="#a6d7e7" d={KARTTA[2]} />
    </>
  );
});

type Laji = "oikea" | "oma" | "viitta" | "muu";
const VARI: Record<Laji, string> = { oikea: "#006843", oma: "#aa332b", viitta: "#0756ae", muu: "#233e48" };
type Merkki = { c: Piste; laji: Laji; x: number; y: number; /** Nimen laatikko. */ a?: number; b?: number; w: number };
const NIMI_H = 23;

const Neula = ({ x, y, vari }: { x: number; y: number; vari: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0Q-13 -14 -13 -22a13 13 0 1 1 26 0Q13 -14 0 0" fill={vari} stroke="#fff" strokeWidth="2" />
    <circle cy="-22" r="5" fill="#fff" />
  </g>
);
const Viiva = ({ d }: { d: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function Kartta({ viitat, valinta, valitse, oikea }: {
  viitat: Viitta[];
  /** Pelaajan merkki; lukittuna arvaus. */
  valinta: Piste | null;
  valitse: (p: Piste) => void;
  /** Oikea paikka lukitsemisen jälkeen, muuten null. */
  oikea: Piste | null;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [koko, setKoko] = useState<{ w: number; h: number } | null>(null);
  const [n, setN] = useState<Nakyma>(KOKO);
  const lukittu = !!oikea;
  const osui = !!oikea && valinta?.n === oikea.n;

  useLayoutEffect(() => {
    const el = svg.current;
    if (!el) return;
    const mittaa = () => setKoko({ w: el.clientWidth, h: el.clientHeight });
    mittaa();
    const r = new ResizeObserver(mittaa);
    r.observe(el);
    return () => r.disconnect();
  }, []);

  const W = koko?.w ?? LEVEYS, H = koko?.h ?? KORKEUS, base = Math.min(W / LEVEYS, H / KORKEUS), s = base * n.z;
  const pix = (o: Piste): [number, number] => [(o.x - n.x) * s + W / 2, (o.y - n.y) * s + H / 2];
  const maailma = (x: number, y: number): Piste => ({ x: (x - W / 2) / s + n.x, y: (y - H / 2) / s + n.y });

  /** Zoomaus niin, että kohta (x, y) pysyy paikallaan. */
  const zoomaa = useCallback((f: number, x = W / 2, y = H / 2) => setN((v) => {
    const z = rajaa(1, 24, v.z * f), k0 = base * v.z, k1 = base * z;
    return sisalla({ z, x: v.x + (x - W / 2) * (1 / k0 - 1 / k1), y: v.y + (y - H / 2) * (1 / k0 - 1 / k1) });
  }), [W, H, base]);

  /** Ensimmäinen lähennys vie merkin tai ensimmäisen viitan luo. */
  const lahenna = () => {
    if (lukittu || n.z > 1) return zoomaa(1.6);
    const k = valinta ?? PISTEET.get(viitat[0][0])!;
    setN(sisalla({ x: k.x, y: k.y, z: valinta ? 3 : rajaa(1.8, 3.6, 490 / viitat[0][1]) }));
  };

  /* Rullan oletus (sivun vieritys) estetään vain natiivilla kuuntelijalla. */
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const rulla = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomaa(e.deltaY < 0 ? 1.24 : 1 / 1.24, e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", rulla, { passive: false });
    return () => el.removeEventListener("wheel", rulla);
  }, [zoomaa]);

  /* Lukitsemisen jälkeen oma merkki ja oikea paikka samaan näkymään. */
  useEffect(() => {
    if (!oikea || !valinta || !koko) return;
    const ala = Math.max((Math.abs(valinta.x - oikea.x) * 1.5) / koko.w, (Math.abs(valinta.y - oikea.y) * 1.6) / koko.h);
    setN(sisalla({ x: (valinta.x + oikea.x) / 2, y: (valinta.y + oikea.y) / 2, z: rajaa(1.01, 5, 1 / (Math.min(koko.w / LEVEYS, koko.h / KORKEUS) * ala)) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [oikea, koko]);

  const merkit = useMemo(() => {
    const out: Merkki[] = [], varatut: [number, number, number, number][] = [], nahdyt = new Set<string>();
    /* Neulat eivät peitä nimiä. */
    for (const o of [valinta, oikea]) if (o) { const [x, y] = pix(o); varatut.push([x - 14, y - 37, 28, 36]); }
    const lisaa = (nimi: string, laji: Laji) => {
      const c = PISTEET.get(nimi);
      if (!c || nahdyt.has(nimi)) return;
      nahdyt.add(nimi);
      const [x, y] = pix(c);
      if (x < 0 || y < 0 || x > W || y > H) return;
      const paa = laji !== "muu", w = nimi.length * 7.7 + 12;
      if (!paa && varatut.some(([a, b, l, k]) => x > a - 4 && x < a + l + 4 && y > b - 4 && y < b + k + 4)) return;
      /* Nimi ei mene painikkeiden eikä mittakaavan alle. */
      const kohta = [[x + 7, y - 12], [x - w - 7, y - 12], [x - w / 2, y - 31], [x - w / 2, y + 7]].find(([a, b]) =>
        a >= 1 && a + w < W - 1 && b >= 1 && b + NIMI_H < H - 2 && !(a + w > W - 58 && b < 160) && !(b > H - 64 && a < 130)
        && !varatut.some(([u, v, r, t]) => a < u + r && a + w > u && b < v + t && b + NIMI_H > v));
      if (!kohta && !paa) return;
      const m: Merkki = { c, laji, x, y, w };
      if (kohta) {
        [m.a, m.b] = kohta;
        varatut.push([kohta[0], kohta[1], w, NIMI_H], [x - 4, y - 4, 8, 8]);
      }
      out.push(m);
    };
    if (oikea?.n) lisaa(oikea.n, "oikea");
    if (valinta?.n) lisaa(valinta.n, "oma");
    viitat.forEach(([v]) => lisaa(v, "viitta"));
    KAUPUNGIT.forEach(([nimi, , y, vaki]) => { if (n.z > 3 || vaki > 30000 / (n.z * n.z) || y < 170) lisaa(nimi, "muu"); });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, W, H, viitat, valinta, oikea]);

  // ── Osoitin: yksi sormi siirtää tai napauttaa, kaksi zoomaa ──
  const sormet = useRef(new Map<number, [number, number]>());
  const liikkui = useRef(false);
  const alku = useRef<[number, number]>([0, 0]);
  const kohta = (e: PointerEvent): [number, number] => {
    const r = svg.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const vali = ([a, b]: [number, number][]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const alas = (e: PointerEvent<SVGSVGElement>) => {
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* osoitin ehti kadota */ }
    if (!sormet.current.size) { alku.current = kohta(e); liikkui.current = false; }
    sormet.current.set(e.pointerId, kohta(e));
    if (sormet.current.size > 1) liikkui.current = true;
  };
  const siirto = (e: PointerEvent<SVGSVGElement>) => {
    const ed = sormet.current.get(e.pointerId);
    if (!ed) return;
    const nyt = kohta(e);
    if (!liikkui.current && vali([alku.current, nyt]) < 6) return;
    const vanhat = [...sormet.current.values()];
    liikkui.current = true;
    sormet.current.set(e.pointerId, nyt);
    if (vanhat.length === 2) {
      const uudet = [...sormet.current.values()];
      const k = (v: [number, number][]) => [(v[0][0] + v[1][0]) / 2, (v[0][1] + v[1][1]) / 2];
      const [ax, ay] = k(vanhat), [bx, by] = k(uudet);
      zoomaa(vali(uudet) / Math.max(1, vali(vanhat)), ax, ay);
      setN((v) => sisalla({ ...v, x: v.x - (bx - ax) / base / v.z, y: v.y - (by - ay) / base / v.z }));
    } else if (vanhat.length === 1) {
      setN((v) => sisalla({ ...v, x: v.x - (nyt[0] - ed[0]) / base / v.z, y: v.y - (nyt[1] - ed[1]) / base / v.z }));
    }
  };
  const ylos = (e: PointerEvent<SVGSVGElement>) => {
    const oli = sormet.current.delete(e.pointerId);
    if (!oli || lukittu || liikkui.current || sormet.current.size) return;
    const [x, y] = kohta(e);
    const nimi = merkit.find((m) => m.a !== undefined && x >= m.a && x < m.a + m.w && y >= m.b! && y < m.b! + NIMI_H);
    const piste = merkit.map((m) => ({ c: m.c, r: Math.hypot(x - m.x, y - m.y) })).sort((a, b) => a.r - b.r)[0];
    const vapaa = tartu(maailma(x, y));
    valitse(piste?.r <= 4 ? piste.c : nimi?.c ?? (vapaa.n ? vapaa : piste?.r <= Math.min(13, (s * 12) / KM) ? piste.c : vapaa));
  };

  const nappain = (e: KeyboardEvent) => {
    if (e.key === "+" || e.key === "-") { e.preventDefault(); if (e.key === "+") lahenna(); else zoomaa(1 / 1.6); return; }
    const d = ({ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<string, [number, number]>)[e.key];
    if (!d || lukittu) return;
    e.preventDefault();
    const g = valinta ?? n, p: Piste = { x: rajaa(48, 319, g.x + (d[0] * 4) / n.z), y: rajaa(5, 438, g.y + (d[1] * 4) / n.z) };
    /* Askel pois kaupungista: vapaa merkki, joka tarttuu uuteen kaupunkiin vasta sen kohdalla. */
    const c = tartu(p);
    valitse(c.n && c.n !== valinta?.n ? c : p);
    const [x, y] = pix(p);
    if (x < 24 || y < 48 || x > W - 64 || y > H - 24) setN((v) => sisalla({ ...v, x: p.x, y: p.y }));
  };

  const yks = [500, 200, 100, 50, 20, 10, 5, 2, 1].find((k) => (k * s) / KM < 95) ?? 1, mitta = (yks * s) / KM;
  const [ox, oy] = valinta ? pix(valinta) : [0, 0], [vx, vy] = oikea ? pix(oikea) : [0, 0];
  return (
    <div className="ka-kartta">
      <svg ref={svg} className="ka-svg" tabIndex={0} role="application" aria-label="Suomen kartta. Siirrä merkkiä nuolinäppäimillä, lähennä ja loitonna plus- ja miinusnäppäimillä."
        onPointerDown={alas} onPointerMove={siirto} onPointerUp={ylos} onPointerCancel={(e) => { sormet.current.delete(e.pointerId); liikkui.current = true; }} onKeyDown={nappain}>
        {koko && (
          <>
            <g transform={`translate(${W / 2} ${H / 2}) scale(${s}) translate(${-n.x} ${-n.y})`}><Maa /></g>
            {oikea && !osui && valinta && <path d={`M${ox} ${oy}L${vx} ${vy}`} stroke="#b33826" strokeWidth="3" strokeDasharray="6 4" />}
            {merkit.map((m) => <circle key={m.c.n} cx={m.x} cy={m.y} r={m.laji === "muu" ? 3.1 : 5} fill={VARI[m.laji]} stroke="#fff" strokeWidth="1.5" />)}
            {merkit.map((m) => m.a !== undefined && (
              <g key={m.c.n} className="ka-nimi" data-laji={m.laji} transform={`translate(${m.a} ${m.b})`}>
                <rect width={m.w} height={NIMI_H} rx="6" fill={m.laji === "muu" ? "transparent" : VARI[m.laji]} />
                <text x={m.w / 2} y="16" textAnchor="middle">{m.c.n}</text>
              </g>
            ))}
            {valinta && !osui && <Neula x={ox} y={oy} vari="#c9412f" />}
            {oikea && <Neula x={vx} y={vy} vari="#007557" />}
            <g transform={`translate(15 ${H - 14})`} aria-hidden="true">
              <path d={`M0 -6V0H${mitta}V-6`} fill="none" stroke="#153345" strokeWidth="2" />
              <text className="ka-mitta" y="-10">{yks} km</text>
            </g>
          </>
        )}
      </svg>
      {valinta && !lukittu && <span className="pk-sr" aria-live="polite">{valinta.n ?? "Oma merkki"}</span>}
      <div className="ka-zoom">
        <button type="button" onClick={lahenna} aria-label="Lähennä"><Viiva d="M12 5v14M5 12h14" /></button>
        <button type="button" onClick={() => zoomaa(1 / 1.6)} aria-label="Loitonna"><Viiva d="M5 12h14" /></button>
        <button type="button" onClick={() => setN(KOKO)} aria-label="Näytä koko Suomi"><Viiva d="M4 11.5 12 5l8 6.5M6.5 10v9h11v-9" /></button>
      </div>
    </div>
  );
}
