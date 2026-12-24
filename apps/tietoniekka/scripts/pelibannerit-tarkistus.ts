// PELIBANNERIEN VUOTOTARKISTUS: node scripts/run-ts.cjs scripts/pelibannerit-tarkistus.ts
// Ei verkkoa. Sääniekka: kaikki aineiston kierrokset, jokainen laji pakotettuna, molemmat vuorot ja vuorokauden vaihtuminen.
// Kelikamera: jokainen kohdekunta oikeana vastauksena, 60 päivän siemenillä.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import * as S from "@/lib/saaniekka/saa";
import { banneriKartta, KEHYKSET, KYLTTI, LAPPU_H, type Kehys } from "@/lib/saaniekka/bannerikartta";
import { kylttipaikat } from "@/lib/kelikamera/kelikamera";

let virheet = 0, bannereita = 0;
const vaadi = (e: unknown, s: string) => { if (!e) { virheet++; console.log(`  VIRHE: ${s}`); } };
const kansio = path.join(__dirname, "saaniekka-aineisto");
const LAJIT: S.Laji[] = ["kylmin", "lampimin", "puuska", "lumi", "sade", "nakyvyys"];
const ALKU: Record<string, RegExp> = { kylmin: /^Klo (5|18) mitattiin$/, lampimin: /^Klo (5|18) mitattiin$/, puuska: /^Klo (5|18) tuuli puuskissa$/, lumi: /^Lunta on jo$/, sade: /^Tunnissa satoi$/, nakyvyys: /^Klo (5|18) näkyi vain$/ };
const nahty: Record<string, number> = {}, maara: Record<string, number> = {};

function tarkista(k: Pick<S.Kierros, "pvm" | "slotti" | "tehtavat">, tanaan: string, nimi: string, ed?: S.Kierros | null) {
  const u = S.bannerinUutinen(k, tanaan, ed);
  if (!u) return null;
  bannereita++; nahty[`${u.laji}-${k.slotti}`] = (nahty[`${u.laji}-${k.slotti}`] ?? 0) + 1;
  const t = k.tehtavat.find((x) => x.laji === u.laji)!, j = S.jarjestys(t), karki = j[0], kunta = S.ASEMAT[karki.id].k;
  const paikat = S.bannerinPaikat(k, u.laji), data = JSON.stringify({ u, paikat });
  vaadi(S.lukema(t.laji, j[1].v) !== u.lukema, `${nimi}: tasatulos bannerissa`);
  vaadi(ALKU[u.laji].test(u.alku) && (u.laji === "lumi" || u.laji === "sade" || u.alku.startsWith(`Klo ${S.tunti(k.slotti)} `)), `${nimi}: otsikko ${u.alku}`);
  vaadi(u.aika === `${k.pvm === tanaan ? "tänään" : "eilen"} klo ${S.tunti(k.slotti)}`, `${nimi}: aika ${u.aika}`);
  vaadi(!data.includes(`"${karki.n}"`) && !data.includes(karki.id) && !data.includes(kunta), `${nimi}: ${karki.nimi} näkyy datassa`);
  vaadi(paikat.every((p) => p.lukema !== u.lukema && !(p.x === karki.x && p.y === karki.y)), `${nimi}: kärjen lukema tai piste`);
  vaadi(paikat.every((p) => { const a = t.asemat.find((x) => x.n === p.nimi); return a && S.ASEMAT[a.id].k !== kunta; }), `${nimi}: kärjen kunnan asema`);
  for (const [koko, kehys] of Object.entries(KEHYKSET)) {
    const s = banneriKartta(paikat, kehys);
    /* Mainoksessa on pienempi kyltti kuin muissa (Kehys.kyltti). */
    const kyltti = (kehys as Kehys).kyltti ?? KYLTTI;
    vaadi(s, `${nimi} ${koko}: kartta puuttuu (${paikat.length} asemaa)`);
    if (!s) continue;
    maara[`${koko} ${s.laput.length}`] = (maara[`${koko} ${s.laput.length}`] ?? 0) + 1;
    vaadi(JSON.stringify(s) === JSON.stringify(banneriKartta(paikat, kehys)), `${nimi} ${koko}: ei deterministinen`);
    const L = s.laput.map((p) => [p.lx, p.Y - 6, p.lx + p.lw, p.ly + LAPPU_H]);
    L.forEach((a, i) => {
      vaadi(a[0] >= 0 && a[1] >= 0 && a[2] <= kehys.w && a[3] <= kehys.h, `${nimi} ${koko}: lappu reunan yli`);
      vaadi(a[0] >= kyltti.w || a[3] <= kehys.h - kyltti.h, `${nimi} ${koko}: lappu kyltin päällä`);
      L.forEach((b, m) => { if (i < m) vaadi(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1], `${nimi} ${koko}: laput päällekkäin`); });
    });
  }
  return u;
}

console.log("1. Sääniekka");
let ed: S.Kierros | null = null;
for (const f of fs.readdirSync(kansio).filter((x) => x.endsWith(".xml.gz")).sort()) {
  const [, kkpp, h] = f.match(/^(\d\d-\d\d)_(\d+)/)!;
  const pvm = `2026-${kkpp}`, slotti: S.Slotti = h === "5" ? "aamu" : "ilta";
  const k = S.muodosta(S.lueHavainnot(zlib.gunzipSync(fs.readFileSync(path.join(kansio, f))).toString(), S.havaintohetki(pvm, slotti)), pvm, slotti);
  for (const tanaan of [pvm, S.siirra(pvm, 1)]) {
    tarkista(k, tanaan, f, ed);
    for (const laji of LAJIT) {
      const t = k.tehtavat.find((x) => x.laji === laji);
      if (!t) continue;
      for (const s of ["aamu", "ilta"] as const) tarkista({ pvm, slotti: s, tehtavat: [t] }, tanaan, `${f} ${laji} ${s}`);
      /* Tasatulos: toiseksi paras saa kärjen lukeman → laji ohitetaan. */
      const j = S.jarjestys(t);
      const tasa = { ...t, asemat: t.asemat.map((a) => (a.id === j[1].id ? { ...a, v: j[0].v } : a)) };
      vaadi(S.bannerinUutinen({ pvm, slotti, tehtavat: [tasa] }, tanaan) === null, `${f} ${laji}: tasatulos valittiin`);
      const muu = S.bannerinUutinen({ pvm, slotti, tehtavat: k.tehtavat.map((x) => (x.laji === laji ? tasa : x)) }, tanaan);
      vaadi(!muu || muu.laji !== laji, `${f} ${laji}: tasatulos valittiin muiden joukosta`);
      vaadi(!S.bannerinPaikat({ tehtavat: [tasa] }, laji).some((p) => p.nimi === j[1].n), `${f} ${laji}: tasatulosasema kartalla`);
    }
  }
  ed = k;
}
for (const l of LAJIT) for (const s of ["aamu", "ilta"]) vaadi(nahty[`${l}-${s}`], `laji ${l} ${s} jäi testaamatta`);
console.log(`  ${bannereita} banneria, asemia kartalla ${JSON.stringify(maara)}`);

console.log("2. Kelikamera");
const kohteet = [["Enontekiö", "Kilpisjärvi"], ["Hanko"], ["Kuusamo", "Ruka"], ["Kristiinankaupunki"], ["Espoo", "Keilaniemi"], ["Espoo", "Leppävaara"], ["Forssa"], ["Parainen", "Nauvo", "Turunmaa"], ["Turku"], ["Inari", "Saariselkä"], ["Ivalo", "Inari"]]
  .map(([vastaus_kunta, ...hyvaksytyt], i) => ({ kohde: `K${i}`, vastaus_kunta, hyvaksytyt }));
const parit = new Set<string>();
for (const o of kohteet) for (let d = 0; d < 60; d++) {
  const siemen = S.siirra("2026-12-22", d), p = kylttipaikat(kohteet, o, siemen);
  vaadi(p && p[0] !== p[1] && p.every((n) => n.length <= 12 && n !== o.vastaus_kunta && !o.hyvaksytyt.includes(n)), `${o.vastaus_kunta} ${siemen}: ${p}`);
  vaadi(JSON.stringify(p) === JSON.stringify(kylttipaikat([...kohteet].reverse(), o, siemen)), `${siemen}: järjestys vaikuttaa`);
  parit.add(String(p));
}
vaadi(kylttipaikat(kohteet.slice(0, 2), kohteet[0], "x") === null, "yksi nimi ei riitä");
console.log(`  ${parit.size} eri paria`);
console.log(virheet ? `\n${virheet} virhettä` : "\nOK");
process.exit(virheet ? 1 : 0);
