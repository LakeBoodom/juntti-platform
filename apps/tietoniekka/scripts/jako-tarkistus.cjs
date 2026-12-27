// Jaon tarkistus (Heikki 27.12.2026, verify-skill). Tulos- ja loppunäkymien ainoa jakokomponentti on JakoIkkuna ("Jaa visa",
// "Jaa peli"), yleensä JaaPainikkeen kautta. Hylkää, jos
//   1. vanha jakolaatikko (Jakoalue, .tn-jako) palaa minnekään
//   2. näkymä tekee oman jaon (WhatsApp-, Facebook- tai X-linkki, navigator.share, useJako) ohi jaetun komponentin
//   3. JaaPainikkeelle annettava teksti kirjoitetaan näkymässä eikä tule lib/korttinimi.ts:stä
// Kaikki pelit siirtyivät 27.12.2026, joten poikkeuslistaa ei ole. Uutta listaa ei tehdä.
// Käyttö (apps/tietoniekka-kansiosta): node scripts/jako-tarkistus.cjs
const { readdirSync, readFileSync } = require("node:fs");
const { join, relative } = require("node:path");

const JUURI = join(__dirname, "..");
/** Jaetut osat: jakokomponentit ja jakolinkin tunnistus (lib/seuranta.ts lukee saapuvan kävijän lähteen). */
const JAETUT = new Set(["components/tn20/jako/JakoIkkuna.tsx", "components/tn20/jako/useJako.ts", "lib/seuranta.ts"]);
const SAANNOT = [
  [/<Jakoalue\b|jako\/Jakoalue\b|\btn-jako(?!ikkuna)\b/, "vanha jakolaatikko (Jakoalue)"],
  [/wa\.me|api\.whatsapp|whatsapp:\/\/|sharer|fb-messenger|(?:twitter|x)\.com\/(?:intent|share)|navigator\.share\b|\buseJako\(/, "oma jako"],
  [/tuloslause(?:=\{|: )`/, "oma jakoteksti (käytä lib/korttinimi.ts:n funktiota)"],
];

const tiedostot = (k) => readdirSync(k, { withFileTypes: true }).flatMap((t) => (t.isDirectory() ? tiedostot(join(k, t.name)) : /\.(tsx?|css)$/.test(t.name) ? [join(k, t.name)] : []));
const viat = [];
let painikkeita = 0;
for (const t of ["app", "components", "lib"].flatMap((k) => tiedostot(join(JUURI, k)))) {
  const nimi = relative(JUURI, t);
  if (JAETUT.has(nimi)) continue;
  /* Kommentit pois: historia saa mainita vanhan komponentin. */
  const koodi = readFileSync(t, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  if (/<(?:JaaPainike|JaaVisa|JakoIkkuna)\b/.test(koodi)) painikkeita++;
  for (const [malli, syy] of SAANNOT) if (malli.test(koodi)) viat.push(`${nimi}: ${syy}. Käytä JaaPainiketta (jako/JaaPainike.tsx).`);
}

console.log(viat.length ? viat.join("\n") : `Jako kunnossa: vain JakoIkkuna, ${painikkeita} näkymää tai komponenttia käyttää sitä.`);
process.exit(viat.length ? 1 : 0);
