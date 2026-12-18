// Älypelit: vapaan pelin varauksen tarkistus (Heikki 18.12.2026).
// node scripts/run-ts.cjs scripts/alypelit-vapaa.ts
// 1) Päivät 0–400: vapaat ∩ (päivä d … d+7) = ∅, vapaita on, vapaat ∪ varatut = koko sisältö, varattu = paivanTehtava.
// 2) Kokoelmanosto (Löydä yhteys, laji): ei koskaan varattua. 3) Vähän sisältöä: varaus lyhenee, ei tyhjää.
// 4) Haastelinkki avaa varatunkin tehtävän. 5) Vapaa peli hylkää varatun valinnan ja ottaa vapaan.
import { paivanTehtava, paivanTunniste, tehtavaTunnisteesta, vapaaTehtava, vapaatPaivalle, vapaatTunnisteet, vapaatVarauksella, varatutPaivalle, VARAUS_PAIVAT, type KiinteaPeli } from "../lib/alypelit/paiva";
import { YHTEYDET } from "../lib/alypelit/sisalto/yhteys";
import type { SokkeloTaso } from "../lib/alypelit/tyypit";
import { valitseVapaa } from "../lib/alypelit/nahdyt";
import { writeFileSync } from "node:fs";

let virheet = 0;
const ok = (ehto: boolean, viesti: string) => { if (!ehto) { virheet++; console.log("VIRHE:", viesti); } };
const pelit: [KiinteaPeli, SokkeloTaso][] = [["loyda-yhteys", "helppo"], ["joukko", "helppo"], ["leffailta", "helppo"], ["sanasokkelo", "helppo"], ["sanasokkelo", "keskivaikea"], ["sanasokkelo", "vaikea"]];

async function main() {
  const iso = "2026-12-18";
  for (const [peli, taso] of pelit) {
    let min = 1e9;
    for (let d = 0; d <= 400; d++) {
      const v = vapaatPaivalle(peli, d, taso);
      const r = varatutPaivalle(peli, d, taso);
      ok(v.length > 0, `${peli}/${taso} päivä ${d}: ei vapaita`);
      ok(!v.some((x) => r.has(x)), `${peli}/${taso} päivä ${d}: varattu vapaissa`);
      min = Math.min(min, v.length);
    }
    const kaikki = vapaatPaivalle(peli, 0, taso).length + varatutPaivalle(peli, 0, taso).size;
    console.log(`${peli}${peli === "sanasokkelo" ? "/" + taso : ""}: varattu ${varatutPaivalle(peli, 0, taso).size}, vapaana ${vapaatPaivalle(peli, 0, taso).length} (vähintään ${min} päivinä 0–400), yhteensä ${kaikki}`);
    // varattu = oikeasti päivän tehtävä (julkaisupäivä = päivä 0)
    const t = await paivanTehtava(peli, iso, taso);
    ok(t?.tunniste === paivanTunniste(peli, 0, taso), `${peli}: päivän 0 tunniste ei täsmää`);
    ok(!vapaatTunnisteet(peli, iso, taso).includes(t!.tunniste), `${peli}: tämän päivän tehtävä vapaissa`);
    // haastelinkki varattuun tehtävään toimii
    for (const id of varatutPaivalle(peli, 0, taso)) ok(!!(await tehtavaTunnisteesta(peli, id)), `${peli}: haastelinkki ${id} ei aukea`);
    // vapaa peli ei hyväksy varattua valintaa
    for (const id of varatutPaivalle(peli, 0, taso)) {
      const x = await vapaaTehtava(peli, { siemen: `s:${id}`, taso, valinta: id, iso });
      ok(!!x && !varatutPaivalle(peli, 0, taso).has(x.tunniste), `${peli}: varattu valinta ${id} hyväksyttiin`);
    }
    // vapaa valinta hyväksytään
    const vapaa = vapaatTunnisteet(peli, iso, taso)[0];
    ok((await vapaaTehtava(peli, { siemen: "s", taso, valinta: vapaa, iso }))?.tunniste === vapaa, `${peli}: vapaa valinta hylättiin`);
    // satunnaiset vapaat kierrokset (200 siementä) eivät osu varattuun
    for (let i = 0; i < 200; i++) {
      const x = await vapaaTehtava(peli, { siemen: `k${i}`, taso, iso });
      ok(!!x && !varatutPaivalle(peli, 0, taso).has(x.tunniste), `${peli}: arvottu varattu`);
    }
  }
  // Kokoelmanosto, kaikki lajit, päivät 0–400
  const lajit = [...new Set(YHTEYDET.map((y) => y.laji))];
  for (const laji of lajit) {
    const lista = YHTEYDET.filter((y) => y.laji === laji).map((y) => y.id);
    let piilossa = 0;
    for (let d = 0; d <= 400; d++) {
      const v = vapaatPaivalle("loyda-yhteys", d, "helppo", lista, false);
      if (!v.length) piilossa++;
      const r = varatutPaivalle("loyda-yhteys", d);
      ok(!v.some((x) => r.has(x)), `laji ${laji} päivä ${d}: varattu tehtävä nostossa`);
    }
    console.log(`kokoelmanosto laji ${laji} (${lista.length} ruudukkoa): nosto piilossa ${piilossa}/401 päivänä`);
  }
  const luonto = await vapaaTehtava("loyda-yhteys", { siemen: `${iso}:kokoelma:luonto:alypelit`, laji: "elaimet", iso });
  ok(!!luonto && !varatutPaivalle("loyda-yhteys", 0).has(luonto.tunniste), "Luonto-nosto varattu");
  console.log("Luonto-nosto julkaisupäivänä:", luonto?.tunniste);
  // Vähän sisältöä: simuloidut listat 1–10 tehtävää, päivittäinen kierto mod n
  for (let n = 1; n <= 10; n++) {
    const l = Array.from({ length: n }, (_, i) => `x${i}`);
    for (let d = 0; d < 30; d++) {
      const v = vapaatVarauksella(l, (x) => l[x % n], d);
      ok(v.length > 0, `vähän sisältöä n=${n}: tyhjä`);
      if (n > 1) ok(!v.includes(l[d % n]), `vähän sisältöä n=${n}: tämän päivän tehtävä vapaana`);
      if (n > VARAUS_PAIVAT + 1) ok(v.length === n - (VARAUS_PAIVAT + 1), `n=${n}: varaus ei täysi`);
    }
  }
  // Selaimen valinta: pelaamaton ensin; kun kaikki pelattu, mikä tahansa paitsi nykyinen; ei koskaan listan ulkopuolelta
  const l = ["a", "b", "c", "d"];
  for (let i = 0; i < 50; i++) {
    const r = i / 50;
    ok(valitseVapaa(l, new Set(["a", "b", "c"]), "a", r) === "d", "valinta: ainoa pelaamaton ei valittu");
    const x = valitseVapaa(l, new Set(l), "b", r)!;
    ok(l.includes(x) && x !== "b", "valinta: kaikki pelattu → nykyinen tai listan ulkopuolinen");
    ok(valitseVapaa(["a"], new Set(["a"]), "a", r) === "a", "valinta: yksi tehtävä");
    ok(valitseVapaa([], new Set(), "a", r) === null, "valinta: tyhjä");
  }
  // e2e-testin aineisto: vapaat ja varatut julkaisupäivänä
  const aineisto: Record<string, { vapaat: string[]; varatut: string[] }> = {};
  for (const [peli, taso] of pelit) aineisto[peli === "sanasokkelo" ? `${peli}-${taso}` : peli] = { vapaat: vapaatTunnisteet(peli, iso, taso), varatut: [...varatutPaivalle(peli, 0, taso)] };
  if (process.env.VAPAA_JSON) writeFileSync(process.env.VAPAA_JSON, JSON.stringify(aineisto));
  console.log(virheet ? `${virheet} virhettä` : "Kaikki tarkistukset OK");
  process.exit(virheet ? 1 : 0);
}
main();
