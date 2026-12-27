// Jaon tarkistus (Heikki 27.12.2026, verify-skill). Tulosnäkymän ainoa jakokomponentti on JakoIkkuna ("Jaa visa", "Jaa peli").
// Hylkää, jos
//   1. vanha jakolaatikko (Jakoalue suoraan tai PeliTuloksen jako-propsina) on muualla kuin siirtymättömissä peleissä
//   2. näkymä tekee oman jaon (WhatsApp-linkki, navigator.share, useJako) ohi jaetun komponentin
//   3. siirtymättömien listalla on tiedosto, joka on jo siirtynyt: poista se listalta
// SIIRTYMATTOMAT lyhenee, kun pelejä siirretään. Uusia rivejä ei lisätä.
// Käyttö (apps/tietoniekka-kansiosta): node scripts/jako-tarkistus.cjs
const { readdirSync, readFileSync } = require("node:fs");
const { join, relative } = require("node:path");

const JUURI = join(__dirname, "..");
const SIIRTYMATTOMAT = {
  "app/(tn20)/peli/GameClient.tsx": "Megavisat, Aikamatka, kuvavisat ja viikkovisa",
  "app/(tn20)/peli/tupla-tai-kuitti/[teema]/TuplaClient.tsx": "Tupla tai kuitti",
  "components/tn20/kaksitotta/KaksiTottaClient.tsx": "Kaksi totta, yksi tarua",
  "components/tn20/kumpi/KumpiKierros.tsx": "Kumpi?",
  "components/tn20/jarjesta/RiviJatko.tsx": "Järjestä",
  "components/tn20/vihjepeli/VihjepeliClient.tsx": "Mikä maa? Euroviisut",
  "components/tn20/vaalipiiriketju/VpkClient.tsx": "Vaalipiiriketju",
  "components/tn20/henkilohaaste/HenkiloHaaste.tsx": "Henkilöhaaste",
  "components/tn20/tulos/TulosNakyma.tsx": "kuvavisojen, viikkovisan ja henkilöhaasteen tulosnäkymä",
  "components/tn20/aanivisa/AanivisaClient.tsx": "Äänivisat",
};
/** Jaetut osat: jakokomponentit, PeliTuloksen valinnainen vanha jako ja jakolinkin tunnistus. */
const JAETUT = new Set(["components/tn20/jako/JakoIkkuna.tsx", "components/tn20/jako/Jakoalue.tsx", "components/tn20/pelikehys/PeliTulos.tsx", "lib/seuranta.ts"]);

const tiedostot = (k) => readdirSync(k, { withFileTypes: true }).flatMap((t) => (t.isDirectory() ? tiedostot(join(k, t.name)) : /\.tsx?$/.test(t.name) ? [join(k, t.name)] : []));
const viat = [];
const vanhat = new Set();
for (const t of ["app", "components", "lib"].flatMap((k) => tiedostot(join(JUURI, k)))) {
  const nimi = relative(JUURI, t);
  if (JAETUT.has(nimi)) continue;
  const koodi = readFileSync(t, "utf8");
  const peliTulos = [...koodi.matchAll(/<PeliTulos\b/g)].some((m) => /^\s*jako=\{/m.test(koodi.slice(m.index, koodi.indexOf("\n          />", m.index) + 1 || undefined)));
  const syy = /<Jakoalue\b/.test(koodi) || peliTulos ? "vanha jakolaatikko (Jakoalue)" : /wa\.me|api\.whatsapp|navigator\.share\b|\buseJako\(/.test(koodi) ? "oma jako" : null;
  if (!syy) continue;
  vanhat.add(nimi);
  if (!SIIRTYMATTOMAT[nimi]) viat.push(`${nimi}: ${syy}. Käytä JakoIkkunaa (tulos/JaaVisa.tsx).`);
}
for (const nimi of Object.keys(SIIRTYMATTOMAT)) if (!vanhat.has(nimi)) viat.push(`${nimi}: ei enää vanhaa jakoa, poista listalta.`);

console.log(viat.length ? viat.join("\n") : `Jako kunnossa. Vanha jako vielä: ${[...vanhat].map((n) => SIIRTYMATTOMAT[n]).join(", ")}`);
process.exit(viat.length ? 1 : 0);
