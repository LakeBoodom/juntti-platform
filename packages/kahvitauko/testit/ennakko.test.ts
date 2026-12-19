// Tämän päivän ennalta ilmoitettu tapahtuma (Heikki 19.12.2026: "jos presidentti vierailee tänään Riihimäellä").
// Kaksi riippumatonta virallista ennakkotiedotetta riittää, kun tapahtuma on painoksen päivänä. Muuten ennakko ei riitä.
import { test } from "node:test";
import assert from "node:assert/strict";
import { vahvista, ajanVirheet } from "../toimitus";
import type { Ehdokas, AineistonLahde } from "../toimitus";

const lahde = (alkupera: string, tapahtuma_at: string, ensisijainen = true): AineistonLahde => ({
  url: `https://${alkupera}/x`, nimi: alkupera, ensisijainen, alkupera, julkaistu_at: "2026-12-02T10:00:00Z",
  haettu_at: "2026-12-09T03:00:00Z", tapahtuma_at, vaite: "Presidentti vierailee Riihimäellä", kohta: "Presidentti vierailee Riihimäellä 9.12.", tila: "ennakko",
});
const ehdokas = (lahteet: AineistonLahde[]): Ehdokas => ({ id: "e", nro: 1, otsikko: "Vierailu", luokka: "politiikka", kuvaus: "Vierailu", lahteet });

test("kaksi virallista ennakkotiedotetta tämän päivän tapahtumasta kelpaavat", () => {
  const v = vahvista(ehdokas([lahde("presidentti.fi", "2026-12-09T10:00:00Z"), lahde("riihimaki.fi", "2026-12-09T11:00:00Z", false)]), "2026-12-09");
  assert.equal(v.syy, null);
  assert.equal(v.ennakkoTanaan, true);
});

test("huomisen tapahtuman ennakko ei kelpaa", () => {
  const v = vahvista(ehdokas([lahde("presidentti.fi", "2026-12-10T10:00:00Z"), lahde("riihimaki.fi", "2026-12-10T11:00:00Z")]), "2026-12-09");
  assert.match(v.syy!, /ennakkotieto/);
});

test("eilisen tapahtuman pelkkä ennakko ei todista toteutumista", () => {
  const v = vahvista(ehdokas([lahde("presidentti.fi", "2026-12-08T10:00:00Z"), lahde("riihimaki.fi", "2026-12-08T11:00:00Z")]), "2026-12-09");
  assert.match(v.syy!, /ennakkotieto/);
});

test("yksi ennakkotiedote ei riitä tänäänkään", () => {
  const v = vahvista(ehdokas([lahde("presidentti.fi", "2026-12-09T10:00:00Z")]), "2026-12-09");
  assert.match(v.syy!, /Vain yksi lähde/);
});

test("tänään-poikkeus ohittaa ajan tarkistuksen vain lipun kanssa", () => {
  const e = ehdokas([lahde("presidentti.fi", "2026-12-09T10:00:00Z"), lahde("riihimaki.fi", "2026-12-09T11:00:00Z")]);
  assert.equal(ajanVirheet(e, "2026-12-09", true).length, 0);
  assert.ok(ajanVirheet(e, "2026-12-09").length > 0);
});

test("kansi nostaa paikan: vaihto vaatii pääjutun päivityksen, nauhaa ja laattoja automaatti ei päivitä", async () => {
  const { kannenViittausVirhe } = await import("../toimitus");
  const kansi = { malli: "taysi" as const, paajuttu: { karki: "x", rivit: ["X"], tarra: null }, nauha: { a: "a", b: "b" }, laatat: [], myos: null,
    kohdistus: { versio: 1 as const, paajuttu: 1 as const, nauha: 4 as const, laatat: [5, 6] as [5, 6] } };
  assert.match(kannenViittausVirhe(kansi, 1, null)!, /pääjuttua ei päivitetty/);
  assert.equal(kannenViittausVirhe(kansi, 1, { paajuttu: { karki: "uusi", rivit: ["UUSI"], tarra: null } }), null);
  assert.match(kannenViittausVirhe(kansi, 4, null)!, /nauha/);
  assert.equal(kannenViittausVirhe(kansi, 2, null), null);
  assert.equal(kannenViittausVirhe({ ...kansi, kohdistus: undefined }, 1, null), null);
});

test("malli kirjoittaa kannen pääjutun vain kelvollisessa muodossa", async () => {
  const { kannenPaajuttu } = await import("../toimitus");
  const kansi = { malli: "taysi" as const, paajuttu: { karki: "x", rivit: ["X"], tarra: null, kuva: "/k.jpg" }, nauha: null, laatat: [], myos: null };
  assert.deepEqual(kannenPaajuttu(kansi, { karki: " Presidentti Riihimäellä ", rivit: ["PRESIDENTTI", "RIIHIMÄELLÄ"], tarra: "Tunnetko?" }),
    { paajuttu: { karki: "Presidentti Riihimäellä", rivit: ["PRESIDENTTI", "RIIHIMÄELLÄ"], tarra: "Tunnetko?", kuva: "/k.jpg" } });
  assert.equal(kannenPaajuttu(kansi, null), null);
  assert.equal(kannenPaajuttu(kansi, { karki: "x", rivit: [] }), null);
});
