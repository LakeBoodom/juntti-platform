// Toimituksen (uutisajon) testit 03-testit.md:n mukaan. Tallennettu aineisto + tallennetut mallivastaukset, muistikanta.
// Ei verkkoa, ei maksullisia kutsuja. Oikeaa paikallista testikantaa vasten sama epäonnistuva ajo: toimitus.kanta.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { KATTO, type Kansi, type KysymysSisalto } from "../index";
import {
  AnthropicMalli, FixtureMalli, MalliVirhe, MuistiVarasto, TallennettuAineisto, ajaUutisajo, iltavarmistus, lueAineisto,
  rajauksenSyy, riippumattomat, valitseYhdistelma, vahvista,
  type AineistoTiedosto, type Ehdokas, type Katto, type Kello, type Malli, type VarastonPaiva,
} from "../toimitus";

const JUURI = join(__dirname, "../../..");
const AINEISTO = join(JUURI, "supabase/kahvitauko/testi/aineisto");
const PVM = "2026-12-19";
/** 19.12. klo 05.05 Helsingin aikaa (haku alkaa 05.00, viimeinen aloitus 05.45). */
const AAMU: Kello = { nyt: () => new Date("2026-12-19T03:05:00Z") };

type Luonnokset = { p: Array<Record<string, unknown>>; k: Array<Record<string, unknown>> };
const luonnokset = JSON.parse(readFileSync(join(JUURI, "supabase/kahvitauko/testi/tuotannon_luonnokset_3pv.json"), "utf8")) as Luonnokset;

function paiva(pvm: string, muutos: Partial<VarastonPaiva> = {}): VarastonPaiva {
  const p = luonnokset.p.find((x) => x.pvm === pvm)!;
  const kysymykset = luonnokset.k.filter((x) => x.pvm === pvm).sort((a, b) => Number(a.nro) - Number(b.nro))
    .map((k) => ({ ...(k as unknown as KysymysSisalto), quiz_id: (k.quiz_id as string) ?? null, question_id: (k.question_id as string) ?? null, tila: k.tila as "luonnos", lukittu: false }));
  return { pvm, tila: "luonnos", korvaukset_estetty: false, painos: null, kansi: p.kansi as Kansi, loppi: (p.loppi as string[]) ?? [], kysymykset, ...muutos };
}

function varasto(muutos: Partial<VarastonPaiva> = {}): MuistiVarasto {
  const v = new MuistiVarasto();
  v.paivat.set(PVM, paiva(PVM, muutos));
  v.paivat.set("2026-12-20", paiva("2026-12-20"));
  return v;
}

const perus = (): AineistoTiedosto => lueAineisto(join(AINEISTO, `${PVM}_perus.json`));
const ehdokas = (a: AineistoTiedosto, id: string) => a.ehdokkaat.find((e) => e.id.startsWith(id))!;

async function aja(v: MuistiVarasto, a: AineistoTiedosto = perus(), o: { malli?: Malli; kello?: Kello; katto?: Partial<Katto> } = {}) {
  return ajaUutisajo({
    pvm: PVM, varasto: v, lahde: new TallennettuAineisto(a), kello: o.kello ?? AAMU, katto: o.katto,
    malli: o.malli ?? new FixtureMalli(a.mallivastaukset, a.tarkistukset ?? {}), hakujaElavana: a.hakuja_elavana,
  });
}

/** Päivän rivit eivät saa muuttua: automaatio kirjoittaa vain ajoihin, ehdotuksiin ja tapahtumiin. */
function paivaEnnallaan(v: MuistiVarasto, muutos: Partial<VarastonPaiva> = {}) {
  assert.deepEqual(v.paivat.get(PVM), paiva(PVM, muutos));
}

// ── Vaihdot 0, 1, 2 ja molemmat ─────────────────────────────────────────────────────────────────────────────────────

test("vaihdot: kaksi kelvollista ehdotusta → molemmat; ehdotukset jäävät varjoon, päivä ennallaan", async () => {
  const v = varasto();
  const r = await aja(v);
  assert.equal(r.tila, "valmis");
  assert.equal(r.valittu, "molemmat");
  assert.equal(r.kelvollisia, 2);
  assert.deepEqual(v.ehdotukset.filter((e) => e.tila === "valittu").map((e) => e.nro).sort(), [1, 2]);
  assert.ok(v.ehdotukset.every((e) => e.tila !== "viety"), "ajo ei koskaan vie ehdotusta");
  paivaEnnallaan(v);
  const ajo = v.ajot[0];
  assert.equal(ajo.tila, "valmis");
  assert.equal(ajo.kutsuja, 4, "2 generointia + 2 erillistä tarkistusta");
  assert.equal(ajo.hinta_usd, 0, "tallennettu aineisto ei maksa");
  assert.ok(Number((ajo.tiedot as Record<string, unknown>).arvio_elavana_usd) > 0, "arvio elävästä ajosta");
});

test("vaihdot: vain vaihto 1 ja vain vaihto 2", async () => {
  const a1 = perus(); a1.ehdokkaat = a1.ehdokkaat.filter((e) => !e.id.startsWith("testi-e2"));
  assert.equal((await aja(varasto(), a1)).valittu, "vaihto1");
  const a2 = perus(); a2.ehdokkaat = a2.ehdokkaat.filter((e) => !e.id.startsWith("testi-e1"));
  assert.equal((await aja(varasto(), a2)).valittu, "vaihto2");
});

test("vaihdot: nolla vaihtoa, kun ehdotukset eivät paranna päivää (vanhentunut uutinen)", async () => {
  const a = perus();
  for (const e of a.ehdokkaat) for (const l of e.lahteet) l.tapahtuma_at = "2026-12-16T22:00:00+02:00"; // ~54 h ennen sulkua
  const v = varasto();
  const r = await aja(v, a);
  assert.equal(r.tila, "valmis");
  assert.equal(r.valittu, "alkuperainen");
  assert.equal(r.kelvollisia, 2, "ehdotukset ovat kelvollisia mutta eivät paranna päivää");
  assert.ok(v.ehdotukset.every((e) => e.tila !== "valittu"));
});

test("vaihdot: molemmat hylätään, jos ne muuttavat samaa kannen kohtaa; valitaan paras yksittäinen", () => {
  const p = paiva(PVM);
  const sis = (nro: 1 | 2, vastaus: string): KysymysSisalto => ({
    ...p.kysymykset[nro - 1], aihe: `Testiaihe ${nro}`, vaihtoehdot: [vastaus, `Muu ${nro}a`, `Muu ${nro}b`, `Muu ${nro}c`], oikea: 0, selitys: "Testi.",
  });
  const nauha = { nauha: { a: "TESTI", b: "Testi" } };
  const r = valitseYhdistelma({ kansi: p.kansi, kysymykset: p.kysymykset, loppi: p.loppi }, {
    1: { id: "a", sisalto: sis(1, "Testivastaus Yksi"), kansi_muutos: nauha, pisteet: 80 },
    2: { id: "b", sisalto: sis(2, "Testivastaus Kaksi"), kansi_muutos: nauha, pisteet: 75 },
  });
  assert.equal(r.arviot.find((x) => x.yhdistelma === "molemmat")!.kelvollinen, false);
  assert.equal(r.valittu, "vaihto1");
});

// ── Lähteet ─────────────────────────────────────────────────────────────────────────────────────────────────────────

test("ristiriitaiset lähteet: alkuperäinen jää, hylkäyssyy kirjataan", async () => {
  const v = varasto();
  await aja(v);
  const e = v.ehdotukset.find((x) => x.tarkistukset.otsikko === ehdokas(perus(), "testi-e5").otsikko)!;
  assert.equal(e.tila, "hylatty");
  assert.match(e.hylkays!, /ristiriidassa/);
  // aika ja nimi
  const a = ehdokas(perus(), "testi-e1");
  assert.match(vahvista({ ...a, lahteet: a.lahteet.map((l) => ({ ...l, tapahtuma_at: null })) }, PVM).syy!, /aika puuttuu/);
  assert.match(vahvista({ ...a, lahteet: [a.lahteet[0], { ...a.lahteet[1], kohde: "Toinen testiliiga" }] }, PVM).syy!, /Nimi on epäselvä/);
  assert.match(vahvista({ ...a, lahteet: [a.lahteet[0], { ...a.lahteet[1], tila: "muuttuva" }] }, PVM).syy!, /muuttua/);
});

test("sama uutinen kahdella osoitteella = yksi lähde", async () => {
  const e4 = ehdokas(perus(), "testi-e4");
  assert.notEqual(e4.lahteet[0].url, e4.lahteet[1].url);
  assert.equal(riippumattomat(e4.lahteet), 1);
  const v = varasto();
  await aja(v);
  const e = v.ehdotukset.find((x) => x.tarkistukset.otsikko === e4.otsikko)!;
  assert.equal(e.tila, "hylatty");
  assert.equal(e.riippumattomia, 1);
  assert.match(e.hylkays!, /Vain yksi riippumaton lähde/);
});

test("pelkkä ennakkotieto ei todista toteutumista", async () => {
  const v = varasto();
  await aja(v);
  const e = v.ehdotukset.find((x) => x.tarkistukset.otsikko === ehdokas(perus(), "testi-e6").otsikko)!;
  assert.match(e.hylkays!, /ennakkotieto/);
});

test("rajattu aihe: rikos, kuolema ja keskeneräinen politiikka jäävät automaatin ulkopuolelle", async () => {
  const v = varasto();
  await aja(v);
  const e = v.ehdotukset.find((x) => x.tarkistukset.otsikko === ehdokas(perus(), "testi-e3").otsikko)!;
  assert.equal(e.tila, "hylatty");
  assert.match(e.hylkays!, /Rajattu aihe \(rikos\)/);
  const pohja = { otsikko: "Testi", kuvaus: "Testi", lahteet: [] };
  assert.match(rajauksenSyy({ ...pohja, luokka: "kuolema" })!, /luokka/);
  assert.match(rajauksenSyy({ ...pohja, luokka: "kulttuuri", kuvaus: "Testitaiteilija kuoli eilen" })!, /kuolema/);
  assert.match(rajauksenSyy({ ...pohja, luokka: "talous", kuvaus: "Hallitusneuvottelut jatkuvat Testikaupungissa" })!, /politiikka/);
  assert.equal(rajauksenSyy({ ...pohja, luokka: "urheilu", kuvaus: "Testiseura voitti jatkoajalla" }), null);
});

// ── Lukitus ─────────────────────────────────────────────────────────────────────────────────────────────────────────

test("lukittu kohta: siihen ei tehdä ehdotuksia eikä mallikutsuja", async () => {
  const p = paiva(PVM);
  p.kysymykset[0].lukittu = true;
  const v = varasto({ kysymykset: p.kysymykset });
  const malli = new FixtureMalli(perus().mallivastaukset, perus().tarkistukset);
  const r = await aja(v, perus(), { malli });
  assert.equal(v.ehdotukset.filter((e) => e.nro === 1).length, 0);
  assert.equal(malli.kutsut.get("testi-e1-ottelu"), undefined);
  assert.equal(r.valittu, "vaihto2");
  assert.ok(((v.ajot[0].tiedot as Record<string, unknown>).ohitetut as unknown[]).length >= 1);
  // molemmat lukittu → ohitettu
  p.kysymykset[1].lukittu = true;
  const v2 = varasto({ kysymykset: p.kysymykset });
  assert.equal((await aja(v2)).tila, "ohitettu");
});

test("korvausten esto: ajo ohitetaan", async () => {
  const v = varasto({ korvaukset_estetty: true });
  const r = await aja(v);
  assert.equal(r.tila, "ohitettu");
  assert.equal(v.ehdotukset.length, 0);
});

// ── Vastausvuoto ja virheellinen vaihtoehto ─────────────────────────────────────────────────────────────────────────

test("vastausvuoto eri aloitusjärjestyksessä: vaihto hylätään vain, kun kohdistus sallii aloituksen ennen", async () => {
  const a = perus();
  a.ehdokkaat = a.ehdokkaat.filter((e) => !e.id.startsWith("testi-e1"));
  a.mallivastaukset["testi-e2-joulutori"].sisalto!.selitys = "Avajaisissa lauloi Testikuoro Kanerva, ja juontaja muisteli Matti Nykästä.";
  // Ilman kohdistusta kysymys 1 pelataan aina ensin: kysymyksen 2 selitys ei vuoda.
  assert.equal((await aja(varasto(), a)).valittu, "vaihto2");
  // Kohdistus pääjuttu → 2 sallii aloituksen kysymyksestä 2: selitys näkyy ennen kysymystä 1. (Kansi nostaa paikan 2,
  // joten vaihdon pitää päivittää pääjuttu: kannenViittausVirhe.)
  const kansi = { ...paiva(PVM).kansi!, kohdistus: { versio: 1 as const, paajuttu: 2 as const, nauha: 3 as const, laatat: [4, 5] as [4, 5] } };
  a.mallivastaukset["testi-e2-joulutori"].kansi_muutos = { paajuttu: { ...kansi.paajuttu, karki: "Testikaupungin joulutori on auki" } };
  const v = varasto({ kansi });
  const r = await aja(v, a);
  assert.equal(r.valittu, "alkuperainen");
  const arviot = (v.ajot[0].tiedot as { yhdistelmat: Array<{ yhdistelma: string; virheet: string[] }> }).yhdistelmat;
  assert.match(arviot.find((x) => x.yhdistelma === "vaihto2")!.virheet.join(), /selityksessä \(aloitus 2\)/);
});

test("vastausvuoto kannessa: ehdotuksen kansinosto paljastaa vastauksen → vaihto hylätään", async () => {
  const a = perus();
  a.mallivastaukset["testi-e1-ottelu"].kansi_muutos = { nauha: { a: "TESTISEURA AAMURUSKO VOITTI", b: "Testiliigan kärkiottelu ratkesi" } };
  const v = varasto();
  const r = await aja(v, a);
  assert.equal(r.valittu, "vaihto2");
  const arviot = (v.ajot[0].tiedot as { yhdistelmat: Array<{ yhdistelma: string; virheet: string[] }> }).yhdistelmat;
  assert.match(arviot.find((x) => x.yhdistelma === "vaihto1")!.virheet.join(), /kannen nauhassa/);
});

test("virheellinen vaihtoehto: väärä merkitty oikea, kaksi samaa tai väärä vaihtoehto = lähteiden arvo", async () => {
  const a = perus();
  a.mallivastaukset["testi-e1-ottelu"].sisalto!.oikea = 0;
  a.mallivastaukset["testi-e2-joulutori"].sisalto!.vaihtoehdot = ["Testikuoro Kanerva", "Testikuoro Kanerva", "Testikuoro Kielo", "Testikuoro Kaisla"];
  const v = varasto();
  const r = await aja(v, a);
  assert.equal(r.valittu, "alkuperainen");
  const e1 = v.ehdotukset.find((e) => e.sisalto.aihe === "Testiliiga")!;
  assert.match(e1.hylkays!, /ei vastaa lähteiden arvoa/);
  const e2 = v.ehdotukset.find((e) => e.sisalto.aihe === "Testikaupungin joulutori")!;
  assert.match(e2.hylkays!, /kaksi samaa vaihtoehtoa/);
});

test("mallitarkistus on erillinen vaihe ja voi hylätä", async () => {
  const a = perus();
  a.tarkistukset!["testi-e2-joulutori"] = { ok: false, huomiot: ["Väärä vaihtoehto voi olla myös oikein"] };
  const v = varasto();
  const r = await aja(v, a);
  assert.equal(r.valittu, "vaihto1");
  assert.match(v.ehdotukset.find((e) => e.sisalto.aihe === "Testikaupungin joulutori")!.hylkays!, /Mallitarkistus/);
});

test("aihetoisto seitsemältä päivältä hylkää ehdotuksen", async () => {
  const v = varasto();
  const edellinen = paiva("2026-12-20", { pvm: "2026-12-15" });
  edellinen.kysymykset[0].aihe = "Testiliiga";
  v.paivat.set("2026-12-15", edellinen);
  await aja(v);
  assert.match(v.ehdotukset.find((e) => e.sisalto.aihe === "Testiliiga")!.hylkays!, /oli jo 2026-12-15/);
});

// ── Aikakatkaisu, kulukatto, samanaikaiset ajot, myöhäinen uusinta, pysäytys ───────────────────────────────────────

test("aikakatkaisu: rajattu uusinta, ajo epäonnistuu siististi, päivä ennallaan", async () => {
  const a = lueAineisto(join(AINEISTO, `${PVM}_aikakatkaisu.json`));
  const malli = new FixtureMalli(a.mallivastaukset, a.tarkistukset);
  const v = varasto();
  const r = await aja(v, a, { malli });
  assert.equal(r.tila, "epaonnistui");
  assert.equal(malli.kutsut.get("testi-e1-ottelu"), 1 + KATTO.uusintoja);
  assert.match(v.ajot[0].virhe!, /mallikutsut epäonnistuivat/);
  assert.match(v.ehdotukset.find((e) => e.nro === 1 && e.hylkays?.includes("Mallivirhe"))!.hylkays!, /aikakatkaistiin/);
  paivaEnnallaan(v);
});

test("aikakatkaisu: jumittuva malli katkaistaan ajon omalla aikarajalla", async () => {
  const jumi: Malli = { nimi: null, generoi: () => new Promise(() => {}), tarkista: () => new Promise(() => {}) };
  const v = varasto();
  const r = await aja(v, perus(), { malli: jumi, katto: { aikakatkaisuMs: 20 } });
  assert.equal(r.tila, "epaonnistui");
  assert.equal(v.ajot[0].kutsuja, 2 * (1 + KATTO.uusintoja));
  paivaEnnallaan(v);
});

test("kulukatto: ajo pysähtyy ennen kattoa ylittävää kutsua", async () => {
  const a = perus();
  for (const k of Object.values(a.mallivastaukset)) k.kaytto = { syote_tokenit: 7_000, tuotos_tokenit: 1_500 }; // 0,0435 $ / kutsu, alle ARVIO_KUTSU-ylärajan
  const maksullinen = new FixtureMalli(a.mallivastaukset, a.tarkistukset, { nimi: "claude-sonnet-4-6" });
  const v = varasto();
  const ajoUsd = 0.1;
  const r = await aja(v, a, { malli: maksullinen, katto: { ajoUsd } });
  assert.equal(r.tila, "kulukatto");
  assert.ok((v.ajot[0].kutsuja ?? 0) >= 1 && (v.ajot[0].kutsuja ?? 0) < KATTO.kutsujaAjossa, `kutsuja ${v.ajot[0].kutsuja}`);
  assert.ok(v.ajot[0].hinta_usd! <= ajoUsd, `toteutunut ${v.ajot[0].hinta_usd} $ ei saa ylittää kattoa`);
  assert.equal(v.ajot[0].hintatieto_pvm, "2026-12-19");
  assert.ok(v.tapahtumat.some((t) => t.tyyppi === "pysaytys"));
  paivaEnnallaan(v);
});

test("kulukatto: pilotin katto täynnä → ajo ei ala; tuntematon malli → ei arvata", async () => {
  const v = varasto();
  v.ajot.push({ id: "x", pvm: "2026-12-18", tyyppi: "uutisajo", tila: "valmis", aineisto: "elava", alkoi: "", hinta_usd: KATTO.pilottiUsd });
  const r = await ajaUutisajo({ pvm: PVM, varasto: v, lahde: new TallennettuAineisto(perus()), malli: new FixtureMalli({}), kello: AAMU, pilotinAlku: "2026-12-01" });
  assert.equal(r.tila, "kulukatto");
  const tuntematon = new FixtureMalli(perus().mallivastaukset, perus().tarkistukset, { nimi: "tuntematon-malli" });
  const r2 = await aja(varasto(), perus(), { malli: tuntematon });
  assert.equal(r2.tila, "kulukatto");
  assert.match(r2.virhe!, /tuntematon/);
});

test("samanaikaiset ajot: vain yksi käynnissä per päivä, toinen kirjataan ohitetuksi", async () => {
  const a = perus();
  const hidas = () => new FixtureMalli(a.mallivastaukset, a.tarkistukset, { viiveMs: 20 });
  const v = varasto();
  const [x, y] = await Promise.all([aja(v, a, { malli: hidas() }), aja(v, a, { malli: hidas() })]);
  assert.deepEqual([x.tila, y.tila].sort(), ["ohitettu", "valmis"]);
  assert.equal(v.ajot.length, 2);
  assert.match(v.ajot.find((r) => r.tila === "ohitettu")!.virhe!, /Samanaikainen/);
  assert.equal(new Set(v.ehdotukset.map((e) => e.ajo_id)).size, 1);
});

test("myöhäinen ajo ja uusinta: hyväksyttyyn päivään tai sulun jälkeen ei kosketa", async () => {
  const julkaistu = varasto({ tila: "julkaistu", painos: "11111111-1111-4111-8111-111111111111" });
  const r = await aja(julkaistu);
  assert.equal(r.tila, "ohitettu");
  assert.match(r.virhe!, /painosta/);
  assert.equal(julkaistu.ehdotukset.length, 0);
  paivaEnnallaan(julkaistu, { tila: "julkaistu", painos: "11111111-1111-4111-8111-111111111111" });
  const myohaan = varasto();
  const r2 = await aja(myohaan, perus(), { kello: { nyt: () => new Date("2026-12-19T04:30:00Z") } }); // 06.30 Helsinki
  assert.equal(r2.tila, "ohitettu");
  assert.match(r2.virhe!, /Myöhäinen ajo/);
  assert.equal(myohaan.ehdotukset.length, 0);
});

test("pysäytys: kytkin pois ennen ajoa ja kesken ajon (ennen seuraavaa mallikutsua)", async () => {
  const v = varasto();
  v.kytkimet.uutisajo = false;
  const malli = new FixtureMalli(perus().mallivastaukset, perus().tarkistukset);
  assert.equal((await aja(v, perus(), { malli })).tila, "pysaytetty");
  assert.equal(malli.kutsut.size, 0);

  const v2 = varasto();
  v2.kytkinKoukku = (n) => { if (n === 3) v2.kytkimet.uutisajo = false; }; // 1 = ajon alku, 2 = 1. kutsu, 3 = 2. kutsu
  const r = await aja(v2);
  assert.equal(r.tila, "pysaytetty");
  assert.equal(v2.ajot[0].kutsuja, 1);
  assert.ok(v2.tapahtumat.some((t) => t.tyyppi === "pysaytys"));
  paivaEnnallaan(v2);
});

test("epäonnistunut uutisajo (verkkohaku katkeaa): ajo epaonnistui, päivän peli ennallaan", async () => {
  const a = lueAineisto(join(AINEISTO, `${PVM}_hakuvirhe.json`));
  const v = varasto();
  const r = await aja(v, a);
  assert.equal(r.tila, "epaonnistui");
  assert.match(r.virhe!, /Lähdehaku epäonnistui/);
  assert.equal(v.ehdotukset.length, 0);
  paivaEnnallaan(v);
});

// ── Malli ja iltavarmistus ──────────────────────────────────────────────────────────────────────────────────────────

test("AnthropicMalli on lukittu: ilman maksullisen ajon hyväksyntää mallia ei kutsuta", async () => {
  const m = new AnthropicMalli({ apiKey: "ei-oikea", maksullinenAjoHyvaksytty: false });
  // Heikki 19.12.2026 (3b): Haiku generoi, Sonnet tarkistaa erikseen.
  assert.equal(m.generointiMalli, "claude-haiku-5-5");
  assert.equal(m.tarkistusMalli, "claude-sonnet-4-6");
  assert.equal(m.nimi, "claude-haiku-5-5+claude-sonnet-4-6");
  const e = perus().ehdokkaat[0] as Ehdokas;
  await assert.rejects(m.generoi(e, { pvm: PVM, kansi: null, alkuperainen: null }, new AbortController().signal),
    (x: unknown) => x instanceof MalliVirhe && x.koodi === "lukittu");
  const tyhja = new AnthropicMalli({ apiKey: "", maksullinenAjoHyvaksytty: true });
  await assert.rejects(tyhja.tarkista(e, {}, new AbortController().signal), /ANTHROPIC_API_KEY puuttuu/);
});

test("testiaineisto on merkitty ja käyttää keksittyjä nimiä", () => {
  const a = perus();
  assert.equal(a.testiaineisto, true);
  for (const e of a.ehdokkaat) for (const l of e.lahteet) {
    assert.match(new URL(l.url).hostname, /\.invalid$/);
    assert.ok(l.kohta.length <= 300, "vain lyhyt vahvistava kohta");
  }
});

test("iltavarmistus: huomisen luonnos → varapainos_puuttuu; hyväksytty 7/7 → kunnossa", async () => {
  const ilta: Kello = { nyt: () => new Date("2026-12-18T18:00:00Z") }; // 18.12. klo 20 Helsinki
  const v = varasto();
  const r = await iltavarmistus({ varasto: v, kello: ilta });
  assert.equal(r.pvm, PVM);
  assert.equal(r.kunnossa, false);
  assert.ok(v.tapahtumat.some((t) => t.tyyppi === "varapainos_puuttuu" && t.pvm === PVM));
  const ok = paiva(PVM, { tila: "julkaistu", painos: "22222222-2222-4222-8222-222222222222" });
  ok.kysymykset.forEach((k) => (k.tila = "tarkistettu"));
  const v2 = new MuistiVarasto();
  v2.paivat.set(PVM, ok);
  const r2 = await iltavarmistus({ varasto: v2, kello: ilta });
  assert.deepEqual(r2.puutteet, []);
  assert.equal(v2.tapahtumat.length, 0);
  // vuodenvaihde: 31.12. illalla tarkistetaan 1.1.
  const r3 = await iltavarmistus({ varasto: new MuistiVarasto(), kello: { nyt: () => new Date("2026-12-31T18:00:00Z") } });
  assert.equal(r3.pvm, "2027-01-01");
});

test("uusi onnistunut ajo vanhentaa aiemman ajon avoimet ehdotukset; epäonnistunut ei", async () => {
  const v = varasto();
  await aja(v);
  const ensimmainen = v.ajot[0].id;
  await aja(v, lueAineisto(join(AINEISTO, `${PVM}_hakuvirhe.json`)));
  assert.equal(v.ehdotukset.filter((e) => e.ajo_id === ensimmainen && e.tila === "valittu").length, 2);
  await aja(v);
  assert.equal(v.ehdotukset.filter((e) => e.ajo_id === ensimmainen && e.tila === "vanhentunut").length, 2);
});

test("kuukausikatto: kuukauden kulut täynnä → ajo ei ala eikä kutsu mallia", async () => {
  const v = varasto();
  v.ajot.push({ id: "k", pvm: "2026-12-02", tyyppi: "uutisajo", tila: "valmis", aineisto: "elava", alkoi: "", hinta_usd: KATTO.kuukausiUsd });
  const a = perus();
  const maksullinen = new FixtureMalli(a.mallivastaukset, a.tarkistukset, { nimi: "claude-sonnet-4-6" });
  const r = await aja(v, a, { malli: maksullinen });
  assert.equal(r.tila, "kulukatto");
  assert.equal(maksullinen.kutsut.size, 0);
  // Edellisen kuukauden kulut eivät estä ajoa.
  const v2 = varasto();
  v2.ajot.push({ id: "m", pvm: "2026-11-30", tyyppi: "uutisajo", tila: "valmis", aineisto: "elava", alkoi: "", hinta_usd: KATTO.kuukausiUsd });
  const r2 = await aja(v2, a, { malli: new FixtureMalli(a.mallivastaukset, a.tarkistukset), katto: { pilottiUsd: 99 } });
  assert.notEqual(r2.tila, "kulukatto");
});

test("ehdokasraja: enintään yksi generointi paikkaa kohden, ylimääräiset kirjataan ohitetuiksi", async () => {
  const a = perus();
  const kaksois = { ...ehdokas(a, "testi-e1"), id: "testi-e1b-kaksois" };
  a.ehdokkaat.push(kaksois);
  a.mallivastaukset[kaksois.id] = a.mallivastaukset[ehdokas(a, "testi-e1").id];
  const malli = new FixtureMalli(a.mallivastaukset, a.tarkistukset);
  const v = varasto();
  await aja(v, a, { malli });
  const generoidut = [...malli.kutsut.keys()];
  assert.equal(generoidut.filter((id) => id.startsWith("testi-e1")).length, 1, `generoitu: ${generoidut.join(", ")}`);
  const ohitetut = (v.ajot[0].tiedot as { ohitetut: Array<{ syy: string }> }).ohitetut;
  assert.ok(ohitetut.some((o) => /generoitu jo/.test(o.syy)));
});
