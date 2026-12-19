import { test } from "node:test";
import assert from "node:assert/strict";
import { lyhennaNimi } from "../tarkistukset";

test("lyhennaNimi katkaisee sanarajasta ilman roikkuvaa viivaa", () => {
  assert.equal(lyhennaNimi("Lyhyt nimi", 40), "Lyhyt nimi");
  const n = lyhennaNimi("Tietoniekka: Teknologian ensiaskeleet – ensimmäiset hetket", 40);
  assert.ok(n.length <= 40);
  assert.equal(n, "Tietoniekka: Teknologian ensiaskeleet");
  assert.equal(lyhennaNimi("Kekkosen Suomi – palmuja, pakkasta ja idänsuhteita", 26), "Kekkosen Suomi – palmuja");
});
