// SÄÄNIEKAN TARKISTUS: node scripts/run-ts.cjs scripts/saaniekka-tarkistus.ts [aineistokansio]
// Ei verkkoa. Aineisto: Ilmatieteen laitoksen havainnot (CC BY 4.0), tiedostonimi KK-PP_tunti.xml.gz Suomen aikaa.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import * as S from "@/lib/saaniekka/saa";
import { placeLabels, sijoitaLaput, FRAME } from "@/lib/saaniekka/nimilaput";
import asemat from "../lib/saaniekka/asemat.json";

let virheet = 0;
const vaadi = (ehto: unknown, s: string) => { if (!ehto) { virheet++; console.log(`  VIRHE: ${s}`); } };
const kansio = process.argv[3] ?? path.join(__dirname, "saaniekka-aineisto");

console.log("1. Ajat (talvi, kesä, kellonsiirrot, julkaisuhetken raja)");
for (const [pvm, siirtyma] of [["2026-07-01", 3], ["2026-12-10", 2], ["2026-03-29", 3], ["2026-10-25", 2]] as const)
  for (const s of ["aamu", "ilta"] as const) {
    vaadi(new Date(S.havaintohetki(pvm, s)).getUTCHours() === S.tunti(s) - siirtyma, `${pvm} ${s} UTC-tunti`);
    const j = S.julkaisuhetki(pvm, s);
    vaadi(S.uusinPvm(j, s) === pvm && S.uusinPvm(j - 1, s) === S.siirra(pvm, -1), `${pvm} ${s} julkaisuraja`);
  }
const klo = (h: number, m: number) => S.helsinki("2026-12-14", h, m);
vaadi(S.uusinSlotti(klo(5, 29)) === "ilta" && S.uusinPvm(klo(5, 29), "ilta") === "2026-12-13", "05.29 → eilisilta");
vaadi(S.uusinSlotti(klo(5, 30)) === "aamu", "05.30 → aamu");
vaadi(S.uusinSlotti(klo(18, 29)) === "aamu" && S.uusinSlotti(klo(18, 30)) === "ilta", "18.30 → ilta");
vaadi(S.uusinSlotti(klo(0, 5)) === "ilta" && S.uusinPvm(klo(0, 5), "aamu") === "2026-12-13", "keskiyön jälkeen eilinen");

console.log("2. Kierrokset");
let historia: S.Historia = [], edellinenKk = "", edellinenK: S.Kierros | null = null;
const arvaus: number[] = [], lajeja: Record<string, number> = {};
let tehtavia = 0, jaetut = 0, yli420 = 0, yli520 = 0, n = 0, pienennetty = 0, pitkat = 0, rajattuja = 0;
const kuvaus = (a: S.Asema, t: S.Tehtava) => `${a.n} ${S.lukema(t.laji, a.v)}`;
for (const f of fs.readdirSync(kansio).filter((x) => x.endsWith(".xml.gz")).sort((a, b) => a.slice(0, 5).localeCompare(b.slice(0, 5)) || parseInt(a.slice(6)) - parseInt(b.slice(6)))) {
  const [, kkpp, h] = f.match(/^(\d\d-\d\d)_(\d+)/)!;
  const pvm = `2026-${kkpp}`, slotti: S.Slotti = h === "5" ? "aamu" : "ilta";
  if (edellinenKk !== kkpp.slice(0, 2)) historia = [];
  edellinenKk = kkpp.slice(0, 2);
  const h1 = S.lueHavainnot(zlib.gunzipSync(fs.readFileSync(path.join(kansio, f))).toString(), S.havaintohetki(pvm, slotti));
  const k = S.muodosta(h1, pvm, slotti, historia);
  vaadi(JSON.stringify(k) === JSON.stringify(S.muodosta(h1, pvm, slotti, historia)), `${f}: ei deterministinen`);
  vaadi(k.tehtavat.length === 6 && new Set(k.tehtavat.map((t) => t.laji)).size === 6, `${f}: kuusi eri tehtävää`);
  console.log(`  ${kkpp} ${slotti}: ${k.tehtavat.map((t) => `${t.laji}${t.rajattu ? "*" : ""} ${kuvaus(S.jarjestys(t)[0], t)}`).join(" | ")}`);
  const u = S.bannerinUutinen(k, pvm, edellinenK);
  vaadi(u && u.alku && k.tehtavat.some((t) => t.laji === u.laji && S.lukema(t.laji, S.jarjestys(t)[0].v) === u.lukema) && !k.tehtavat.some((t) => t.asemat.some((a) => `${u.alku} ${u.lukema}`.includes(a.n))), `${f}: bannerin uutinen`);
  console.log(`    banneri: ${u?.alku} ${u?.lukema}. Missä?`);
  edellinenK = k;
  let ka = 0;
  for (const t of k.tehtavat) {
    tehtavia++; lajeja[t.laji] = (lajeja[t.laji] ?? 0) + 1; if (t.rajattu) rajattuja++;
    const j = S.jarjestys(t), p = t.asemat.map((a) => S.pisteet(t, a));
    vaadi(new Set(t.asemat.map((a) => a.n)).size === 6, `${f} ${t.laji}: samannimiset laput`);
    vaadi(S.pisteet(t, j[0]) === 100 && S.pisteet(t, j[5]) === 0 && p.every((x) => x >= 0 && x <= 100), `${f} ${t.laji}: pisteet ${p}`);
    vaadi(S.pisteet(t, j[0], true) === 85 && S.pisteet(t, j[5], true) === 0, `${f} ${t.laji}: vihje`);
    vaadi(S.vihjeAsemat(t).length === 3 && S.vihjeAsemat(t).some((a) => a.id === j[0].id), `${f} ${t.laji}: vihjeessä kärki`);
    vaadi(!historia.slice(0, S.LAJIT[t.laji].jaahy).some((e) => e.some((x) => x.laji === t.laji && x.voittaja === j[0].id)), `${f} ${t.laji}: voittaja toistuu`);
    vaadi(!/NaN|undefined|Infinity/.test(JSON.stringify([S.saauutinen(t), S.aikarivi(k, t.laji, pvm), t.asemat.map((a) => S.lukema(t.laji, a.v))])), `${f} ${t.laji}: tekstit`);
    if (S.sija(t, j[1]) === 1) jaetut++;
    ka += p.reduce((a, b) => a + b) / 6;
    const pts = S.rajaus(t.asemat).pisteet;
    for (const [leveys, w, hh] of [[288, 100, 54], [358, 106, 54], [548, 120, 54], [680, 120, 54]] as const) {
      const kk = leveys / FRAME.w;
      if (!placeLabels(pts, { chipW: w / kk, chipH: hh / kk })) pienennetty++;
      const L = sijoitaLaput(pts, leveys, w, hh);
      L.forEach((a, i) => {
        vaadi(a.left >= 0 && a.top >= 0 && a.left + a.width <= 100 && a.top + a.height <= 100, `${f} ${t.laji} ${leveys}: lappu kartan ulkopuolella`);
        L.forEach((b, m) => { if (i < m) vaadi(a.left + a.width <= b.left || b.left + b.width <= a.left || a.top + a.height <= b.top || b.top + b.height <= a.top, `${f} ${t.laji} ${leveys}: laput päällekkäin`); });
        if (Math.hypot(a.ax - pts[i].X, a.ay - pts[i].Y) > 45) pitkat++;
      });
    }
  }
  arvaus.push(ka);
  let s = 12345;
  const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 4000; i++) { const x = k.tehtavat.reduce((a, t) => a + S.pisteet(t, t.asemat[Math.floor(rnd() * 6)]), 0); n++; if (x >= 420) yli420++; if (x >= 520) yli520++; }
  historia = [S.historiaksi(k), ...historia];
}
console.log(`  ${tehtavia} tehtävää (${JSON.stringify(lajeja)}), jaettuja voittoja ${jaetut}, rajattuja ${rajattuja}, pienennettyjä lappuja ${pienennetty}, pitkiä johtoviivoja ${pitkat}`);
console.log(`  Arvaamalla keskimäärin ${Math.round(arvaus.reduce((a, b) => a + b) / arvaus.length)} p; yli 420 p ${((yli420 / n) * 100).toFixed(1)} %, yli 520 p ${((yli520 / n) * 100).toFixed(2)} %`);

console.log("3. Virheellinen aineisto hylätään");
for (const [nimi, fn] of [["rikki", () => S.lueHavainnot("<rikki/>", 0)], ["tyhjä", () => S.muodosta([], "2026-12-14", "aamu")]] as const) {
  let heitti = false;
  try { fn(); } catch { heitti = true; }
  vaadi(heitti, `${nimi} aineisto hyväksyttiin`);
}
vaadi(Object.keys(asemat).length >= 190, "asemaluettelo vajaa");
console.log(virheet ? `\n${virheet} virhettä` : "\nOK");
process.exit(virheet ? 1 : 0);
