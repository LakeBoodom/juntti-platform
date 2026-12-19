// Kustannusvertailu ja ohjelmalliset kysymykset (Heikki 19.12.2026). Ei verkkoa, ei kuluja.
// Data on keksittyä testiaineistoa (paikkakunnat, henkilöt ja joukkueet eivät ole oikeita).
import { test } from "node:test";
import assert from "node:assert/strict";
import { hinta, KATTO, vertailu, VAIHTOEHDOT } from "../index";
import { muodostaKysymys, tarkistaOhjelmallinen, type OhjelmaData } from "../toimitus";

const PVM = "2026-12-19";
const HAETTU = "2026-12-19T03:00:00Z";
const L1 = { nimi: "Testilähde A", url: "https://a.example/1", ensisijainen: true };
const L2 = { nimi: "Testilähde B", url: "https://b.example/2" };

test("kustannukset: uusi rakenne alittaa 1 $/kk varmuuskertoimella, tekoälyttömät ovat 0 $", () => {
  const v = Object.fromEntries(vertailu().map((l) => [l.koodi, l]));
  assert.ok(v["0"].kuukausi > 5, `alkuperäinen ${v["0"].kuukausi}`);
  assert.ok(v["3b"].kuukausiVaralla <= KATTO.kuukausiUsd, `3b ${v["3b"].kuukausiVaralla}`);
  assert.ok(v["3c"].kuukausi < v["3b"].kuukausi);
  for (const k of ["4", "5", "6"]) assert.equal(v[k].kuukausi, 0);
  assert.equal(VAIHTOEHDOT.length, vertailu().length);
  assert.ok(vertailu().every((l) => Number.isFinite(l.paiva)), "jokaisella vaihtoehdolla on tunnettu hinta");
});

test("hinta: eräajon alennus ja tuntemattomat mallit", () => {
  const k = { malli: "claude-haiku-5-5", syote_tokenit: 1_000_000, tuotos_tokenit: 1_000_000, hakuja: 0 };
  assert.equal(hinta(k), 0.6);
  assert.equal(hinta({ ...k, era: true }), 0.3);
  assert.equal(hinta({ ...k, malli: "claude-sonnet-4-6" }), 18);
  assert.equal(hinta({ ...k, malli: "keksitty-malli" }), null);
});

const saa = (arvot: Array<[string, number]>): OhjelmaData => ({
  tyyppi: "saa", havaintopvm: "2026-12-18", suure: "alin",
  asemat: arvot.map(([p, arvo]) => ({ asema: `${p} asema`, paikkakunta: p, arvo })),
  lahde: { nimi: "Ilmatieteen laitos", url: "https://www.ilmatieteenlaitos.fi/havaintojen-lataus" },
});

test("sää: alin lukema yksiselitteisesti, tarkistus laskee uudelleen ja huomaa väärennetyn vastauksen", () => {
  const d = saa([["Testilä", -31.2], ["Kokeila", -24.0], ["Malliala", -12.5], ["Esimerkki", -8.1], ["Harjoitus", -3.3], ["Kuvitela", -27.0]]);
  const r = muodostaKysymys(d, PVM, 1, HAETTU);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.sisalto.vaihtoehdot![r.sisalto.oikea!], "Testilä");
  assert.equal(r.sisalto.vaihtoehdot!.length, 4);
  assert.match(r.sisalto.selitys!, /−31,2 °C/);
  assert.deepEqual(tarkistaOhjelmallinen(d, PVM, r.sisalto, HAETTU).filter((h) => h.taso === "virhe"), []);
  // Toistettava: sama data ja päivä → sama kysymys.
  const r2 = muodostaKysymys(d, PVM, 1, HAETTU);
  assert.deepEqual(r2.ok && r2.sisalto, r.sisalto);
  // Väärennetty oikea vastaus jää kiinni.
  const vaara = { ...r.sisalto, oikea: (r.sisalto.oikea! + 1) % 4 };
  assert.ok(tarkistaOhjelmallinen(d, PVM, vaara, HAETTU).some((h) => h.koodi === "ohjelmallinen"));
});

test("sää: lähes tasapeli tai liian vähän dataa → ei kysymystä (ei arvata)", () => {
  const tasan = muodostaKysymys(saa([["A-kylä", -20.1], ["B-kylä", -19.8], ["C-kylä", -10], ["D-kylä", -5], ["E-kylä", -2]]), PVM, 1, HAETTU);
  assert.equal(tasan.ok, false);
  const vahan = muodostaKysymys(saa([["A-kylä", -20], ["B-kylä", -10]]), PVM, 1, HAETTU);
  assert.equal(vahan.ok, false);
});

test("syntymäpäivä: vain kahdesta lähteestä vahvistetut, tasavuodet, harhautukset selvästi eri ikäisiä", () => {
  const h = (nimi: string, syntynyt: string, lahteet = [L1, L2]) => ({ nimi, syntynyt, kuvaus: "testihenkilö", lahteet });
  const d: OhjelmaData = { tyyppi: "syntymapaiva", henkilot: [
    h("Testi Ykkönen", "1966-12-19"), h("Testi Kakkonen", "1981-12-19"), h("Testi Kolmonen", "1950-12-19"),
    h("Testi Nelonen", "1992-12-19"), h("Testi Vitonen", "1976-12-19", [L1]), h("Testi Kutonen", "1966-12-20"),
  ] };
  const r = muodostaKysymys(d, PVM, 2, HAETTU);
  assert.ok(r.ok, r.ok ? "" : r.virhe);
  if (!r.ok) return;
  assert.equal(r.oikeaArvo, "Testi Ykkönen"); // 60 v (Kolmonen 76, Kakkonen 45, Nelonen 34)
  assert.match(r.sisalto.kysymys!, /60 vuotta/);
  assert.ok(!r.sisalto.vaihtoehdot!.includes("Testi Vitonen"), "yhden lähteen henkilö ei kelpaa edes harhautukseksi");
  assert.ok(!r.sisalto.vaihtoehdot!.includes("Testi Kutonen"), "eri päivänä syntynyt ei kelpaa");
  assert.deepEqual(tarkistaOhjelmallinen(d, PVM, r.sisalto, HAETTU).filter((x) => x.taso === "virhe"), []);
  assert.equal(r.lahteet.length, 2);
});

test("tulos: kaksi lähdettä joista yksi virallinen, väärät tulokset eivät koskaan ole oikea tulos", () => {
  const d: OhjelmaData = { tyyppi: "tulos", sarja: "Testiliiga", pelattu: "2026-12-18", koti: "Testi FC", vieras: "Koe United", koti_maalit: 3, vieras_maalit: 2, lisa: "ja", lahteet: [L1, L2] };
  const r = muodostaKysymys(d, PVM, 1, HAETTU);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.sisalto.vaihtoehdot!.filter((v) => v === "3–2").length, 1);
  assert.match(r.sisalto.selitys!, /jatkoajalla/);
  assert.equal(muodostaKysymys({ ...d, lahteet: [L2] }, PVM, 1, HAETTU).ok, false);
  assert.equal(muodostaKysymys({ ...d, lahteet: [{ ...L1, ensisijainen: false }, L2] }, PVM, 1, HAETTU).ok, false);
});

test("vuosipäivä: vain tänään, harhautusvuodet menneisyydessä", () => {
  const d: OhjelmaData = { tyyppi: "vuosipaiva", kysymys: "Minä vuonna testitapahtuma järjestettiin ensimmäisen kerran?", tapahtui: "1976-12-19", selitys: "Testitapahtuma järjestettiin ensimmäisen kerran 19.12.1976.", lahteet: [L1, L2] };
  const r = muodostaKysymys(d, PVM, 2, HAETTU);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.oikeaArvo, "1976");
  assert.ok(r.sisalto.vaihtoehdot!.every((v) => Number(v) < 2026));
  assert.equal(muodostaKysymys({ ...d, tapahtui: "1976-12-18" }, PVM, 2, HAETTU).ok, false);
});
