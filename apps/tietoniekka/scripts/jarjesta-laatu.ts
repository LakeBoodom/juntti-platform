// JÄRJESTÄ — pakkojen laatuportti (Heikki 24. ja 31.12.2026). Jokaisesta julkaistusta pakasta ja henkilöpakasta:
//   - kohteet kannasta (samat kuin pelissä) ja sata arvottua riviä sekä kolmekymmentä päivän riviä: täysi rivi, ei samoja arvoja,
//     henkilöpakoissa vähintään viisi vuotta peräkkäisten korttien välissä
//   - ei samaa nimeä ja tarkennetta kahdesti, nimi mahtuu korttiin, vuosi ei näy nimessä
//   - koukun kohteet ovat pakassa eri arvoilla ja vaihtoehdot aakkosjärjestyksessä.
// Ajo (apps/tietoniekka): NEXT_PUBLIC_SUPABASE_URL=… NEXT_PUBLIC_SUPABASE_ANON_KEY=… node scripts/run-ts.cjs scripts/jarjesta-laatu.ts [slugin alku …]
// Poistumiskoodi 1, jos jokin tarkistus kaatuu.
import type { RiviKohde } from "@/lib/alypelit/tyypit";
import { IKA_PAKAT } from "@/lib/jarjesta/hub";
import { JULKAISTUT } from "@/lib/jarjesta/pakat";
import { paivanSiemen, pakanKohteet, riviKohteista } from "@/lib/jarjesta/rivit";

const RIVIN_PITUUS = 6;
const RIVEJA = 100;
const PAIVIA = 30;
const IKAERO = 5;
const MAX_NIMI = 72;

type Pakka = { slug: string; ika: boolean; koukku?: [string, string] };
const PAKAT: Pakka[] = [
  ...JULKAISTUT.map((p) => ({ slug: p.slug, ika: false, koukku: p.koukku?.vaihtoehdot as [string, string] | undefined })),
  ...IKA_PAKAT.map((p) => ({ slug: p.slug, ika: true, koukku: p.koukku?.vaihtoehdot as [string, string] | undefined })),
];

function tarkista(p: Pakka, kohteet: RiviKohde[]): string[] {
  const v = new Set<string>();
  const rivi = (k: RiviKohde[], mika: string) => {
    if (k.length !== RIVIN_PITUUS) v.add(`${mika}: ${k.length}/${RIVIN_PITUUS} korttia`);
    const arvot = k.map((x) => x.arvo).sort((a, b) => a - b);
    if (new Set(arvot).size !== arvot.length) v.add(`${mika}: sama arvo kahdesti`);
    if (p.ika && arvot.some((x, i) => i > 0 && x - arvot[i - 1] < IKAERO)) v.add(`${mika}: ikäero alle ${IKAERO} vuotta`);
  };
  for (let i = 0; i < RIVEJA; i++) rivi(riviKohteista(p.slug, kohteet, `laatu:${i}`), "rivi");
  for (let i = 0; i < PAIVIA; i++) rivi(riviKohteista(p.slug, kohteet, paivanSiemen(p.slug, new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10))), "päivän rivi");
  const nimet = new Set<string>();
  for (const k of kohteet) {
    const nimi = [k.nimi, k.tarkenne].filter(Boolean).join(": ");
    if (nimet.has(nimi) && !p.ika) v.add(`nimi kahdesti: ${nimi}`);
    nimet.add(nimi);
    if (k.nimi.length > MAX_NIMI) v.add(`nimi liian pitkä (${k.nimi.length}): ${k.nimi}`);
    if (/^\d{4}$/.test(k.teksti) && k.nimi.includes(k.teksti)) v.add(`vuosi nimessä: ${k.nimi}`);
  }
  if (p.koukku) {
    const [a, b] = p.koukku.map((n) => kohteet.find((k) => k.nimi === n || n.startsWith(`${k.nimi}: `)));
    if (!a || !b) v.add(`koukun kohde ei ole pakassa: ${p.koukku.join(" / ")}`);
    else if (a.arvo === b.arvo) v.add("koukku on tasapeli");
    if (p.koukku[0].localeCompare(p.koukku[1], "fi") > 0) v.add("koukun vaihtoehdot eivät ole aakkosjärjestyksessä");
  }
  return [...v];
}

async function main() {
  const alut = process.argv.slice(3);
  const pakat = PAKAT.filter((p) => !alut.length || alut.some((a) => p.slug.startsWith(a)));
  let kaatui = 0;
  for (const p of pakat) {
    const kohteet = await pakanKohteet(p.slug);
    const virheet = tarkista(p, kohteet);
    if (virheet.length) kaatui++;
    console.log(`${virheet.length ? "VIRHE" : "ok   "} ${p.slug.padEnd(32)} kohteita ${String(kohteet.length).padStart(3)}  eri arvoja ${String(new Set(kohteet.map((k) => k.arvo)).size).padStart(3)}`);
    for (const x of virheet) console.log(`      ${x}`);
  }
  console.log(`\n${pakat.length} pakkaa, virheellisiä ${kaatui}`);
  process.exit(kaatui ? 1 : 0);
}
main();
