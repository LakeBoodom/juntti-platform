// Kahvisudokun moottorin tarkistus (Heikki 31.12.2026): node scripts/run-ts.cjs scripts/kahvisudoku-moottori.ts [koko-taso]
// Joka koolla ja tasolla 120 siementä + vuoden päivän tehtävät: tasan yksi ratkaisu (oma haku, ei moottorin omaa), vihjeet
// ratkaisevat alusta loppuun ja toipuvat väärästä numerosta, sama siemen → sama lauta, tunniste palautuu. Lukittu tarkiste:
// moottorin tulos ei saa muuttua ilman versionumeroa. Yhden yhdistelmän voi ajaa erikseen (rinnakkain), esim. 9-vaikea.
import { tiiviste } from "../lib/alypelit/jako";
import { SUDOKU_KOOT, SUDOKU_TASOT } from "../lib/alypelit/kahvisudoku/asetukset";
import { MOOTTORIN_VERSIO } from "../lib/alypelit/kahvisudoku/moottori";
import { paivanSiemen, ratkaistu, siemenAvaimesta, sudokuTunniste, sudokuTunnisteesta, teeSudoku, vihje, type SudokuLauta } from "../lib/alypelit/kahvisudoku/peli";

const LUKITTU: Record<number, Record<string, string>> = { 1: { "6-helppo": "1ho9xan", "6-keskitaso": "9vv2e9", "6-vaikea": "11clgz3", "9-helppo": "3g1wum", "9-keskitaso": "1vruhat", "9-vaikea": "1kgye2n" } };
let virheet = 0;
const ok = (e: boolean, v: string) => { if (!e) { virheet++; if (virheet < 20) console.log("VIRHE:", v); } };

/** Riippumaton ratkaisujen laskuri: rivi, sarake ja lohko lasketaan tässä uudelleen. Pysähtyy kahteen. */
function ratkaisuja(g0: number[], n: number): number {
  const bh = n === 9 ? 3 : 2, g = g0.slice();
  const [r, c, b] = [0, 1, 2].map(() => Array<number>(n).fill(0));
  const lohko = (i: number) => Math.floor(Math.floor(i / n) / bh) * (n / 3) + Math.floor((i % n) / 3);
  g.forEach((d, i) => { if (d) { r[Math.floor(i / n)] |= 1 << d; c[i % n] |= 1 << d; b[lohko(i)] |= 1 << d; } });
  let maara = 0;
  (function hae() {
    if (maara > 1) return;
    let paras = -1, vahiten = 99, maski = 0;
    for (let i = 0; i < g.length; i++) if (!g[i]) {
      const k = r[Math.floor(i / n)] | c[i % n] | b[lohko(i)];
      let vapaita = 0;
      for (let d = 1; d <= n; d++) if (!((k >> d) & 1)) vapaita++;
      if (vapaita < vahiten) { vahiten = vapaita; paras = i; maski = k; }
    }
    if (paras < 0) { maara++; return; }
    for (let d = 1; d <= n; d++) if (!((maski >> d) & 1)) {
      const [x, y, z, m] = [Math.floor(paras / n), paras % n, lohko(paras), 1 << d];
      g[paras] = d; r[x] |= m; c[y] |= m; b[z] |= m;
      hae();
      g[paras] = 0; r[x] &= ~m; c[y] &= ~m; b[z] &= ~m;
    }
  })();
  return maara;
}
function ratkaiseVihjeilla(koko: 6 | 9, p: SudokuLauta, v: number[]): boolean {
  for (let k = 0; k < 200 && !ratkaistu(koko, v); k++) {
    const h = vihje(koko, p, v);
    if (!h || !h.teksti) return false;
    v[h.ruutu] = h.d ?? 0;
  }
  return v.join() === p.ratkaisu.join();
}

for (const { id: koko } of SUDOKU_KOOT) for (const { id: taso } of SUDOKU_TASOT) {
  const nimi = `${koko}-${taso}`;
  if (process.argv[3] && process.argv[3] !== nimi) continue;
  const paivat = Array.from({ length: 365 }, (_, d) => new Date(Date.UTC(2026, 11, 31 + d)).toISOString().slice(0, 10));
  const siemenet = [...Array.from({ length: 120 }, (_, i) => siemenAvaimesta(`testi:${i}`)), ...paivat.map((iso) => paivanSiemen(iso, koko, taso))];
  const ajat: number[] = [];
  let summa = "";
  siemenet.forEach((s, k) => {
    const t0 = performance.now();
    const p = teeSudoku(koko, taso, s);
    ajat.push(performance.now() - t0);
    ok(p.annettu.every((d, i) => !d || d === p.ratkaisu[i]), `${nimi} ${s}: annettu ei täsmää`);
    ok(ratkaisuja(p.annettu, koko) === 1, `${nimi} ${s}: ratkaisuja ei tasan yksi`);
    ok(ratkaiseVihjeilla(koko, p, p.annettu.slice()), `${nimi} ${s}: vihje ei ratkaise`);
    const sotku = p.annettu.map((d, i) => d || ((i * 7 + s) % 5 ? 0 : (p.ratkaisu[i] % koko) + 1));
    ok(ratkaiseVihjeilla(koko, p, sotku), `${nimi} ${s}: vihje ei toivu virheistä`);
    if (k % 40 === 0) ok(JSON.stringify(teeSudoku(koko, taso, s)) === JSON.stringify(p), `${nimi} ${s}: ei toistettava`);
    if (k < 120) summa += p.annettu.join("") + p.ratkaisu.join("");
    const t = sudokuTunnisteesta(sudokuTunniste(koko, taso, s), paivat[0]);
    ok(t?.koko === koko && t.taso === taso && t.siemen === s && t.paiva === (s === paivanSiemen(paivat[0], koko, taso) ? paivat[0] : null), `${nimi} ${s}: tunniste ei palaudu`);
  });
  ajat.sort((a, b) => a - b);
  const tarkiste = tiiviste(summa).toString(36);
  ok(LUKITTU[MOOTTORIN_VERSIO]?.[nimi] === tarkiste, `moottorin v${MOOTTORIN_VERSIO} tulos muuttui (${nimi}: "${tarkiste}"): nosta versionumeroa`);
  console.log(`${nimi}: ${siemenet.length} lautaa, arvonta mediaani ${ajat[ajat.length >> 1].toFixed(1)} ms, hitain ${ajat.at(-1)!.toFixed(1)} ms`);
}
for (const x of ["", "2-6-helppo-abc", "1-7-helppo-abc", "1-6-keski-abc", "1-6-helppo-zzzzzzz", "1-6-helppo-<x>"]) ok(sudokuTunnisteesta(x, "2026-12-31") === null, `tunniste "${x}" hyväksyttiin`);
console.log(virheet ? `${virheet} virhettä` : "Kaikki tarkistukset OK");
process.exit(virheet ? 1 : 0);
