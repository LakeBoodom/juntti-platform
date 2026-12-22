// LUONTO 2.0 — PÄIVÄN ÄÄNEN KUVA (Heikki 21.12.2026, viimeistely 2): vuodenaikaan sopiva lähikuva oksistosta ja
// tunnistamaton linnun siluetti. Piirretty SVG (ei valokuvaa): ei lisenssejä eikä latauksia, terävä kaikilla
// leveyksillä, ja siluetti ei paljasta lajia. Muodot lasketaan kiinteästä siemenestä, joten palvelin ja selain
// piirtävät saman kuvan. Ei animaatiota (näkymän ainoa looppi on äänen aalto).
import type { ReactElement } from "react";
import type { KausiAvain } from "@/lib/luonto2/kausi";

type P = [number, number];
type Haara = { a: P; c: P; b: P; w0: number; w1: number };

const W = 640;
const H = 360;

/** Toistettava satunnaisluku (mulberry32). */
function rng(s: number) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const piste = (h: Haara, t: number): P => {
  const u = 1 - t;
  return [u * u * h.a[0] + 2 * u * t * h.c[0] + t * t * h.b[0], u * u * h.a[1] + 2 * u * t * h.c[1] + t * t * h.b[1]];
};
const normaali = (h: Haara, t: number): P => {
  const dx = 2 * (1 - t) * (h.c[0] - h.a[0]) + 2 * t * (h.b[0] - h.c[0]);
  const dy = 2 * (1 - t) * (h.c[1] - h.a[1]) + 2 * t * (h.b[1] - h.c[1]);
  const l = Math.hypot(dx, dy) || 1;
  return [-dy / l, dx / l];
};
const f = (n: number) => n.toFixed(1);

/** Kapeneva oksa täytettynä muotona. */
function oksaPolku(h: Haara): string {
  const N = 24;
  const yla: P[] = [];
  const ala: P[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = piste(h, t);
    const [nx, ny] = normaali(h, t);
    const w = (h.w0 + (h.w1 - h.w0) * t) / 2;
    yla.push([x + nx * w, y + ny * w]);
    ala.push([x - nx * w, y - ny * w]);
  }
  return `M${yla.map((p) => `${f(p[0])} ${f(p[1])}`).join("L")}L${ala.reverse().map((p) => `${f(p[0])} ${f(p[1])}`).join("L")}Z`;
}

/** Oksan yläreuna (lumi ja huurre). Normaali osoittaa ylöspäin, kun oksa kulkee vasemmalta oikealle. */
function ylareuna(h: Haara, t0: number, t1: number, nosto: number): string {
  const N = 18;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = t0 + ((t1 - t0) * i) / N;
    const [x, y] = piste(h, t);
    let [nx, ny] = normaali(h, t);
    if (ny > 0) [nx, ny] = [-nx, -ny];
    const w = (h.w0 + (h.w1 - h.w0) * t) / 2 + nosto;
    pts.push(`${f(x + nx * w)} ${f(y + ny * w)}`);
  }
  return `M${pts.join("L")}`;
}

/** Sivuoksa pääoksan kohdasta t, suuntaan kulma (rad), pituus l. */
function sivu(h: Haara, t: number, kulma: number, l: number, taivutus: number): Haara {
  const a = piste(h, t);
  const w0 = (h.w0 + (h.w1 - h.w0) * t) * 0.55;
  const b: P = [a[0] + Math.cos(kulma) * l, a[1] + Math.sin(kulma) * l];
  const c: P = [(a[0] + b[0]) / 2 + Math.cos(kulma + Math.PI / 2) * taivutus, (a[1] + b[1]) / 2 + Math.sin(kulma + Math.PI / 2) * taivutus];
  return { a, c, b, w0, w1: 1.2 };
}

/* Pääoksa vasemmalta alhaalta oikealle ylös; lintu istuu kohdassa t = 0.58. */
const PAA: Haara = { a: [-30, 318], c: [300, 262], b: [690, 150], w0: 26, w1: 6 };
const LINTU_T = 0.58;

const SIVUT: Haara[] = (() => {
  const r = rng(7);
  const s: Haara[] = [];
  const kohdat = [0.08, 0.17, 0.26, 0.36, 0.45, 0.7, 0.79, 0.87, 0.95];
  kohdat.forEach((t, i) => {
    const ylos = i % 2 === 0;
    const kulma = ylos ? -Math.PI / 2 + 0.45 + r() * 0.55 : Math.PI / 2 - 0.15 - r() * 0.55;
    s.push(sivu(PAA, t, kulma, 60 + r() * 80, (r() - 0.5) * 34));
  });
  /* Toisen asteen pikkuoksat: kaksi kuhunkin sivuoksaan. */
  const lisa: Haara[] = [];
  s.forEach((h) => {
    const suunta = Math.atan2(h.b[1] - h.a[1], h.b[0] - h.a[0]);
    lisa.push(sivu(h, 0.45, suunta + 0.65, 30 + r() * 26, 5));
    lisa.push(sivu(h, 0.7, suunta - 0.6, 22 + r() * 20, -4));
  });
  return [...s, ...lisa];
})();

/* Etualan epätarkka oksa oikeassa yläkulmassa (lähikuvan syvyys). */
const ETUALA: Haara = { a: [700, -40], c: [560, 40], b: [470, 120], w0: 34, w1: 10 };

/* Taustan sumeat oksat (syvyys). */
const TAUSTA: Haara[] = [
  { a: [680, 40], c: [420, 70], b: [180, -20], w0: 14, w1: 3 },
  { a: [-20, 120], c: [140, 90], b: [300, 30], w0: 10, w1: 2 },
  { a: [700, 300], c: [560, 250], b: [470, 330], w0: 9, w1: 2 },
  { a: [-30, 20], c: [90, 40], b: [170, 0], w0: 12, w1: 3 },
  { a: [250, 380], c: [330, 330], b: [420, 360], w0: 8, w1: 2 },
];

type Paletti = { taivas: [string, string]; valot: string; oksa: string; tausta: string; lintu: string };
const PALETIT: Record<KausiAvain, Paletti> = {
  sydantalvi: { taivas: ["#6f8d9b", "#d5e1e5"], valot: "#ffffff", oksa: "#1f1914", tausta: "#5a6f78", lintu: "#0a1412" },
  talveen: { taivas: ["#41596a", "#a7b8bf"], valot: "#ffe7bd", oksa: "#1b1612", tausta: "#4b5d66", lintu: "#08110f" },
  kevat: { taivas: ["#8fae9a", "#ece6c8"], valot: "#fff6cf", oksa: "#2a2018", tausta: "#7f9a83", lintu: "#0b1410" },
  kesa: { taivas: ["#6f9f6c", "#e2edba"], valot: "#fdf8c8", oksa: "#2a2016", tausta: "#5f8a59", lintu: "#0a130e" },
  syksy: { taivas: ["#b8743c", "#f2d496"], valot: "#fff0c2", oksa: "#24190f", tausta: "#a06a3c", lintu: "#100c08" },
};

/** Koivun lehti: kärkevä soikio, kanta origossa, kärki +x-suuntaan. */
const LEHTI = "M0 0C6 -8 18 -10 30 0C18 10 6 8 0 0Z";
/** Pieni varpuslintu ilman lajitunnusmerkkejä, jalat origossa, katse vasemmalle. */
const LINTU =
  "M-4 -2L-6 0L-3 0L-1 -3L2 -3L3 0L6 0L4 -3C12 -6 19 -12 22 -18L52 -6L54 -2L48 0L24 -14C26 -22 26 -32 20 -40C14 -48 4 -54 -6 -56C-8 -62 -14 -67 -22 -66C-30 -65 -35 -60 -36 -55L-46 -51L-36 -48C-34 -40 -30 -34 -24 -30C-28 -22 -24 -10 -16 -5Z";

/** Pihlajanmarjaterttu: varsi ja marjat roikkuvat kohdasta k alaspäin. */
function Marjat({ k, r, n, vari }: { k: P; r: () => number; n: number; vari: string }) {
  const m: ReactElement[] = [];
  for (let j = 0; j < n; j++) {
    const x = k[0] + (r() - 0.5) * 34;
    const y = k[1] + 14 + r() * 24;
    m.push(<path key={`v${j}`} d={`M${f(k[0])} ${f(k[1])}Q${f((k[0] + x) / 2)} ${f(k[1] + 4)} ${f(x)} ${f(y)}`} stroke="#3a2a1c" strokeWidth="1.4" fill="none" />);
    m.push(<circle key={`c${j}`} cx={f(x)} cy={f(y)} r="5.2" fill={vari} />);
    m.push(<circle key={`h${j}`} cx={f(x - 1.6)} cy={f(y - 1.8)} r="1.3" fill="#fff" opacity=".55" />);
  }
  return <g>{m}</g>;
}

function Koristeet({ kausi, r, oksat }: { kausi: KausiAvain; r: () => number; oksat: Haara[] }) {
  const osat: ReactElement[] = [];
  const kaikki = [PAA, ...oksat];
  if (kausi === "sydantalvi" || kausi === "talveen") {
    const paksu = kausi === "sydantalvi";
    kaikki.forEach((h, i) => {
      osat.push(
        <path key={`l${i}`} d={ylareuna(h, i === 0 ? 0.05 : 0.08, i === 0 ? 0.95 : 0.9, paksu ? 2.6 : 1.4)} fill="none" stroke="#f7fbfd" strokeWidth={paksu ? (i === 0 ? 9 : 5) : i === 0 ? 4.5 : 2.6} strokeLinecap="round" strokeLinejoin="round" opacity={paksu ? 0.96 : 0.85} />,
      );
    });
    /* Marraskuu–joulukuu: viimeiset pihlajanmarjat. */
    if (!paksu) osat.push(<Marjat key="m" k={piste(oksat[5], 0.6)} r={r} n={9} vari="#b8361c" />);
  }
  if (kausi === "kevat") {
    oksat.forEach((h, i) => {
      [0.4, 0.75, 1].forEach((t, j) => {
        if (i >= 9 && j === 0) return;
        const [x, y] = piste(h, Math.min(t, 0.98));
        const kulma = (Math.atan2(h.b[1] - h.a[1], h.b[0] - h.a[0]) * 180) / Math.PI + (j % 2 ? 50 : -50);
        osat.push(
          <g key={`k${i}-${j}`} transform={`translate(${f(x)} ${f(y)}) rotate(${f(kulma)})`}>
            <ellipse cx="12" cy="0" rx="13" ry="7" fill="#e9e6d6" />
            <ellipse cx="14" cy="-1.5" rx="7" ry="3.4" fill="#f6f0b0" opacity=".9" />
          </g>,
        );
      });
    });
  }
  if (kausi === "kesa" || kausi === "syksy") {
    const varit = kausi === "kesa" ? ["#3f7a34", "#5c9a3f", "#2f6a2c", "#78ad4a"] : ["#e0a12a", "#c9661f", "#f2c247", "#a8461a"];
    oksat.forEach((h, i) => {
      [0.25, 0.45, 0.65, 0.85, 1].forEach((t, j) => {
        if (kausi === "syksy" && r() < 0.35) return; /* syksyllä osa lehdistä on jo pudonnut */
        const [x, y] = piste(h, Math.min(t, 0.99));
        const kulma = (Math.atan2(h.b[1] - h.a[1], h.b[0] - h.a[0]) * 180) / Math.PI + (j % 2 ? 40 : -40) + (r() - 0.5) * 30;
        const koko = 1 + r() * 0.6;
        osat.push(<path key={`v${i}-${j}`} d={LEHTI} transform={`translate(${f(x)} ${f(y)}) rotate(${f(kulma)}) scale(${f(koko)})`} fill={varit[(i + j) % varit.length]} />);
      });
    });
    if (kausi === "syksy") osat.push(<Marjat key="m" k={piste(oksat[5], 0.6)} r={r} n={16} vari="#d9401c" />);
  }
  return <>{osat}</>;
}

export default function AaniMaisema({ kausi }: { kausi: KausiAvain }) {
  const p = PALETIT[kausi];
  const r = rng(kausi.length * 97 + 11);
  const [lx, ly] = piste(PAA, LINTU_T);
  const kallistus = (Math.atan2(PAA.b[1] - PAA.a[1], PAA.b[0] - PAA.a[0]) * 180) / Math.PI * 0.35;
  const paksuus = (PAA.w0 + (PAA.w1 - PAA.w0) * LINTU_T) / 2;
  const id = `ln-m-${kausi}`;
  return (
    <svg className="ln-aani-maisema" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" data-kausi={kausi}>
      <defs>
        <linearGradient id={`${id}-t`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={p.taivas[0]} />
          <stop offset="1" stopColor={p.taivas[1]} />
        </linearGradient>
        <radialGradient id={`${id}-v`}>
          <stop offset="0" stopColor={p.valot} stopOpacity=".55" />
          <stop offset="1" stopColor={p.valot} stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-s`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={`${id}-e`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-t)`} />
      {/* Valopilkut (epätarkka tausta). */}
      {[
        [470, 90, 90],
        [120, 230, 70],
        [560, 280, 60],
        [300, 60, 50],
      ].map(([x, y, rr], i) => (
        <circle key={i} cx={x} cy={y} r={rr} fill={`url(#${id}-v)`} />
      ))}
      <g filter={`url(#${id}-s)`} fill={p.tausta} opacity=".7">
        {TAUSTA.map((h, i) => (
          <path key={i} d={oksaPolku(h)} />
        ))}
      </g>
      <g fill={p.oksa}>
        <path d={oksaPolku(PAA)} />
        {SIVUT.map((h, i) => (
          <path key={i} d={oksaPolku(h)} />
        ))}
      </g>
      <Koristeet kausi={kausi} r={r} oksat={SIVUT} />
      <g filter={`url(#${id}-e)`} opacity=".9">
        <path d={oksaPolku(ETUALA)} fill={p.oksa} />
      </g>
      <path d={LINTU} fill={p.lintu} transform={`translate(${f(lx)} ${f(ly - paksuus + 1)}) rotate(${f(kallistus)}) scale(1.4)`} />
    </svg>
  );
}
