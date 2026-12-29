// Vanhojen näkymien tarkistus (Heikki 27.12.2026, verify-skill). Vanhaa tulosnäkymää ja vanhoja ristiinnostoja ei käytetä
// uusissa näkymissä: visan tulos on visa3/Tulos, pelin tulos PeliTulos ja visan ehdotukset PaaSuositus ja JaettuLohko.
// Pysyvästi sallittu vain lasten visoissa (Heikki 27.12.2026): lasten visat pitävät oman näkymänsä (LastenPeli, myös sen vanhempi
// versio), eikä mikään muu näkymä saa ottaa sitä käyttöön.
// `sallitut` = näkymät, jotka käyttivät vanhaa osaa 27.12.2026 ja odottavat uudistusta. Luetteloa ei kasvateta. Kun näkymä on
// uudistettu, sen rivi poistetaan: skripti huomauttaa rivistä, jota mikään ei enää käytä.
// Käyttö (apps/tietoniekka-kansiosta): node scripts/vanhat-nakymat-tarkistus.cjs
const { readdirSync, readFileSync } = require("node:fs");
const { join, relative } = require("node:path");

const JUURI = join(__dirname, "..");
const GAME = "app/(tn20)/peli/GameClient.tsx";
/** Mitä sallittu rivi odottaa (tulostetaan, jotta väliaikainen poikkeus ei unohdu). */
const ODOTTAA = { [GAME]: "kuvavisat ja viikkovisa, erä 5", "app/(tn20)/aikamatka/[vuosi]/page.tsx": "Aikamatkan vuosisivut, erä 6" };
/** nimi, tunnistus, tiedosto jossa osa on määritelty, sallitut käyttäjät */
const VANHAT = [
  { nimi: "TulosNakyma12", malli: /\bTulosNakyma12\b/, oma: "components/tn20/tulos/TulosNakyma12.tsx", sallitut: [], tilalle: "visa3/Tulos" },
  { nimi: "TulosNakyma", malli: /<TulosNakyma\b|import TulosNakyma\b/, oma: "components/tn20/tulos/TulosNakyma.tsx", sallitut: [GAME], tilalle: "visa3/Tulos tai PeliTulos" },
  { nimi: "MuutSuositukset", malli: /\bMuutSuositukset\b/, oma: "components/tn20/suositukset/Suositukset.tsx", sallitut: [], tilalle: "visa3/JaettuLohko" },
  { nimi: "haeRistiinnostot", malli: /\bhaeRistiinnostot\b/, oma: "lib/related.ts", sallitut: [], tilalle: "suositusmoottori (lib/suositukset)" },
  { nimi: "haeVisassaMukana", malli: /\bhaeVisassaMukana\b/, oma: null, sallitut: [], tilalle: "suositusmoottori (lib/suositukset)" },
  { nimi: "tn-seo-related", malli: /\btn-seo-related\b/, oma: null, sallitut: ["app/(tn20)/aikamatka/[vuosi]/page.tsx"], tilalle: "visa3/JaettuLohko" },
];
/** Lasten visojen näkymä: kansio itse ja reitti, joka avaa sen target_agen mukaan. Pysyvä. */
const LASTEN = { malli: /\bLastenPeli\b|\blapset\/LisaaVisoja\b/, kansio: "app/(tn20)/peli/lapset/", reitti: "app/(tn20)/peli/page.tsx" };

const tiedostot = (k) => readdirSync(k, { withFileTypes: true }).flatMap((t) => (t.isDirectory() ? tiedostot(join(k, t.name)) : /\.tsx?$/.test(t.name) ? [join(k, t.name)] : []));
const viat = [];
const kaytetyt = new Set();
for (const t of ["app", "components", "lib"].flatMap((k) => tiedostot(join(JUURI, k)))) {
  const nimi = relative(JUURI, t);
  /* Kommentit pois: historia saa mainita vanhan osan. */
  const koodi = readFileSync(t, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  if (LASTEN.malli.test(koodi) && !nimi.startsWith(LASTEN.kansio) && nimi !== LASTEN.reitti) viat.push(`${nimi}: lasten visojen näkymä on sallittu vain lasten visoissa.`);
  for (const v of VANHAT) {
    if (nimi === v.oma || !v.malli.test(koodi)) continue;
    if (v.sallitut.includes(nimi)) kaytetyt.add(`${v.nimi} ${nimi}`);
    else viat.push(`${nimi}: vanha osa ${v.nimi}. Käytä: ${v.tilalle}.`);
  }
}
const vanhentuneet = VANHAT.flatMap((v) => v.sallitut.map((s) => `${v.nimi} ${s}`)).filter((r) => !kaytetyt.has(r));

for (const r of vanhentuneet) console.log(`HUOM: sallittu rivi on vanhentunut, poista se: ${r}`);
for (const r of kaytetyt) console.log(`Väliaikainen: ${r} (${ODOTTAA[r.slice(r.indexOf(" ") + 1)]})`);
console.log(viat.length ? viat.join("\n") : `Vanhat näkymät kunnossa: ${kaytetyt.size} väliaikaista käyttöpaikkaa jäljellä, ei uusia. Lasten näkymä vain lasten visoissa.`);
process.exit(viat.length ? 1 : 0);
