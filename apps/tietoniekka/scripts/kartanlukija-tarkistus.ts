// KARTANLUKIJAN TARKISTUS: node scripts/run-ts.cjs scripts/kartanlukija-tarkistus.ts
// Paikkalista (kartan piste, viitat, taivutukset, tuntomerkki ei paljasta nimeä), kierto (ei toistoa) ja pisteet.
import { jaljella, KA_ALKU, km, laske, osuus, PISTEET, tartu, VIHJEET } from "@/lib/kartanlukija/kartanlukija";
import { ilmansuunta, paivanPaikat } from "@/lib/kartanlukija/kierros";
import { MISTA, TASOT } from "@/lib/kartanlukija/paikat";

let virheet = 0;
const vaadi = (e: unknown, s: string) => { if (!e) { virheet++; console.log(`VIRHE: ${s}`); } };
const kaikki = TASOT.flat(), nimet = kaikki.map((p) => p.nimi);

vaadi(new Set(nimet).size === nimet.length, "sama paikka kahdesti");
for (const p of kaikki) {
  const c = PISTEET.get(p.nimi);
  vaadi(c, `${p.nimi}: ei pistettä kartalla`);
  vaadi(p.viitat.length === 3 && new Set(p.viitat.map(([n]) => n)).size === 3, `${p.nimi}: kolme eri viittaa`);
  vaadi(MISTA[p.viitat[0][0]], `${p.nimi}: elatiivi puuttuu (${p.viitat[0][0]})`);
  vaadi(!p.tuntomerkki.toLowerCase().includes(p.nimi.toLowerCase().slice(0, 5)), `${p.nimi}: tuntomerkki paljastaa nimen`);
  vaadi(p.inessiivi[0] === p.nimi[0] && /(ssa|ssä|lla|llä)$/.test(p.inessiivi), `${p.nimi}: inessiivi ${p.inessiivi}`);
  for (const [n, matka] of p.viitat) {
    const v = PISTEET.get(n);
    vaadi(v && n !== p.nimi, `${p.nimi}: viitta ${n}`);
    /* Ajomatka on linnuntietä pidempi mutta ei yli kaksinkertainen. */
    if (c && v) vaadi(matka >= km(c, v) * 0.97 && matka <= km(c, v) * 2, `${p.nimi}–${n}: ${matka} km, linnuntie ${Math.round(km(c, v))} km`);
  }
}
/* Prototyypin käsin tarkistetut ilmansuunnat. */
for (const [n, s] of Object.entries({ Jämsä: "koilliseen", Savonlinna: "kaakkoon", Rauma: "luoteeseen", Kajaani: "kaakkoon", Porvoo: "etelään", Rovaniemi: "pohjoiseen", Seinäjoki: "pohjoiseen", Hämeenlinna: "pohjoiseen", Kuusamo: "koilliseen", Kotka: "itään" }))
  vaadi(ilmansuunta(kaikki.find((p) => p.nimi === n)!) === s, `${n}: ilmansuunta`);

/* Kierto: kolme vuotta ilman saman kolmikon paluuta, paikka aikaisintaan 17 päivän päästä. */
const nahty = new Set<string>(), viimeksi = new Map<string, number>();
let lyhin = Infinity;
for (let i = 0; i < 1100; i++) {
  const p = paivanPaikat(new Date(Date.parse(KA_ALKU) + i * 86_400_000).toISOString().slice(0, 10)).map((x) => x.nimi);
  vaadi(new Set(p).size === 3, `päivä ${i}: sama paikka kahdesti`);
  const a = p.join();
  vaadi(!nahty.has(a), `kolmikko toistuu: ${a}`);
  nahty.add(a);
  for (const n of p) { if (viimeksi.has(n)) lyhin = Math.min(lyhin, i - viimeksi.get(n)!); viimeksi.set(n, i); }
}
vaadi(lyhin >= 17, `paikka toistuu ${lyhin} päivän päästä`);

vaadi(jaljella(VIHJEET.map((v) => v.id)) === 140, "kaikki vihjeet jättävät 140 p");
vaadi(osuus(5) === 1 && osuus(25) === 0.85 && osuus(75) > 0.57 && osuus(75) < 0.58 && osuus(300) === 0 && osuus(900) === 0, "etäisyyden osuus");
const L = PISTEET.get("Lahti")!;
vaadi(tartu({ x: L.x + 1.5, y: L.y }).n === "Lahti", "merkki tarttuu 4,4 km:stä");
vaadi(!tartu({ x: L.x + 2.2, y: L.y - 2.2 }).n || tartu({ x: L.x + 2.2, y: L.y - 2.2 }).n !== "Lahti", "merkki ei tartu 9 km:stä");
const t = laske({ nimi: "Lahti" }, { avatut: [0, 2], arvaus: L })!;
vaadi(t.oikein && t.pisteet === 760 && t.km === 0, "oikea vastaus kahdella vihjeellä 760 p");
vaadi(laske({ nimi: "Lahti" }, { avatut: [], arvaus: PISTEET.get("Oulu")! })!.pisteet === 0, "Oulu ei tuo pisteitä Lahdesta");

console.log(`${nimet.length} paikkaa, lyhin väli ${lyhin} pv, ${virheet} virhettä`);
console.log("Ensimmäiset päivät:", [0, 1, 2, 3].map((i) => paivanPaikat(new Date(Date.parse(KA_ALKU) + i * 86_400_000).toISOString().slice(0, 10)).map((x) => x.nimi).join(" · ")).join(" | "));
process.exit(virheet ? 1 : 0);
