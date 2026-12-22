// KERROSTALOKYTTÄÄJÄN PIIRTO (prototyyppi 22.12.2026, vain kaupunki). Palauttaa SVG:n sisällön merkkijonona: kaikki arvot
// ovat pelin omia numeroita, ei käyttäjän syötettä. Moottori ei tunne tätä tiedostoa, joten Mökkirauha tekee oman
// piirtonsa samoilla laudan tiedoilla. Värit: kerrostalo.css (--krt-*). 100 yksikköä = yksi ruutu.
import { talot, valot, type Lauta, type Merkit, type Ristiriita } from "@/lib/alypelit/kerrostalo/peli";

const U = 100;
export const LASI = "#ffd766";
const LASI_VIRHE = "#ff5a45";
type P = [number, number];

// Leikkipihan varusteet: hiekkalaatikko, kiipeilyteline ja keinu.
const yard = [
  (x: number, y: number)=>`<rect x="${x-24}" y="${y-19}" width="48" height="38" rx="5" fill="#b5713f"/><rect x="${x-18}" y="${y-13}" width="36" height="26" rx="2" fill="#f1d696"/><path d="M${x-9} ${y+7}l3-13h11l3 13z" fill="#e4553f"/>`,
  (x: number, y: number)=>`<path d="M${x-24} ${y+22}v-42h48v42" fill="none" stroke="#4d5468" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x-15} ${y-20}h30v31h-30z" fill="#c4433a"/><path d="M${x-15} ${y-11}h30m-30 12h30" stroke="#ffd98a" stroke-width="4"/>`,
  (x: number, y: number)=>`<path d="M${x-22} ${y+20}l9-40h26l9 40M${x-13} ${y-20}l-3 0" fill="none" stroke="#3f63a8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x-5} ${y-20}v28m10-28v28" stroke="#e8ebf2" stroke-width="3"/><path d="M${x-9} ${y+9}h18" stroke="#e4553f" stroke-width="6" stroke-linecap="round"/>`];
const lehmus = (x: number, y: number)=>`<path d="M${x-5} ${y+2}h10v36h-10z" fill="#5a3b2c"/><circle cx="${x-15}" cy="${y-2}" r="21" fill="var(--krt-tree)"/><circle cx="${x+16}" cy="${y}" r="20" fill="var(--krt-tree)"/><circle cx="${x}" cy="${y-20}" r="25" fill="var(--krt-tree2)"/><circle cx="${x-8}" cy="${y-27}" r="9" fill="var(--krt-cap)"/><circle cx="${x+13}" cy="${y-8}" r="6" fill="var(--krt-cap)"/>`;
const auto = (x: number, y: number, i: number) => `<path d="M${x-36} ${y+14}v-15q0-5 6-6l10-2 8-13h22l10 13 11 3q5 1 5 6v14z" fill="${['#d9912b','#5f8f8b','#b5452f'][i%3]}"/><path d="M${x-15} ${y-9}l6-9h7v9zM${x+3} ${y-18}h7l6 9h-13z" fill="#dff0fa"/><circle cx="${x-19}" cy="${y+15}" r="8" fill="#1d1b28"/><circle cx="${x+20}" cy="${y+15}" r="8" fill="#1d1b28"/>`;
const mikko = (x: number, y: number)=>`<g transform="translate(${x} ${y})"><path d="M-23 22Q-22 3 0 3T23 22Z" fill="#5a3322"/><path d="M-19 15l6-6 6 6 7-6 7 6 6-6 6 6" fill="none" stroke="#f0e2c4" stroke-width="4"/><path d="M-17-10Q-17 8 0 9T17-10Z" fill="#f0b98f"/><path d="M-19-6Q-23-29 0-31T19-6L15-15Q2-13-6-19-12-13-15-13Z" fill="#7a4a26"/><circle cx="-7" cy="-9" r="5" fill="#fff"/><circle cx="7" cy="-9" r="5" fill="#fff"/><circle class="eye" cx="-7" cy="-9" r="2.600" fill="#1d1420"/><circle class="eye" cx="7" cy="-9" r="2.600" fill="#1d1420"/><path d="M-10 2Q-5-4 0-1 5-4 10 2 4 4 0 2-4 4-10 2Z" fill="#8a5427"/></g>`;
const laura = (x: number, y: number)=>`<g transform="translate(${x} ${y})"><path d="M-20-10Q-25 8-19 15H19Q25 8 20-10Q18-31 0-31T-20-10Z" fill="#e0b45c"/><path d="M-22 22Q-21 6 0 6T22 22Z" fill="#5a2c1c"/><path d="M-19 22l4-13 7 1-1 12zM19 22l-4-13-7 1 1 12z" fill="#f0e2c4"/><path d="M-14-12Q-15 8 0 10T14-12Q8-24 0-24T-14-12Z" fill="#f3c5a0"/><path d="M-16-6Q-17-26 2-27 17-26 16-6 13-18 2-21-9-18-16-6Z" fill="#f0cb78"/><circle cx="-6" cy="-8" r="4.600" fill="#fff"/><circle cx="7" cy="-8" r="4.600" fill="#fff"/><circle class="eye" cx="-5" cy="-8" r="2.500" fill="#1d1420"/><circle class="eye" cx="8" cy="-8" r="2.500" fill="#1d1420"/><path d="M-4 3h9" stroke="#b5483c" stroke-width="3" stroke-linecap="round"/></g>`;
// Elementtitalo: oranssit verhot ikkunoissa, parvekkeet oikealla.
export const talo = (w: string) => `<path d="M-34-50h68v84h-68z" fill="#eadcc2"/><path d="M20-50h14v84h-14z" fill="#cdb797"/><path d="M-34-23h54M-34 4h54" stroke="#c9b490" stroke-width="2.500"/><path d="M-37-56h74v8h-74z" fill="#5a3322"/><path d="M-22-64h9v9h-9z" fill="#5a3322"/>${[-43,-16].map(y=>`<path d="M-28 ${y}h18v15h-18z" fill="${w}"/><path d="M-28 ${y}h6l-3 15h-3z" fill="#d2691e"/><path d="M-4 ${y}h18v15h-18z" fill="${w}"/><path d="M-4 ${y+7}h22v10h-22z" fill="#d2691e"/><path d="M-4 ${y+7}h22" stroke="#5a3322" stroke-width="2.500"/>`).join('')}<path d="M-28 11h18v13h-18z" fill="${w}"/><path d="M-28 11h6l-3 13h-3z" fill="#d2691e"/><path d="M-3 9h15v25h-15z" fill="#5a3322"/><path d="M0 12h9v9h-9z" fill="${w}"/>`;

/** Pihan ääriviiva: kuljetaan ruutujen reuna ympäri, vedetään sisään ja pyöristetään. */
function aariviiva(p: Lauta, l: number, sisaan: number): string {
  const { n } = p;
  const on = (r: number, c: number) => r >= 0 && c >= 0 && r < n && c < n && p.lake[r * n + c] === l;
  const reunat = new Map<string, [number, number, number, number]>();
  let alku = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (on(r, c)) {
    for (const [t, x, y, u, v] of [[on(r - 1, c), c, r, c + 1, r], [on(r, c + 1), c + 1, r, c + 1, r + 1], [on(r + 1, c), c + 1, r + 1, c, r + 1], [on(r, c - 1), c, r + 1, c, r]] as [boolean, number, number, number, number][]) {
      if (!t) { reunat.set(`${x},${y}`, [x, y, u, v]); alku ||= `${x},${y}`; }
    }
  }
  const q: P[] = [];
  let k = alku;
  do {
    const [x, y, u, v] = reunat.get(k)!;
    const dx = u - x, dy = v - y;
    for (const t of [0.22, 0.78]) q.push([(x + dx * t) * U - dy * sisaan, (y + dy * t) * U + dx * sisaan]);
    k = `${u},${v}`;
  } while (k !== alku);
  const m = (a: P, b: P) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  return `M${m(q[q.length - 1], q[0])}${q.map((a, i) => `Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${m(a, q[(i + 1) % q.length])}`).join("")}Z`;
}

export type Tehosteet = { /** Juuri rakennettu talo. */ pop?: number; /** Virheen tärähdys. */ tarina?: boolean; /** Vihjeen osoittama ruutu. */ merkki?: number };

export function piirraLauta(p: Lauta, m: Merkit, bad: Ristiriita[], o: { valmis: boolean; haamu: number; fx: Tehosteet }): string {
  const { n } = p;
  const xy = (i: number): P => [(i % n) * U + 50, Math.floor(i / n) * U + 50];
  const cs = talot(m);
  const virheet = new Set(bad.flatMap((b) => [b[0], b[1]]));
  const pari = bad[bad.length - 1];
  const taloksi = (i: number, haamu: boolean, kuka: "L" | "M" | null) => {
    const [x, y] = xy(i);
    const vika = virheet.has(i);
    return `<g transform="translate(${x} ${y + 6})"><g class="${haamu ? "krt-haamu" : ""}${o.fx.pop === i ? " krt-pop" : ""}${vika && o.fx.tarina ? " krt-tarina" : ""}"><g transform="translate(0 -1) scale(.94)">${talo(vika ? LASI_VIRHE : LASI)}</g>${kuka ? (kuka === "L" ? laura : mikko)(0, -8) : ""}</g></g>`;
  };
  let g = `<defs>${[[0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [1, 0, 0, 0]].map((q, k) => `<linearGradient id="krt-v${k}" x1="${q[0]}" y1="${q[1]}" x2="${q[2]}" y2="${q[3]}"><stop stop-color="#ffd766" stop-opacity=".85"/><stop offset="1" stop-color="#ffe7a3" stop-opacity=".45"/></linearGradient>`).join("")}</defs>`;
  for (let i = 0; i < n * n; i++) {
    const [x, y] = xy(i);
    if ((Math.floor(i / n) + (i % n)) % 2) g += `<path d="M${x - 50} ${y - 50}h100v100h-100z" fill="var(--krt-ground2)"/>`;
  }
  p.cand.forEach((_, l) => {
    g += `<path d="${aariviiva(p, l, 13)}" fill="var(--krt-water)" stroke="var(--krt-shore)" stroke-width="9"/>`;
    p.lake.flatMap((v, i) => (v === l ? [i] : [])).forEach((i, k) => { const [x, y] = xy(i); g += yard[(k + l) % 3](x, y); });
  });
  // Ikkunavalot näyttävät säännön: valo kulkee, kunnes puu pysäyttää sen.
  for (const c of cs) {
    const [x, y] = xy(c);
    valot(p, c).forEach((r, k) => {
      if (r < 1) return;
      const pit = r * U + 46, h = 30;
      const [a, b] = [[-1, 0], [0, 1], [1, 0], [0, -1]][k];
      g += `<g class="${o.fx.pop === c ? "krt-valo" : ""}"><rect x="${b < 0 ? x - pit : b ? x : x - h}" y="${a < 0 ? y - pit : a ? y : y - h}" width="${b ? pit : h * 2}" height="${a ? pit : h * 2}" rx="14" fill="url(#krt-v${k})" opacity="${o.valmis ? 0.35 : 1}"/></g>`;
    });
  }
  for (const [a, b, laji] of bad) if (laji === "nakyy") g += `<path d="M${xy(a)}L${xy(b)}" stroke="#ff5a45" stroke-width="60" opacity=".85"/>`;
  const nahty = new Set(cs.flatMap((c) => [...p.see[c]]));
  const taynna = new Set(cs.map((c) => p.shore[c]));
  for (let i = 0; i < n * n; i++) {
    const [x, y] = xy(i);
    if (p.tree[i]) g += lehmus(x, y + 6);
    else if (p.rock[i]) g += auto(x, y, i);
    else if (m[i] === 1) g += taloksi(i, false, pari?.[2] !== "nakyy" ? null : i === pari[0] ? "L" : i === pari[1] ? "M" : null);
    else if (m[i] === 2) {
      if (!o.valmis) g += `<path d="M${x - 14} ${y - 14}l28 28m0-28l-28 28" stroke="#1a1428" stroke-width="15" stroke-linecap="round"/><path d="M${x - 14} ${y - 14}l28 28m0-28l-28 28" stroke="var(--krt-peg)" stroke-width="7" stroke-linecap="round"/>`;
    } else if (i === o.haamu) g += taloksi(i, true, null);
    else if (p.shore[i] >= 0 && !o.valmis) g += `<rect x="${x - 25}" y="${y - 25}" width="50" height="50" rx="12" fill="none" stroke="var(--krt-peg)" stroke-width="5" class="krt-paikka" stroke-dasharray="13 12" stroke-dashoffset="6" opacity="${nahty.has(i) || taynna.has(p.shore[i]) ? 0.22 : 0.95}"/>`;
    if (o.fx.merkki === i) g += `<rect x="${x - 45}" y="${y - 45}" width="90" height="90" rx="20" fill="none" stroke="#fff" stroke-width="8"/>`;
  }
  return g;
}
