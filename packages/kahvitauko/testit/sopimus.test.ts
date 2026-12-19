// Sopimuspaketin yksikkötestit: node --import tsx --test testit/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  kohdistuksenVirheet, lueKohdistus, pelijarjestys, mahdollisetAloitukset, vastausvuodot, kysymyksenVirheet,
  painoksenVirheet, aihetoistot, helsinginPvm, siirraPvm, hinta, ARVIO_AJO, KATTO, type Kansi, type KysymysSisalto,
} from "../index";

const kansi = (kohdistus?: unknown): Kansi => ({
  malli: "taysi",
  paajuttu: { karki: "Linnan juhlat alkavat klo 19", rivit: ["KOKO SUOMI", "TUIJOTTAA"], tarra: null },
  nauha: { a: "PAIKALLISPELI", b: "Tappara–Ilves klo 17" },
  laatat: [{ otsikko: "KEKE 78", alarivi: "Mestari", koukku: null }, { otsikko: "TORI", alarivi: "Markkinat", koukku: null }],
  myos: null,
  ...(kohdistus === undefined ? {} : { kohdistus: kohdistus as Kansi["kohdistus"] }),
});

const k = (nro: number, o: Partial<KysymysSisalto> = {}): KysymysSisalto => ({
  nro: nro as KysymysSisalto["nro"], paikka: nro === 7 ? "pelimuoto" : "ajankohtaista", aihe: `Aihe ${nro}`,
  juonto: `Juonto ${nro}.`, kysymys: `Kysymys ${nro}?`, vaihtoehdot: nro === 7 ? null : [`Alfa${nro}`, `Beeta${nro}`, `Gamma${nro}`, `Delta${nro}`],
  oikea: nro === 7 ? null : 1, selitys: `Selitys ${nro}.`, lahde_nimi: null, lahde_url: null, jatko: null,
  kuva: null, kuva_alt: null, kuva_oikeus: null,
  peli: nro === 7 ? { muoto: "kumpi", a: { teksti: "Edith Piaf", arvo: "1915" }, b: { teksti: "Ansa Ikonen", arvo: "1913" }, oikea: 1 } : null,
  ...o,
});
const paiva = () => [1, 2, 3, 4, 5, 6, 7].map((n) => k(n));

test("kohdistus: tilauksen esimerkki {1,4,[5,3]} kelpaa", () => {
  assert.deepEqual(kohdistuksenVirheet(kansi({ versio: 1, paajuttu: 1, nauha: 4, laatat: [5, 3] })), []);
});
test("kohdistus: vanha kansi ilman kohdistusta = tavallinen aloitusnappi", () => {
  assert.equal(lueKohdistus(kansi()), null);
  assert.deepEqual(mahdollisetAloitukset(kansi()), [1]);
});
test("kohdistus: virheellinen kohdistus ei avaa nostoja (aloitusnappi)", () => {
  assert.equal(lueKohdistus(kansi({ versio: 1, paajuttu: 1, nauha: 1, laatat: [5, 3] })), null);
  assert.equal(lueKohdistus(kansi({ versio: 1, paajuttu: 7, nauha: 4, laatat: [5, 3] })), null);
  assert.equal(lueKohdistus(kansi({ versio: 2, paajuttu: 1 })), null);
});
test("kohdistus: yksi- ja kaksi-mallit", () => {
  const yksi: Kansi = { ...kansi(), malli: "yksi", nauha: null, laatat: [], kohdistus: { versio: 1, paajuttu: 2 } };
  assert.deepEqual(kohdistuksenVirheet(yksi), []);
  const kaksi: Kansi = { ...kansi(), malli: "kaksi", laatat: [], kohdistus: { versio: 1, paajuttu: 1, nauha: 3 } };
  assert.deepEqual(kohdistuksenVirheet(kaksi), []);
  assert.match(kohdistuksenVirheet({ ...kaksi, nauha: null }).join(), /ei ole nauhaa/);
});
test("pelijärjestys: klikattu ensin, muut järjestyksessä, loppupeli viimeisenä", () => {
  assert.deepEqual(pelijarjestys(null), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(pelijarjestys(4), [4, 1, 2, 3, 5, 6, 7]);
  assert.deepEqual(pelijarjestys(7), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(mahdollisetAloitukset(kansi({ versio: 1, paajuttu: 1, nauha: 4, laatat: [5, 3] })), [1, 3, 4, 5]);
});
test("vuoto: selitys vuotaa vain, jos se voidaan pelata ennen", () => {
  const p = paiva();
  p[4] = k(5, { selitys: "Vastaus on Beeta2 tietenkin." }); // kysymyksen 2 vastaus kysymyksen 5 selityksessä
  assert.equal(vastausvuodot(kansi(), p).length, 0, "tavallinen järjestys: 5 pelataan 2:n jälkeen");
  const v = vastausvuodot(kansi({ versio: 1, paajuttu: 5, nauha: 4, laatat: [1, 3] }), p);
  assert.equal(v.length, 1);
  assert.match(v[0].teksti, /selityksessä \(aloitus 5\)/);
});
test("vuoto: kansi, alt-teksti ja toisen kysymyksen vaihtoehdot", () => {
  const p = paiva();
  p[0] = k(1, { vaihtoehdot: ["Sauli Niinistö", "Alexander Stubb", "Tarja Halonen", "Martti Ahtisaari"], oikea: 1 });
  p[2] = k(3, { kuva: "/x.webp", kuva_alt: "Alexander Stubb puhuu", kuva_oikeus: "CC BY" });
  assert.match(vastausvuodot(kansi(), p).map((x) => x.teksti).join(), /alt-tekstissä/);
  const pp = paiva();
  pp[6] = k(7, { peli: { muoto: "kumpi", a: { teksti: "Keke Rosberg", arvo: "1948" }, b: { teksti: "Mika Häkkinen", arvo: "1968" }, oikea: 0 } });
  const kk = { ...kansi(), laatat: [{ otsikko: "KEKE ROSBERG 78", alarivi: "Mestari", koukku: null }] };
  assert.match(vastausvuodot(kk, pp).map((x) => x.teksti).join(), /Keke Rosberg/);
});
test("osittainen vuoto: erottava erisnimi riittää, tavalliset sanat ja yhteiset nimet eivät", () => {
  const p = paiva();
  p[1] = k(2, { vaihtoehdot: ["Testiseura Aamurusko", "Testiseura Iltarusko", "Testiseura Keskipäivä", "Testiseura Yö"], oikea: 0 });
  p[3] = k(4, { juonto: "Aamurusko pelaa tänään kotonaan." });
  assert.match(vastausvuodot(kansi(), p).map((x) => x.teksti).join(), /erottava nimi näkyy kysymyksen 4 juonnossa/);
  // Kannen isoilla kirjaimilla kirjoitettu nimi lasketaan erisnimeksi.
  const p2 = paiva();
  p2[1] = p[1];
  assert.match(vastausvuodot({ ...kansi(), nauha: { a: "AAMURUSKO JUHLII", b: "Kotiottelu illalla" } }, p2).map((x) => x.teksti).join(), /nauhassa/);
  // Yhteinen sana kaikissa vaihtoehdoissa (Testiseura) ei vuoda.
  const p3 = paiva();
  p3[1] = p[1];
  p3[3] = k(4, { juonto: "Testiseura pelaa tänään." });
  assert.equal(vastausvuodot(kansi(), p3).length, 0);
  // Tavallinen sana pienellä alkukirjaimella ei vuoda (tuotannon väärät hälytykset 19.12.2026).
  const p4 = paiva();
  p4[0] = k(1, { vaihtoehdot: ["Kaupungille ja maailmalle", "Kirkolle ja kansalle", "Rauhalle ja rakkaudelle", "Isälle ja pojalle"], oikea: 0 });
  p4[2] = k(3, { juonto: "Joulua juhlitaan eri puolilla maailmaa." });
  p4[3] = k(4, { vaihtoehdot: ["Miss Suomi", "Miss Maailma", "Miss Eurooppa", "Miss Universum"], oikea: 0 });
  p4[4] = k(5, { kysymys: "Mikä on keijun nimi suomeksi?" });
  assert.equal(vastausvuodot(kansi(), p4).length, 0);
  // Oma selitys ei ole vuoto.
  const p5 = paiva();
  p5[1] = k(2, { vaihtoehdot: p[1].vaihtoehdot, oikea: 0, selitys: "Aamurusko voitti." });
  assert.equal(vastausvuodot(kansi(), p5).length, 0);
});
test("rakenne: kaksi samaa vaihtoehtoa ja kuvan lisenssi", () => {
  assert.match(kysymyksenVirheet(k(1, { vaihtoehdot: ["A1", "a1", "B1", "C1"] })).map((x) => x.teksti).join(), /kaksi samaa/);
  assert.match(kysymyksenVirheet(k(1, { kuva: "/x.webp", kuva_alt: "x" })).map((x) => x.teksti).join(), /lisenssi/);
  assert.deepEqual(painoksenVirheet(kansi(), paiva()), []);
});
test("aihetoisto seitsemältä päivältä", () => {
  assert.equal(aihetoistot({ nro: 1, aihe: "Tappara" }, [{ pvm: "2026-12-06", aiheet: ["tappara"] }]).length, 1);
  assert.equal(aihetoistot({ nro: 1, aihe: "Kärpät" }, [{ pvm: "2026-12-06", aiheet: ["Tappara"] }]).length, 0);
});
test("Helsingin päivä: vuodenvaihde ja kesäaika", () => {
  assert.equal(helsinginPvm(new Date("2026-12-31T22:30:00Z")), "2027-01-01");
  assert.equal(helsinginPvm(new Date("2026-12-31T21:30:00Z")), "2026-12-31");
  assert.equal(helsinginPvm(new Date("2027-06-30T21:30:00Z")), "2027-07-01");
  assert.equal(siirraPvm("2026-12-31", 1), "2027-01-01");
  assert.equal(siirraPvm("2027-03-28", -1), "2027-03-27");
});
test("kulut: arvio, katto ja tuntematon malli", () => {
  const h = hinta(ARVIO_AJO)!;
  assert.ok(h > 0.15 && h < KATTO.ajoUsd, `arvio ${h}`);
  assert.equal(hinta({ malli: "tuntematon", syote_tokenit: 1, tuotos_tokenit: 1, hakuja: 0 }), null);
  assert.equal(hinta({ malli: null, syote_tokenit: 0, tuotos_tokenit: 0, hakuja: 0 }), 0);
});
