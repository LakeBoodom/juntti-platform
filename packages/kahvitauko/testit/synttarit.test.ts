// Päivänsankarin valinta tunnettuuden mukaan ja harhautukset samasta ryhmästä (Heikki 19.12.2026: kiinnostava, ei arvattava).
import { test } from "node:test";
import assert from "node:assert/strict";
import { muodostaKysymys, type SyntymapaivaData } from "../toimitus";

const L = [{ nimi: "Wikidata", url: "https://www.wikidata.org/" }, { nimi: "Wikipedia", url: "https://fi.wikipedia.org/" }];
const h = (nimi: string, vuosi: number, tunnettuus: number, suomalainen: boolean) => ({ nimi, syntynyt: `${vuosi}-12-09`, kuvaus: "testi", lahteet: L, tunnettuus, suomalainen });

test("suomalainen tasavuotias päivänsankari, harhautukset ensin suomalaisista", () => {
  const d: SyntymapaivaData = { tyyppi: "syntymapaiva", henkilot: [
    h("Ulkomainen Tähti", 1950, 98, false), h("Toinen Tähti", 1960, 90, false), h("Suomalainen Sankari", 1986, 12, true),
    h("Suomalainen Kaksi", 1945, 11, true), h("Suomalainen Kolme", 1971, 11, true), h("Suomalainen Neljä", 1963, 5, true),
  ] };
  const r = muodostaKysymys(d, "2026-12-09", 4, "2026-12-09T03:00:00Z");
  assert.ok(r.ok);
  assert.equal(r.oikeaArvo, "Suomalainen Sankari");
  assert.deepEqual([...r.sisalto.vaihtoehdot!].sort(), ["Suomalainen Kaksi", "Suomalainen Kolme", "Suomalainen Neljä", "Suomalainen Sankari"]);
});

test("tunnettu pyöreitä täyttävä voittaa vähemmän tunnetun suomalaisen", () => {
  const d: SyntymapaivaData = { tyyppi: "syntymapaiva", henkilot: [
    h("Tunnettu Kahdeksankymppinen", 1946, 90, false), h("Suomalainen Sankari", 1986, 12, true),
    h("A", 1934, 98, false), h("B", 1954, 98, false), h("C", 1953, 77, false),
  ] };
  const r = muodostaKysymys(d, "2026-12-09", 4, "2026-12-09T03:00:00Z");
  assert.ok(r.ok);
  assert.equal(r.oikeaArvo, "Tunnettu Kahdeksankymppinen");
  assert.ok(!r.sisalto.vaihtoehdot!.includes("Suomalainen Sankari"), "harhautukset samasta ryhmästä");
});
