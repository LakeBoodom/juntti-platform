"use client";
// KERROSTALOKYTTÄÄJÄN LAUTA KORTISSA (Heikki 25.12.2026). Piirretään pelin moottorin datasta: päivän Helppo-taso (5 × 5)
// samalla siemenellä kuin pelissä, ja talot pelaajan keskeneräisestä pelistä. Värit ja mitat CD-mallista
// (tietoniekka-kokeile-kortti.html), mitoitettu 28 px:n ruudulle ja skaalattu ruudun mukaan.
import { useEffect, useState } from "react";
import { ALYPASSI_TAPAHTUMA, alypassinMerkinnat } from "@/lib/alypelit/passi";
import { alyHref } from "@/lib/alypelit/pelit";
import { kerrostaloTunniste, paivanSiemen, ratkaistu as onRatkaistu, talot, valot, type Lauta, type Merkit } from "@/lib/alypelit/kerrostalo/peli";
import { arvoLauta } from "@/components/tn20/alypelit/kerrostalo/arvo";

const TASO = "helppo";
export type KerrostaloTila = { lauta: Lauta | null; talot: number[]; ratkaistu: boolean };

/** Päivän lauta ja pelaajan tilanne. Lauta arvotaan taustasäikeessä vasta, kun kortti on tulossa näkyviin. */
export function useKerrostalo(iso: string | null, nyt: boolean): KerrostaloTila {
  const [lauta, setLauta] = useState<Lauta | null>(null);
  const [tila, setTila] = useState<{ merkit: Merkit; ratkaistu: boolean }>({ merkit: [], ratkaistu: false });
  useEffect(() => {
    if (!iso || !nyt) return;
    return arvoLauta(TASO, paivanSiemen(iso, TASO), setLauta);
  }, [iso, nyt]);
  useEffect(() => {
    if (!iso) return;
    const lue = () => {
      let merkit: Merkit = [];
      try {
        const t = JSON.parse(sessionStorage.getItem(`tn-kerrostalo:${kerrostaloTunniste(TASO, paivanSiemen(iso, TASO))}`) ?? "null") as { m?: unknown } | null;
        if (Array.isArray(t?.m)) merkit = t.m as Merkit;
      } catch { /* ei muistia */ }
      const p = alypassinMerkinnat(iso).kerrostalokyttaaja;
      setTila({ merkit, ratkaistu: !!p?.paivan && !!p.tasot?.[TASO] });
    };
    lue();
    window.addEventListener(ALYPASSI_TAPAHTUMA, lue);
    window.addEventListener("pageshow", lue);
    return () => { window.removeEventListener(ALYPASSI_TAPAHTUMA, lue); window.removeEventListener("pageshow", lue); };
  }, [iso]);
  const omat = lauta && tila.merkit.length === lauta.n * lauta.n ? tila.merkit : [];
  const valmis = tila.ratkaistu || (!!lauta && omat.length > 0 && onRatkaistu(lauta, omat));
  return { lauta, talot: valmis && lauta ? lauta.sol : talot(omat), ratkaistu: valmis };
}

/** Päivän tehtävä samalla laudalla, tai uusi arvottu kortteli. */
export const paivanHref = (iso: string) => alyHref("kerrostalokyttaaja", { pv: iso, taso: TASO, l: "banneri" });
export const uusiKortteliHref = () => alyHref("kerrostalokyttaaja", { t: kerrostaloTunniste(TASO, Math.floor(Math.random() * 0x7fffffff)), l: "banneri" });

const AUTOT = ["#B5452F", "#5F8F8B", "#D9912B"];

/** Lauta ryhmänä kohdassa (x, y), sivu yksikköinä. */
export function LautaRyhma({ tila, x, y, sivu }: { tila: KerrostaloTila; x: number; y: number; sivu: number }) {
  const p = tila.lauta;
  if (!p) return <rect x={x} y={y} width={sivu} height={sivu} rx={5.6} fill="#80685B" />;
  const { n } = p, r = 28, koko = n * r;
  const rakennettu = new Set(tila.talot);
  const varattu = new Set(tila.talot.map((i) => p.shore[i]));
  const ruudut = Array.from({ length: n * n }, (_, i) => ({ i, r: Math.floor(i / n), c: i % n }));
  const autot = ruudut.filter((q) => p.rock[q.i]).map((q) => q.i);
  const kelpaa = (i: number) => !varattu.has(p.shore[i]) && !tila.talot.some((t) => p.see[t].has(i));
  /** Saman pihan viereinen ruutu: reuna venyy ruudun rajaan. */
  const sama = (i: number, r2: number, c2: number) => r2 >= 0 && c2 >= 0 && r2 < n && c2 < n && p.lake[r2 * n + c2] === p.lake[i];
  const piha = (q: { i: number; r: number; c: number }, reuna: number) => {
    const v = sama(q.i, q.r, q.c - 1) ? 0 : reuna, o = sama(q.i, q.r, q.c + 1) ? 0 : reuna, yl = sama(q.i, q.r - 1, q.c) ? 0 : reuna, al = sama(q.i, q.r + 1, q.c) ? 0 : reuna;
    return { x: v, y: yl, width: r - v - o, height: r - yl - al, rx: v && o && yl && al ? 3 : 1 };
  };
  return (
    <svg x={x} y={y} width={sivu} height={sivu} viewBox={`0 0 ${koko} ${koko}`}>
      <rect width={koko} height={koko} rx={5.6} fill="#80685B" />
      {ruudut.map((q) => ((q.r + q.c) % 2 ? <rect key={q.i} x={q.c * r} y={q.r * r} width={r} height={r} fill="#8A7163" /> : null))}
      {tila.talot.map((i) => {
        const [yl, o, al, v] = valot(p, i), kx = (i % n) * r + r / 2, ky = Math.floor(i / n) * r + r / 2, d = r * 0.32;
        const reuna = (k: number) => (k ? k * r + r / 2 - 4.2 : 0);
        return (
          <g key={i} fill="#FFD766" opacity={tila.ratkaistu ? 0.22 : 0.5}>
            <rect x={kx - reuna(v)} y={ky - d / 2} width={reuna(v) + reuna(o)} height={d} rx={d / 2} />
            <rect x={kx - d / 2} y={ky - reuna(yl)} width={d} height={reuna(yl) + reuna(al)} rx={d / 2} />
          </g>
        );
      })}
      {ruudut.map((q) => {
        const t = `translate(${q.c * r} ${q.r * r})`;
        if (p.lake[q.i] >= 0) return (
          <g key={q.i} transform={t}>
            <rect {...piha(q, 2)} fill="#D9C6A6" /><rect {...piha(q, 4.5)} fill="#8F9F45" /><rect x={10} y={10} width={8} height={8} rx={1.5} fill="#F1D696" />
          </g>
        );
        if (p.tree[q.i]) return (
          <g key={q.i} transform={t}><circle cx={14} cy={14} r={11} fill="#3F5A2C" /><circle cx={12} cy={12} r={6.5} fill="#557236" /><circle cx={10.5} cy={10.5} r={2.5} fill="#8FA04E" /></g>
        );
        if (p.rock[q.i]) return (
          <g key={q.i} transform={t}><rect x={3} y={8} width={22} height={12} rx={4} fill={AUTOT[autot.indexOf(q.i) % AUTOT.length]} /><rect x={9} y={10} width={9} height={8} rx={1.5} fill="#DFF0FA" /></g>
        );
        if (rakennettu.has(q.i)) return (
          <g key={q.i} transform={t}>
            <rect x={4} y={3} width={20} height={23} rx={2} fill="#EADCC2" /><rect x={3} y={2} width={22} height={4} rx={1} fill="#5A3322" />
            {[[8, 9], [8, 17], [15, 9], [15, 17]].map(([a, b]) => <rect key={`${a}${b}`} x={a} y={b} width={5} height={5} fill="#FFD766" />)}
          </g>
        );
        if (p.shore[q.i] >= 0 && !tila.ratkaistu) return (
          <rect key={q.i} transform={t} x={6.2} y={6.2} width={15.7} height={15.7} rx={3.9} fill="none" stroke="#FFF4DC" strokeWidth={2} strokeDasharray="4.5 3.6" opacity={kelpaa(q.i) ? 0.95 : 0.28} />
        );
        return null;
      })}
    </svg>
  );
}

/** Kokeile jotain muuta -kortin kuva: lauta, laskuri ja talorivi. */
export function KerrostaloTaide({ tila }: { tila: KerrostaloTila }) {
  const kaikki = tila.lauta?.cand.length ?? 3, tehty = tila.talot.length;
  return (
    <svg className="v3-taide" viewBox="0 0 350 170" aria-hidden="true">
      <LautaRyhma tila={tila} x={44} y={10} sivu={150} />
      {tila.ratkaistu ? (
        <>
          <circle cx={263} cy={46} r={26} fill="#16301F" stroke="#5BE08F" strokeWidth={2} />
          <path d="M252.1 46.5l7.8 7.8 14.6-16.1" fill="none" stroke="#5BE08F" strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
          <text x={263} y={98} textAnchor="middle" fontFamily="Barlow, sans-serif" fontWeight={700} fontSize={15} fill="#5BE08F">Tehty tänään</text>
        </>
      ) : (
        <text x={263} y={78} textAnchor="middle" fontFamily="Archivo, sans-serif" fontWeight={700} fontSize={44} fill="#F4EFE1">{tehty}/{kaikki}</text>
      )}
      {Array.from({ length: kaikki }, (_, i) => {
        const on = tila.ratkaistu || i < tehty;
        return (
          <g key={i} transform={`translate(${263 - (kaikki * 28 - 10) / 2 + i * 28} 112)`} opacity={on ? 1 : 0.35}>
            <rect width={18} height={24} rx={2} fill="#EADCC2" /><rect x={-1} y={-2} width={20} height={5} fill="#5A3322" />
            {[[3, 6], [3, 14], [10, 6], [10, 14]].map(([a, b]) => <rect key={`${a}${b}`} x={a} y={b} width={5} height={5} fill={on ? "#FFD766" : "#80685B"} />)}
          </g>
        );
      })}
    </svg>
  );
}
