// Älypelit 1.0 — Löydä yhteys -ruudukoiden tarkistin ja raportti (18.12.2026):
//   node scripts/run-ts.cjs scripts/alypelit-yhteys.ts
// Kaatuu (exit 1), jos: ruudukko ei ole 3 × 4; kohde toistuu ruudukossa; kohde on yli MAX_KOVA merkkiä; id:t eivät ole
// juoksevia; ryhmän nimi tai ryhmän sisältö toistuu toisessa ruudukossa; kuva-avain on tuntematon; musiikkiruudukolta
// puuttuu lähde; maakuntaryhmän kunta ei kuulu kyseiseen maakuntaan (lib/kuntaliitos/kunnat.json) tai jokin muu
// saman ruudukon kunta kuuluu siihen; maanosaryhmän maa ei ole siinä maanosassa (lib/rajanaapurit/maat.json).
// Varoittaa: kohde yli MAX_PEHMEA merkkiä (tavutetaan 3 sarakkeen ruudukossa), sama kohde useassa ruudukossa,
// kaksi ryhmää eri ruudukoissa jakaa 2+ kohdetta, alle 30 ruudukkoa.
import kunnatJson from "../lib/kuntaliitos/kunnat.json";
import maatJson from "../lib/rajanaapurit/maat.json";
import { YHTEYDET } from "../lib/alypelit/sisalto/yhteys";

const MAX_PEHMEA = 22;
const MAX_KOVA = 26;
const KUVAT = new Set(["rock", "band", "stage", "cd", "animal", "world", "isles", "peaks", "euro", "nostalgia", "kaupunki", "urheilu"]);
const LAJIT = new Set(["musiikki", "paikat", "ihmiset", "luonto", "elaimet", "muu"]);
const MIN_ELAIMET = 6; // Luonto-kokoelman pilotti

const kunnanMaakunta = new Map<string, string>((kunnatJson as { kunnat: { n: string; m: string }[] }).kunnat.map((k) => [k.n, k.m]));
const maakunnat = new Set(kunnanMaakunta.values());
const maanMaanosa = new Map<string, string>((maatJson as { alueet: { n: string; m: string }[] }).alueet.map((a) => [a.n, a.m]));
const maanosat = new Set(maanMaanosa.values());
/** Pääkaupunki → maa (vain tämän tiedoston pääkaupunkiryhmille). */
const PAAKAUPUNKI: Record<string, string> = {
  Lissabon: "Portugali", Dublin: "Irlanti", Wien: "Itävalta", Praha: "Tšekki", Tokio: "Japani", Bangkok: "Thaimaa",
  Hanoi: "Vietnam", Soul: "Etelä-Korea", Nairobi: "Kenia", Kairo: "Egypti", Dakar: "Senegal", "Addis Abeba": "Etiopia",
};
const PAAKAUPUNKIRYHMA: Record<string, string> = { "Euroopan pääkaupungit": "Eurooppa", "Aasian pääkaupungit": "Aasia", "Afrikan pääkaupungit": "Afrikka" };
/** Kaksiosaiset maat, joita ei hyväksytä maanosaryhmiin. Japani on saarivaltio eikä ole maat.json-aineistossa. */
const MANNERRAJA = new Set(["Turkki", "Venäjä", "Egypti", "Kazakstan", "Georgia", "Azerbaidžan", "Panama", "Indonesia"]);
const MANNERRAJA_SALLITTU_PAAKAUPUNKI = new Set(["Kairo"]); // Kairo on Afrikan puolella

const virheet: string[] = [];
const varoitukset: string[] = [];
const virhe = (s: string) => virheet.push(s);
const varoitus = (s: string) => varoitukset.push(s);
const norm = (s: string) => s.toLocaleLowerCase("fi").replace(/[’']/g, "'").trim();

const ryhmanimet = new Map<string, string>();
const ryhmasisallot = new Map<string, string>();
const kohteenRuudukot = new Map<string, string[]>();
const kaikkiRyhmat: { id: string; nimi: string; kohteet: string[] }[] = [];

YHTEYDET.forEach((r, i) => {
  const id = r.id;
  if (id !== `y-${String(i + 1).padStart(3, "0")}`) virhe(`${id}: id ei ole juokseva (odotettiin y-${String(i + 1).padStart(3, "0")})`);
  for (const k of ["aihe", "kysymys", "ohje", "lahde"] as const) if (!r[k]?.trim()) virhe(`${id}: ${k} puuttuu`);
  if (r.kuva !== null && !KUVAT.has(r.kuva)) virhe(`${id}: tuntematon kuva-avain ${r.kuva}`);
  if (!r.laji || !LAJIT.has(r.laji as string)) virhe(`${id}: laji puuttuu tai tuntematon (${r.laji})`);
  if (r.laji === "musiikki" && !/wikipedia|discogs|diskografia|discography/i.test(r.lahde)) virhe(`${id}: musiikkiruudukon lähteestä puuttuu tarkistuslähde`);
  if (!/[?]["”]?$/.test(r.kysymys.trim()) && !/\?\s/.test(r.kysymys)) varoitus(`${id}: kysymys ei pääty kysymysmerkkiin`);
  if (!/[.]$/.test(r.ohje.trim())) varoitus(`${id}: ohje ei pääty pisteeseen`);
  if (r.ryhmat.length !== 3) virhe(`${id}: ${r.ryhmat.length} ryhmää (pitää olla 3)`);
  const kohteet = r.ryhmat.flatMap((g) => g.kohteet);
  if (kohteet.length !== 12) virhe(`${id}: ${kohteet.length} kohdetta (pitää olla 12)`);
  if (new Set(kohteet.map(norm)).size !== kohteet.length) virhe(`${id}: sama kohde kahdesti ruudukossa`);
  if (new Set(r.ryhmat.map((g) => norm(g.nimi))).size !== r.ryhmat.length) virhe(`${id}: sama ryhmän nimi kahdesti`);
  for (const g of r.ryhmat) {
    if (g.kohteet.length !== 4) virhe(`${id}/${g.nimi}: ${g.kohteet.length} kohdetta (pitää olla 4)`);
    // Kohde ei saa toistaa ryhmän nimeä (paljastaisi ryhmän).
    for (const k of g.kohteet) if (norm(k) === norm(g.nimi)) virhe(`${id}/${g.nimi}: kohde on sama kuin ryhmän nimi`);
    for (const k of g.kohteet) {
      if (k.length > MAX_KOVA) virhe(`${id}: "${k}" ${k.length} merkkiä (> ${MAX_KOVA})`);
      else if (k.length > MAX_PEHMEA) varoitus(`${id}: "${k}" ${k.length} merkkiä, tavutetaan (> ${MAX_PEHMEA})`);
      if (k !== k.trim() || /\s{2}/.test(k)) virhe(`${id}: "${k}" ylimääräisiä välilyöntejä`);
      kohteenRuudukot.set(norm(k), [...(kohteenRuudukot.get(norm(k)) ?? []), id]);
    }
    const nimi = norm(g.nimi);
    if (ryhmanimet.has(nimi)) virhe(`${id}: ryhmän nimi "${g.nimi}" on jo ruudukossa ${ryhmanimet.get(nimi)}`);
    ryhmanimet.set(nimi, id);
    const sisalto = g.kohteet.map(norm).sort().join("|");
    if (ryhmasisallot.has(sisalto)) virhe(`${id}: ryhmän "${g.nimi}" sisältö on jo ruudukossa ${ryhmasisallot.get(sisalto)}`);
    ryhmasisallot.set(sisalto, id);
    kaikkiRyhmat.push({ id, nimi: g.nimi, kohteet: g.kohteet.map(norm) });

    // Aineistotarkistukset
    if (maakunnat.has(g.nimi)) {
      for (const k of g.kohteet) {
        const m = kunnanMaakunta.get(k);
        if (!m) virhe(`${id}/${g.nimi}: "${k}" ei ole kunta aineistossa`);
        else if (m !== g.nimi) virhe(`${id}/${g.nimi}: "${k}" kuuluu maakuntaan ${m}`);
      }
      for (const muu of r.ryhmat) if (muu !== g) for (const k of muu.kohteet) if (kunnanMaakunta.get(k) === g.nimi) virhe(`${id}: "${k}" (${muu.nimi}) sopisi myös ryhmään ${g.nimi}`);
    }
    if (maanosat.has(g.nimi)) {
      for (const k of g.kohteet) {
        const m = maanMaanosa.get(k);
        if (!m) virhe(`${id}/${g.nimi}: "${k}" ei ole maa-aineistossa`);
        else if (m !== g.nimi) virhe(`${id}/${g.nimi}: "${k}" on maanosassa ${m}`);
        if (MANNERRAJA.has(k)) virhe(`${id}/${g.nimi}: "${k}" ulottuu kahteen maanosaan`);
      }
    }
    if (PAAKAUPUNKIRYHMA[g.nimi]) {
      for (const k of g.kohteet) {
        const maa = PAAKAUPUNKI[k];
        if (!maa) { virhe(`${id}/${g.nimi}: "${k}" ei ole pääkaupunkilistalla`); continue; }
        const m = maanMaanosa.get(maa);
        if (m && m !== PAAKAUPUNKIRYHMA[g.nimi]) virhe(`${id}/${g.nimi}: ${k} (${maa}) on maanosassa ${m}`);
        if (!m) varoitus(`${id}/${g.nimi}: ${k} (${maa}) ei ole maat.json-aineistossa (saarivaltio), tarkistettu käsin`);
        if (MANNERRAJA.has(maa) && !MANNERRAJA_SALLITTU_PAAKAUPUNKI.has(k)) virhe(`${id}/${g.nimi}: ${maa} ulottuu kahteen maanosaan`);
      }
    }
  }
});

for (const [k, ids] of kohteenRuudukot) if (ids.length > 1) varoitus(`Kohde "${k}" useassa ruudukossa: ${ids.join(", ")}`);
for (let a = 0; a < kaikkiRyhmat.length; a++)
  for (let b = a + 1; b < kaikkiRyhmat.length; b++) {
    const A = kaikkiRyhmat[a], B = kaikkiRyhmat[b];
    if (A.id === B.id) continue;
    const yhteiset = A.kohteet.filter((k) => B.kohteet.includes(k));
    if (yhteiset.length >= 2) varoitus(`${A.id}/${A.nimi} ja ${B.id}/${B.nimi} jakavat ${yhteiset.length} kohdetta`);
  }
const elaimet = YHTEYDET.filter((r) => (r.laji as string) === "elaimet").length;
if (elaimet < MIN_ELAIMET) virhe(`Eläinruudukoita (laji "elaimet") ${elaimet} < ${MIN_ELAIMET}`);
if (YHTEYDET.length < 30) varoitus(`Ruudukoita ${YHTEYDET.length} < 30 (tavoite 30 päivää)`);

// Raportti
console.log(`Löydä yhteys: ${YHTEYDET.length} ruudukkoa = ${YHTEYDET.length} päivää, ${kaikkiRyhmat.length} ryhmää, ${kohteenRuudukot.size} eri kohdetta.`);
const lajit = new Map<string, number>();
for (const r of YHTEYDET) lajit.set(r.laji ?? "?", (lajit.get(r.laji ?? "?") ?? 0) + 1);
console.log("Lajit: " + [...lajit].map(([l, n]) => `${l} ${n}`).join(", "));
const pisin = Math.max(...YHTEYDET.flatMap((r) => r.ryhmat.flatMap((g) => g.kohteet.map((k) => k.length))));
console.log(`Pisin kohde ${pisin} merkkiä.`);
for (const r of YHTEYDET) console.log(`  ${r.id} ${r.aihe.padEnd(32)} ${(r.laji ?? "").padEnd(9)} ${String(r.kuva).padEnd(10)} ${r.ryhmat.map((g) => g.nimi).join(" / ")}`);
if (varoitukset.length) {
  console.log(`\n! ${varoitukset.length} varoitusta:`);
  for (const x of varoitukset) console.log("  ! " + x);
}
if (virheet.length) {
  console.log(`\n✗ ${virheet.length} virhettä:`);
  for (const x of virheet) console.log("  ✗ " + x);
  process.exit(1);
}
console.log("\n✓ Kaikki Löydä yhteys -tarkistukset läpi.");
