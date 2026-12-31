// SANAETSIVÄN TARKISTUS: node scripts/run-ts.cjs scripts/sanaetsiva-tarkistus.ts
// Arvio (paketin arvio.test.js), kalenteri (sana hyväksyttävissä, ei toistoa, ei aukkoja), 60 päivän sääntö kalenterin ulkopuolella
// ja kielletty sanapari Älypelien ja promojen lähdekoodissa.
import assert from "node:assert";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { AIHEEN_NIMI } from "../lib/alypelit/sanaetsiva/asetukset";
import { arvio } from "../lib/alypelit/sanaetsiva/arvio";
import { SANAT } from "../lib/alypelit/sanaetsiva/sanat";
import kalenteri from "../lib/alypelit/sanaetsiva/sanakalenteri.json";
import { sanaPaivalle } from "../lib/alypelit/sanaetsiva/tehtava";

for (const [g, s, odotus] of [["kukka", "kakku", "cpccp"], ["hanki", "hanki", "ccccc"], ["aalto", "talvi", "accpa"], ["pappi", "tikka", "apaap"]]) assert.equal(arvio(g, s).join(""), odotus, `${g}/${s}`);

const paiva = (iso: string, n: number) => new Date(Date.parse(iso) + n * 86400000).toISOString().slice(0, 10);
kalenteri.forEach((x, i) => {
  assert(SANAT.has(x.sana), `${x.sana} ei ole hyväksyttävissä arvauksissa`);
  assert(x.aihe in AIHEEN_NIMI, `${x.sana}: tuntematon aihe ${x.aihe}`);
  assert.equal(x.pvm, paiva(kalenteri[0].pvm, i), "kalenterissa on aukko");
  assert.equal(sanaPaivalle(x.pvm).sana, x.sana);
});
assert.equal(new Set(kalenteri.map((x) => x.sana)).size, kalenteri.length, "kalenterissa on toisto");

const viimeksi = new Map<string, number>();
for (let n = -120; n < 500; n++) {
  const { sana } = sanaPaivalle(paiva(kalenteri[0].pvm, n));
  assert(n - (viimeksi.get(sana) ?? -999) > 60, `${sana} toistuu 60 päivän sisällä`);
  viimeksi.set(sana, n);
}

const kielletty = new RegExp(["päivän", "sana"].join("[\\s\\u00a0\\u00ad-]+") + "(?![a-zäö])", "i");
const kay = (p: string): string[] => (statSync(p).isDirectory() ? readdirSync(p).flatMap((f) => kay(join(p, f))) : /\.(tsx?|json|css|md)$/.test(p) ? [p] : []);
const juuri = join(__dirname, "..");
const osumat = ["app", "components", "lib"].flatMap((k) => kay(join(juuri, k))).filter((f) => kielletty.test(readFileSync(f, "utf8")));
assert.deepEqual(osumat, [], "kielletty sanapari");
console.log(`Sanaetsivä kunnossa: arvio, ${kalenteri.length} päivää, ${SANAT.size} arvausta, ei toistoa 60 päivään.`);
