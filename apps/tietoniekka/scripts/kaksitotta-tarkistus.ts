// KAKSI TOTTA, YKSI TARUA — datan ja arvonnan tarkistus (5.12.2026). Aja aina datan muutoksen jälkeen.
//   1. Rakenne: uniikit id:t, väite ≤ 95 merkkiä, tarkenne ≤ 24, taru ≠ tosi, lähde URL, taso 1–3.
//   2. Jokaisesta aiheesta saa kortin (taru + kaksi totta eri ryhmistä).
//   3. Arvonta: sama siemen → sama kierros; kymmenen eri aihetta; tarun paikka vaihtelee; kortit tasojärjestyksessä.
//      Toisiinsa liittyvät aiheet (liittyy) eivät ole samassa kierroksessa.
//   4. Kattavuus: 500 kierroksen otoksessa jokainen taru tulee käyttöön.
// Ajo (apps/tietoniekka): node scripts/run-ts.cjs scripts/kaksitotta-tarkistus.ts

import { KT_TEEMAT } from "@/lib/kaksitotta/teemat";
import { arvoKierros, KIERROS } from "@/lib/kaksitotta/arvonta";

let virheet = 0;
const virhe = (s: string) => { virheet++; console.log(`  VIRHE: ${s}`); };
const MAX = 95;

for (const t of KT_TEEMAT) {
  console.log(`\n== ${t.nimi} (${t.data.aiheet.length} aihetta) ==`);
  console.log("1. Rakenne");
  const idt = new Set<string>();
  let faktoja = 0, taruja = 0;
  for (const a of t.data.aiheet) {
    if (idt.has(a.id)) virhe(`aihe-id kahdesti: ${a.id}`);
    idt.add(a.id);
    for (const b of a.liittyy ?? []) if (!t.data.aiheet.some((x) => x.id === b)) virhe(`${a.id}: liittyy tuntemattomaan ${b}`);
    if (a.tarkenne.length > 24) virhe(`${a.id}: tarkenne ${a.tarkenne.length} merkkiä`);
    for (const f of a.faktat) {
      faktoja++;
      if (idt.has(f.id)) virhe(`fakta-id kahdesti: ${f.id}`);
      idt.add(f.id);
      if (![1, 2, 3].includes(f.taso)) virhe(`${f.id}: taso ${f.taso}`);
      if (!/^https?:\/\//.test(f.lahde)) virhe(`${f.id}: lähde puuttuu`);
      if (f.tosi.length > MAX) virhe(`${f.id}: tosi ${f.tosi.length} merkkiä`);
      if (f.taru) {
        taruja++;
        if (f.taru.length > MAX) virhe(`${f.id}: taru ${f.taru.length} merkkiä`);
        if (f.taru.trim() === f.tosi.trim()) virhe(`${f.id}: taru = tosi`);
        if (Math.abs(f.taru.length - f.tosi.length) > 25) virhe(`${f.id}: taru ja tosi eri mittaisia (${f.taru.length}/${f.tosi.length})`);
      }
    }
  }
  console.log(`   ${faktoja} faktaa, ${taruja} tarua`);

  console.log("2. Jokaisesta aiheesta kortti");
  for (const a of t.data.aiheet) {
    const yksin = arvoKierros({ aiheet: [a] }, t.slug, "testi", 1);
    if (!yksin) virhe(`${a.id}: ei korttia (tarvitaan taru ja kaksi totta eri ryhmistä)`);
  }

  console.log("3. Arvonta");
  const k1 = arvoKierros(t.data, t.slug, "abc123");
  const k2 = arvoKierros(t.data, t.slug, "abc123");
  if (!k1) { virhe("kierrosta ei saatu"); continue; }
  if (JSON.stringify(k1) !== JSON.stringify(k2)) virhe("sama siemen antoi eri kierroksen");
  if (new Set(k1.map((k) => k.aihe)).size !== KIERROS) virhe("kierroksessa sama aihe kahdesti");
  const paikat = [0, 0, 0];
  const kaytetyt = new Set<string>();
  for (let s = 0; s < 500; s++) {
    const k = arvoKierros(t.data, t.slug, `s${s}`)!;
    const tasot = k.map((x) => t.data.aiheet.find((a) => a.id === x.aihe)!.faktat.find((f) => f.id === x.faktaId)!.taso);
    if (tasot.some((v, i) => i > 0 && v < tasot[i - 1])) virhe(`siemen s${s}: kortit eivät ole tasojärjestyksessä`);
    const ids = new Set(k.map((x) => x.aihe));
    for (const a of t.data.aiheet) if (ids.has(a.id) && (a.liittyy ?? []).some((b) => ids.has(b))) virhe(`siemen s${s}: ${a.id} ja liittyvä aihe samassa kierroksessa`);
    for (const x of k) {
      paikat[x.taru]++;
      kaytetyt.add(x.faktaId);
      if (x.vaitteet.filter((v) => !v.tosi).length !== 1) virhe(`siemen s${s}: ${x.aihe} tarujen määrä ≠ 1`);
    }
  }
  console.log(`   tarun paikka A/B/C: ${paikat.join(" / ")}`);
  if (Math.min(...paikat) < Math.max(...paikat) * 0.8) virhe("tarun paikka painottuu");
  console.log("4. Kattavuus");
  const kayttamatta = t.data.aiheet.flatMap((a) => a.faktat.filter((f) => f.taru && !kaytetyt.has(f.id)).map((f) => f.id));
  if (kayttamatta.length) virhe(`tarut käyttämättä 500 kierroksessa: ${kayttamatta.join(", ")}`);
}

console.log(virheet ? `\n${virheet} virhettä` : "\nOK");
process.exit(virheet ? 1 : 0);
