// Kokoelmabannerin kierto (Heikki 1.1.2027): mitkä kokoelmat hubeissa näkyvät ja ovatko ajankohtaiset oikeissa ikkunoissa. Ei kantahakuja.
// Ajo: node scripts/run-ts.cjs scripts/kokoelmabanneri-kierto.ts [alkupäivä] [päiviä] [hubi=kärjen kokoelma …]
import type { PerheAvain } from "../lib/peliperheet";
import { HUBIEN_KOKOELMAT, onAjankohtainen, paivanKokoelmat } from "../lib/promo/kokoelmabannerit";

const [alku = "2027-01-02", maara = "7", ...karjet] = process.argv.slice(2).filter((x) => !x.endsWith(".ts"));
const hubit = Object.keys(HUBIEN_KOKOELMAT) as PerheAvain[];
const ohita = Object.fromEntries(karjet.map((k) => k.split("=")));
const lisaa = (iso: string, n: number) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
const paiva = (iso: string) => hubit.map((h) => paivanKokoelmat(h, iso, { ohita: ohita[h] })[0]);

console.log(["päivä", ...hubit].join(" | "));
for (let i = 0; i < Number(maara); i++) { const iso = lisaa(alku, i); console.log([iso, ...paiva(iso)].join(" | ")); }

/* Ohjeen tarkistuspäivät: ajankohtaiset kokoelmat, ja näkyykö niitä hubeissa kahden päivän aikana. */
const AJANKOHTAISET = ["vaalit", "euroviisut", "juhlat"];
const ODOTUS: Record<string, string[]> = {
  "2027-01-02": ["juhlat"], "2027-02-10": ["euroviisut", "juhlat"], "2027-02-20": ["vaalit", "euroviisut"], "2027-04-15": ["vaalit"],
  "2027-04-30": ["juhlat"], "2027-05-10": ["euroviisut"], "2027-07-01": [],
};
let virheita = 0;
for (const [iso, odotus] of Object.entries(ODOTUS)) {
  const auki = AJANKOHTAISET.filter((s) => onAjankohtainen(s, iso));
  const nakyy = paiva(iso).filter((s) => AJANKOHTAISET.includes(s));
  const ok = auki.join() === odotus.join() && nakyy.every((s) => auki.includes(s));
  if (!ok) virheita++;
  console.log(`${ok ? "ok" : "VIRHE"} ${iso}: auki ${auki.join(", ") || "-"}; hubeissa ${paiva(iso).join(", ")}`);
}
const ikkunat = AJANKOHTAISET.map((s) => { const r: string[] = []; for (let i = 0; i < 365; i++) { const a = lisaa("2027-01-01", i), on = onAjankohtainen(s, a); if (on !== (i > 0 && onAjankohtainen(s, lisaa(a, -1)))) r.push(`${on ? "" : "–"}${on ? a : lisaa(a, -1)}`); } return `${s}: ${r.join(" ")}`; });
console.log(ikkunat.join("\n"));
/* Vuosi: sama kokoelma kahdessa hubissa samana päivänä ja sama kokoelma kahtena päivänä peräkkäin samassa hubissa. */
let samana = 0, perakkain = 0;
for (let i = 0; i < 365; i++) {
  const p = paiva(lisaa("2027-01-01", i)), e = paiva(lisaa("2027-01-01", i - 1)), tavalliset = p.filter((s) => !AJANKOHTAISET.includes(s));
  if (new Set(tavalliset).size < tavalliset.length) samana++;
  perakkain += p.filter((s, n) => s === e[n]).length;
}
console.log(`Vuonna 2027 sama tavallinen kokoelma kahdessa hubissa ${samana} päivänä, sama kokoelma kahtena päivänä peräkkäin ${perakkain} kertaa.`);
process.exit(virheita ? 1 : 0);
