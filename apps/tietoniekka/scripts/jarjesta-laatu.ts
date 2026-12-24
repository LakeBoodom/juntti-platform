// JÄRJESTÄ — pakkojen laatuportti (Heikki 24.12.2026). Jokaisesta julkaistusta pakasta:
//   - pooli kannasta (sama haePool kuin pelissä) ja sata arvottua kierrosta sekä kolmekymmentä päivän riviä: täysi määrä kortteja,
//     ei tasapelejä, järjestys pakan suunnan mukainen
//   - ei samaa nimeä kahdesti, nimi mahtuu korttiin (pisin sana ja koko pituus), vuosipakan vastaus ei näy nimessä
//   - yksikkö taipuu ("1 mitali"), koukun kohteet ovat poolissa eri arvoilla ja vaihtoehdot aakkosjärjestyksessä.
// Ajo (apps/tietoniekka): NEXT_PUBLIC_SUPABASE_URL=… NEXT_PUBLIC_SUPABASE_ANON_KEY=… node scripts/run-ts.cjs scripts/jarjesta-laatu.ts [slugin alku …]
// Poistumiskoodi 1, jos jokin tarkistus kaatuu.

import { JULKAISTUT, oikeaJarjestys, type Pakka } from "@/lib/jarjesta/pakat";
import { arvoPaivanRivi, poimi, type Ehdokas } from "@/lib/jarjesta/arvonta";
import { haePool } from "@/lib/jarjesta/pooli";
import { pisinTavu, tavuta } from "@/lib/jarjesta/rivi";
import { RIVIN_PITUUS, siemen } from "@/lib/jarjesta/siemen";

const KIERROKSIA = 100;
const PAIVIA = 30;
/** Pisin rivitettävä sana kortissa @320 (Vaalit: "Kristillis-demokraatit" tavutettuna) ja nimen enimmäispituus. */
const MAX_SANA = 18;
const MAX_NIMI = 72;

function tarkista(p: Pakka, pool: Ehdokas[]): string[] {
  const v: string[] = [];
  const rng = siemen(`laatu:${p.slug}`);
  const kierros = (k: Ehdokas[], pituus: number, mika: string) => {
    if (k.length < pituus) v.push(`${mika}: ${k.length}/${pituus} korttia`);
    if (new Set(k.map((x) => x.value)).size !== k.length) v.push(`${mika}: tasapeli`);
    const oikein = oikeaJarjestys(k, p.direction).map((x) => x.value);
    if (oikein.some((x, i) => i > 0 && (p.direction === "asc" ? x < oikein[i - 1] : x > oikein[i - 1]))) v.push(`${mika}: väärä suunta`);
  };
  for (let i = 0; i < KIERROKSIA; i++) kierros(poimi(p, pool, p.vali, rng), p.pick, "kierros");
  for (let i = 0; i < PAIVIA; i++) {
    const paiva = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
    kierros(arvoPaivanRivi(p, pool, p.slug, paiva), RIVIN_PITUUS, "päivän rivi");
  }
  const nimet = new Set<string>();
  for (const k of pool) {
    if (nimet.has(k.name)) v.push(`nimi kahdesti: ${k.name}`);
    nimet.add(k.name);
    if (pisinTavu(tavuta(k.name)) > MAX_SANA) v.push(`nimen sana liian pitkä: ${k.name}`);
    if (k.name.length > MAX_NIMI) v.push(`nimi liian pitkä (${k.name.length}): ${k.name}`);
    if (/^\d{4}$/.test(k.valueLabel) && k.name.includes(k.valueLabel)) v.push(`vuosi nimessä: ${k.name}`);
    if (p.yksikkoYksi && k.valueLabel === `1 ${p.yksikko}`) v.push(`yksikkö ei taivu: ${k.valueLabel} (${k.name})`);
  }
  const koukunParit = p.koukku?.vaihtoehdot;
  if (koukunParit) {
    const [a, b] = koukunParit.map((n) => pool.find((k) => k.name === n));
    if (!a || !b) v.push(`koukun kohde ei ole poolissa: ${koukunParit.join(" / ")}`);
    else if (a.value === b.value) v.push("koukku on tasapeli");
    if (koukunParit[0].localeCompare(koukunParit[1], "fi") > 0) v.push("koukun vaihtoehdot eivät ole aakkosjärjestyksessä");
  }
  return [...new Set(v)];
}

async function main() {
  const alut = process.argv.slice(3);
  const pakat = JULKAISTUT.filter((p) => !alut.length || alut.some((a) => p.slug.startsWith(a)));
  const tulokset = await Promise.all(pakat.map(async (p) => ({ p, pool: await haePool(p) })));
  let kaatui = 0;
  for (const { p, pool } of tulokset) {
    const virheet = tarkista(p, pool);
    if (virheet.length) kaatui++;
    const arvoja = new Set(pool.map((k) => k.value)).size;
    const esim = oikeaJarjestys(pool, p.direction).slice(0, 2).map((k) => `${k.name} (${k.valueLabel})`).join(", ");
    console.log(`${virheet.length ? "VIRHE" : "ok   "} ${p.slug.padEnd(30)} pooli ${String(pool.length).padStart(3)}  eri arvoja ${String(arvoja).padStart(3)}  kortteja ${p.pick}  ${esim}`);
    for (const x of virheet) console.log(`      ${x}`);
  }
  console.log(`\n${pakat.length} pakkaa, virheellisiä ${kaatui}`);
  process.exit(kaatui ? 1 : 0);
}

main();
