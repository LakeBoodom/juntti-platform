// Kerrostalokyttääjän moottorin tarkistus (Heikki 22.12.2026): node scripts/run-ts.cjs scripts/kerrostalo-moottori.ts
// 1) 400 siementä per taso + 730 päivän tehtävät: tasan yksi ratkaisu (oma raakahaku, ei moottorin omaa laskuria), vihje
//    ratkaisee alusta loppuun, sama siemen → sama lauta. 2) Vihje toipuu väärästä talosta ja rastista. 3) Tunnisteet.
// 4) Lukittu tarkiste: moottorin tulos ei saa muuttua ilman versionumeroa.
import { MOOTTORIN_VERSIO } from "../lib/alypelit/kerrostalo/moottori";
import { KERROSTALO_TASOT, kerrostaloTunniste, lueKerrostaloTunniste, paivanSiemen, ratkaistu, ristiriidat, siemenAvaimesta, talot, teeLauta, vihje, type Lauta, type Merkit } from "../lib/alypelit/kerrostalo/peli";
import { tiiviste } from "../lib/alypelit/jako";

const LUKITTU: Record<number, string> = { 1: "g714sm" };
let virheet = 0;
const ok = (e: boolean, v: string) => { if (!e) { virheet++; if (virheet < 20) console.log("VIRHE:", v); } };

/** Riippumaton raakahaku pelin säännöistä: naapuruus ja näkyvyys lasketaan tässä uudelleen. */
function ratkaisuja(p: Lauta): number {
  const { n } = p;
  const vieressa = (i: number) => [i >= n ? i - n : -1, i < n * (n - 1) ? i + n : -1, i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1].filter((j) => j >= 0);
  const pihoja = Math.max(...p.lake) + 1;
  const paikat = Array.from({ length: pihoja }, (_, l) => p.lake.flatMap((v, i) => (v < 0 && !p.tree[i] && !p.rock[i] && vieressa(i).some((j) => p.lake[j] === l) ? [i] : [])));
  ok(paikat.every((q, l) => q.slice().sort().join() === p.cand[l].slice().sort().join()), "rakennuspaikat eivät vastaa sääntöä");
  const nakee = (a: number, b: number) => {
    const [r1, c1, r2, c2] = [Math.floor(a / n), a % n, Math.floor(b / n), b % n];
    if (r1 !== r2 && c1 !== c2) return false;
    const d = r1 === r2 ? 1 : n;
    for (let i = Math.min(a, b) + d; i < Math.max(a, b); i += d) if (p.tree[i]) return false;
    return true;
  };
  let maara = 0;
  (function hae(l: number, v: number[]) {
    if (l === pihoja) { maara++; return; }
    for (const i of paikat[l]) if (!v.some((x) => nakee(x, i))) hae(l + 1, [...v, i]);
  })(0, []);
  return maara;
}
function ratkaiseVihjeilla(p: Lauta, m: Merkit): boolean {
  for (let k = 0; k < 200 && !ratkaistu(p, m); k++) {
    const h = vihje(p, m);
    if (!h) return false;
    m[h.ruutu] = h.asetus ?? 0;
  }
  return ratkaistu(p, m) && talot(m).slice().sort().join() === p.sol.slice().sort().join();
}

let summa = "";
for (const { id: taso } of KERROSTALO_TASOT) {
  const siemenet = [...Array.from({ length: 400 }, (_, i) => siemenAvaimesta(`testi:${i}`)), ...Array.from({ length: 730 }, (_, d) => paivanSiemen(new Date(Date.UTC(2026, 11, 22 + d)).toISOString().slice(0, 10), taso))];
  const ajat: number[] = [];
  siemenet.forEach((s, k) => {
    const t0 = performance.now();
    const p = teeLauta(taso, s);
    ajat.push(performance.now() - t0);
    if (!p) return ok(false, `${taso} ${s}: ei lautaa`);
    ok(ratkaisuja(p) === 1, `${taso} ${s}: ratkaisuja ei tasan yksi`);
    ok(ratkaiseVihjeilla(p, Array(p.n * p.n).fill(0)), `${taso} ${s}: vihje ei ratkaise`);
    const sotku: Merkit = p.shore.map((l, i) => (l < 0 ? 0 : (((i * 7 + s) % 3) as 0 | 1 | 2)));
    ok(ratkaiseVihjeilla(p, sotku), `${taso} ${s}: vihje ei toivu virheistä`);
    ok(ristiriidat(p, p.shore.map((_, i) => (p.sol.includes(i) ? 1 : 0))).length === 0, `${taso} ${s}: ratkaisussa ristiriita`);
    if (k % 20 === 0) ok(JSON.stringify(teeLauta(taso, s)) === JSON.stringify(p), `${taso} ${s}: ei toistettava`);
    if (k < 400) summa += [p.lake, p.tree.map(Number), p.rock.map(Number), p.sol].join(";");
    const tn = lueKerrostaloTunniste(kerrostaloTunniste(taso, s));
    ok(tn?.taso === taso && tn.siemen === s, `${taso} ${s}: tunniste ei palaudu`);
  });
  ajat.sort((a, b) => a - b);
  console.log(`${taso}: ${siemenet.length} lautaa, arvonta mediaani ${ajat[ajat.length >> 1].toFixed(1)} ms, 95 % ${ajat[Math.floor(ajat.length * .95)].toFixed(1)} ms, hitain ${ajat.at(-1)!.toFixed(1)} ms`);
}
for (const x of ["", "2-helppo-abc", "1-outo-abc", "1-helppo-zzzzzzz", "1-helppo-<x>"]) ok(lueKerrostaloTunniste(x) === null, `tunniste "${x}" hyväksyttiin`);
const tarkiste = tiiviste(summa).toString(36);
ok(LUKITTU[MOOTTORIN_VERSIO] === tarkiste, `moottorin v${MOOTTORIN_VERSIO} tulos muuttui (${tarkiste}): nosta versionumeroa`);
console.log(virheet ? `${virheet} virhettä` : "Kaikki tarkistukset OK");
process.exit(virheet ? 1 : 0);
