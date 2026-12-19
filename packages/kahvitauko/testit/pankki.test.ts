// Kysymyspankin haku uutisaiheelle (pankki.ts). Keksityt rivit, ei verkkoa.
import { test } from "node:test";
import assert from "node:assert/strict";
import { jatkovisat, pankkipisteet, valitsePankista, type PankkiRivi } from "../toimitus/pankki";

const rivi = (o: Partial<PankkiRivi> & { id: string; oikea?: string }): PankkiRivi => ({
  question_id: o.id, quiz_id: o.quiz_id ?? "v1", quiz_nimi: o.quiz_nimi ?? "Testila – kaupunki ja tarinat", quiz_paikkakunnat: o.quiz_paikkakunnat ?? null,
  quiz_tagit: null, kysymys: o.kysymys ?? "Mikä on Testilan tunnetuin nähtävyys?", selitys: o.selitys ?? null,
  vastaukset: o.vastaukset ?? [{ text: o.oikea ?? "Lasimuseo", is_correct: true }, { text: "Linna", is_correct: false }, { text: "Torni", is_correct: false }, { text: "Silta", is_correct: false }],
  taso: o.taso ?? null, tyyppi: o.tyyppi ?? "teksti", kuva: o.kuva ?? null,
});
const V = ["testil"];

test("pankki: aihe kysymyksessä ja visan nimen alussa, helppo taso ensin", () => {
  assert.equal(pankkipisteet(rivi({ id: "a", taso: 1 }), V), 50 + 30 + 15);
  assert.equal(pankkipisteet(rivi({ id: "b", taso: 5 }), V), 50 + 30 - 15);
});

test("pankki: aihe oikeana vastauksena, vuosiluku, kuva tai pelkkä väärä vaihtoehto hylätään", () => {
  assert.equal(pankkipisteet(rivi({ id: "a", kysymys: "Minkä kaupungin seura Testiseura on?", oikea: "Testilan", quiz_nimi: "Käsipallo" }), V), null);
  assert.equal(pankkipisteet(rivi({ id: "b", oikea: "1952" }), V), null);
  assert.equal(pankkipisteet(rivi({ id: "c", kuva: "/kuva.webp" }), V), null);
  assert.equal(pankkipisteet(rivi({ id: "d", kysymys: "Mistä Testinen on kotoisin?", oikea: "Muulasta", quiz_nimi: "Ministerit",
    vastaukset: [{ text: "Muulasta", is_correct: true }, { text: "Testilasta", is_correct: false }, { text: "X", is_correct: false }, { text: "Y", is_correct: false }] }), V), null);
});

test("pankki: maininta visan nimen keskellä ei riitä yksin", () => {
  assert.equal(pankkipisteet(rivi({ id: "a", kysymys: "Minkä elokuvan Ohjaaja teki 1990?", oikea: "Die Hard 2", quiz_nimi: "Ohjaaja – Testilan poika" }), V), null);
});

test("pankki: yksi kysymys per visa ja jo käytetyt pois", () => {
  const r = [rivi({ id: "a", taso: 1 }), rivi({ id: "b", taso: 2 }), rivi({ id: "c", quiz_id: "v2", taso: 3 })];
  assert.deepEqual(valitsePankista(r, V).map((x) => x.question_id), ["a", "c"]);
  assert.deepEqual(valitsePankista(r, V, { kaytetyt: ["a"] }).map((x) => x.question_id), ["b", "c"]);
});

test("jatkovisa: lainatun kysymyksen visa viimeisenä, jotta sama kysymys ei toistu", () => {
  const r = [rivi({ id: "a" }), rivi({ id: "b" }), rivi({ id: "c", quiz_id: "v2", quiz_nimi: "Testilan historia" }), rivi({ id: "d", quiz_id: "v2", quiz_nimi: "Testilan historia" })];
  const j = jatkovisat(r, V, ["a"]);
  assert.deepEqual(j.map((x) => [x.quiz_id, x.sisaltaaLainatun]), [["v2", false], ["v1", true]]);
});
