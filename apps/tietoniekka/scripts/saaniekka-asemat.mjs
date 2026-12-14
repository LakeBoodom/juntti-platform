// SÄÄNIEKKA — asema-aineisto ja karttakuva CD-paketista (ajetaan kerran; uusi ajo, jos asemia lisätään käsin).
//   node scripts/saaniekka-asemat.mjs <Saaniekka-1.0-kansio>
// Tulos: lib/saaniekka/asemat.json (avaimena FMISID) ja public/20/saaniekka/kartta.svg (Natural Earth 1:10m).
// Nimilappu on kaksirivinen: paikka isona, kunta pienellä ("Saana / Kilpisjärvi"), koska pelkkä kunta ei kerro, että asema
// on tunturin laella tai ulkomerellä (Heikki 14.12.2026).
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import zlib from "node:zlib";

const paketti = process.argv[2];
const ctx = vm.createContext({});
for (const f of ["seed.js", "map.js"]) vm.runInContext(fs.readFileSync(path.join(paketti, "demo", f), "utf8"), ctx);
const seed = vm.runInContext("seed", ctx);
const kartta = vm.runInContext("map", ctx);

/** Kunnat: Ilmatieteen laitoksen asematiedot (fmi::ef::stations, location/region) 14.12.2026; Märket käsin Hammarlandiin. */
const KUNNAT = JSON.parse(fs.readFileSync("scripts/saaniekka-kunnat.json", "utf8"));
const YLEISET = new Set(["lentoasema", "lentokenttä", "kirkonkylä", "kyläkeskus", "Länsisatama", "rautatieasema"]);
const KASIN = {
  "Helsinki-Vantaa lentoasema": ["Vantaa", "lentoasema"],
  "Enontekiö Kilpisjärvi Saana": ["Saana", "Kilpisjärvi"],
  "Enontekiö Kilpisjärvi kyläkeskus": ["Kilpisjärvi", "kyläkeskus"],
  "Inari Saariselkä Kaunispää": ["Kaunispää", "Saariselkä"],
  "Inari Saariselkä matkailukeskus": ["Saariselkä", "Inari"],
  "Inari Angeli Lintupuoliselkä": ["Angeli", "Inari"],
  "Inari Raja-Jooseppi Kontiojärvi": ["Raja-Jooseppi", "Inari"],
  "Utsjoki Kevo Kevojärvi": ["Kevojärvi", "Utsjoki"],
  "Helsinki Vuosaari Käärmeniementie": ["Vuosaari", "Helsinki"],
  "Hämeenlinna Lammi Pappila": ["Lammi", "Hämeenlinna"],
  "Savonlinna Punkaharju Laukansaari": ["Punkaharju", "Savonlinna"],
  "Kankaanpää Niinisalo lentokenttä": ["Niinisalo", "Kankaanpää"],
  "Salo Kiikala lentokenttä": ["Kiikala", "Salo"],
  "Kemi I majakka": ["Kemin majakka", "Kemi"],
  "Kokkola-Pietarsaari lentoasema": ["Kruunupyy", "lentoasema"],
  "Tampere-Pirkkala lentoasema": ["Pirkkala", "lentoasema"],
};
function lappu(nimi) {
  if (KASIN[nimi]) return KASIN[nimi];
  const [kunta, ...loput] = nimi.split(" ");
  const osa = loput.join(" ");
  if (YLEISET.has(osa)) return [kunta, osa];
  return [osa.replace(/ satama$/, ""), kunta];
}

const avain = (t) => t.trim().split(/\s+/).map(Number).join(" ");
const paikat = new Map(Object.entries(seed).map(([k, v]) => [avain(k), v]));
const out = {};
for (const f of fs.readdirSync(path.join(paketti, "tests/data"))) {
  const xml = zlib.gunzipSync(fs.readFileSync(path.join(paketti, "tests/data", f))).toString();
  for (const m of xml.matchAll(/gml:id="point-(\d+)"[\s\S]*?<gml:pos>([^<]+)</g)) {
    const s = paikat.get(avain(m[2]));
    if (!s) continue;
    const [n, t] = lappu(s[0]);
    out[m[1]] = { nimi: s[0], n, t, x: s[1], y: s[2], k: KUNNAT[m[1]] };
  }
}
const rivit = Object.entries(out).sort((a, b) => a[1].nimi.localeCompare(b[1].nimi, "fi"));
fs.writeFileSync("lib/saaniekka/asemat.json", `{\n${rivit.map(([id, a]) => `${JSON.stringify(id)}: ${JSON.stringify(a)}`).join(",\n")}\n}\n`);

const [maat, suomi, jarvet] = kartta;
fs.writeFileSync("public/20/saaniekka/kartta.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-165 -25 710 630" width="1420" height="1260"><path fill="#ece6d9" stroke="#d6cdb9" stroke-width=".7" d="${maat}"/><path fill="#fbf8f1" stroke="#9c937f" stroke-width="1" d="${suomi}"/><path fill="#d6e4e8" d="${jarvet}"/></svg>\n`);
console.log(rivit.length, "asemaa; pisimmät:", rivit.map(([, a]) => a.n).sort((a, b) => b.length - a.length).slice(0, 12).join(", "));
