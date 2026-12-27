// Vanhojen näkymien tarkistus (Heikki 27.12.2026, verify-skill). Vanhaa tulosnäkymää ja vanhoja ristiinnostoja ei käytetä
// uusissa näkymissä: visan tulos on visa3/Tulos, pelin tulos PeliTulos ja visan ehdotukset PaaSuositus ja JaettuLohko.
// SALLITUT = näkymät, jotka käyttivät vanhaa osaa 27.12.2026. Luetteloa ei kasvateta. Kun näkymä on uudistettu, sen rivi poistetaan:
// skripti huomauttaa rivistä, jota mikään ei enää käytä.
// Käyttö (apps/tietoniekka-kansiosta): node scripts/vanhat-nakymat-tarkistus.cjs
const { readdirSync, readFileSync } = require("node:fs");
const { join, relative } = require("node:path");

const JUURI = join(__dirname, "..");
const PELI = "app/(tn20)/peli/page.tsx";
const GAME = "app/(tn20)/peli/GameClient.tsx";
/** nimi, tunnistus, tiedosto jossa osa on määritelty, sallitut käyttäjät */
const VANHAT = [
  { nimi: "TulosNakyma12", malli: /\bTulosNakyma12\b/, oma: "components/tn20/tulos/TulosNakyma12.tsx", sallitut: [GAME], tilalle: "visa3/Tulos" },
  { nimi: "TulosNakyma", malli: /<TulosNakyma\b|import TulosNakyma\b/, oma: "components/tn20/tulos/TulosNakyma.tsx", sallitut: [GAME], tilalle: "visa3/Tulos tai PeliTulos" },
  { nimi: "MuutSuositukset", malli: /\bMuutSuositukset\b/, oma: "components/tn20/suositukset/Suositukset.tsx", sallitut: ["components/tn20/tulos/TulosNakyma12.tsx"], tilalle: "visa3/JaettuLohko" },
  { nimi: "haeRistiinnostot", malli: /\bhaeRistiinnostot\b/, oma: "lib/related.ts", sallitut: [PELI], tilalle: "suositusmoottori (lib/suositukset)" },
  { nimi: "haeVisassaMukana", malli: /\bhaeVisassaMukana\b/, oma: null, sallitut: [PELI], tilalle: "suositusmoottori (lib/suositukset)" },
  { nimi: "tn-seo-related", malli: /\btn-seo-related\b/, oma: null, sallitut: [PELI, "app/(tn20)/aikamatka/[vuosi]/page.tsx"], tilalle: "visa3/JaettuLohko" },
];

const tiedostot = (k) => readdirSync(k, { withFileTypes: true }).flatMap((t) => (t.isDirectory() ? tiedostot(join(k, t.name)) : /\.tsx?$/.test(t.name) ? [join(k, t.name)] : []));
const viat = [];
const kaytetyt = new Set();
for (const t of ["app", "components", "lib"].flatMap((k) => tiedostot(join(JUURI, k)))) {
  const nimi = relative(JUURI, t);
  /* Kommentit pois: historia saa mainita vanhan osan. */
  const koodi = readFileSync(t, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  for (const v of VANHAT) {
    if (nimi === v.oma || !v.malli.test(koodi)) continue;
    if (v.sallitut.includes(nimi)) kaytetyt.add(`${v.nimi} ${nimi}`);
    else viat.push(`${nimi}: vanha osa ${v.nimi}. Käytä: ${v.tilalle}.`);
  }
}
const vanhentuneet = VANHAT.flatMap((v) => v.sallitut.map((s) => `${v.nimi} ${s}`)).filter((r) => !kaytetyt.has(r));

for (const r of vanhentuneet) console.log(`HUOM: sallittu rivi on vanhentunut, poista se: ${r}`);
console.log(viat.length ? viat.join("\n") : `Vanhat näkymät kunnossa: ${kaytetyt.size} vanhaa käyttöpaikkaa jäljellä, ei uusia.`);
process.exit(viat.length ? 1 : 0);
