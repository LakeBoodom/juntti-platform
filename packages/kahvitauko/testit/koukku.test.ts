// Uutiskoukku (Heikki 19.12.2026): uutinen on koukku, kysymys yleistiedosta, pankista tai itse tapahtumasta.
// Mallikohtaiset kulut (Haiku generoi, Sonnet tarkistaa) ja ohjelmalliset kysymykset ajossa. Keksitty aineisto, ei verkkoa.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { hinta, type Kansi, type KysymysSisalto } from "../index";
import {
  FixtureMalli, MuistiVarasto, lahdeteksti, TallennettuAineisto, ajaUutisajo, lueAineisto,
  type AineistoTiedosto, type Ehdokas, type Kello, type Malli, type VarastonPaiva, type SaaData,
} from "../toimitus";

const JUURI = join(__dirname, "../../..");
const PVM = "2026-12-19";
const AAMU: Kello = { nyt: () => new Date("2026-12-19T03:05:00Z") };
const HAIKU = "claude-haiku-5-5", SONNET = "claude-sonnet-4-6";

type Luonnokset = { p: Array<Record<string, unknown>>; k: Array<Record<string, unknown>> };
const luonnokset = JSON.parse(readFileSync(join(JUURI, "supabase/kahvitauko/testi/tuotannon_luonnokset_3pv.json"), "utf8")) as Luonnokset;

function varasto(): MuistiVarasto {
  const p = luonnokset.p.find((x) => x.pvm === PVM)!;
  const kysymykset = luonnokset.k.filter((x) => x.pvm === PVM).sort((a, b) => Number(a.nro) - Number(b.nro))
    .map((k) => ({ ...(k as unknown as KysymysSisalto), quiz_id: (k.quiz_id as string) ?? null, question_id: (k.question_id as string) ?? null, tila: k.tila as "luonnos", lukittu: false }));
  const v = new MuistiVarasto();
  v.paivat.set(PVM, { pvm: PVM, tila: "luonnos", korvaukset_estetty: false, painos: null, kansi: p.kansi as Kansi, loppi: (p.loppi as string[]) ?? [], kysymykset } as VarastonPaiva);
  return v;
}

/** Perusaineiston joulutoriehdokas (paikka 2) taustafaktoilla ja pankkikysymyksellä. */
function aineisto(): AineistoTiedosto {
  const a = lueAineisto(join(JUURI, "supabase/kahvitauko/testi/aineisto", `${PVM}_perus.json`));
  const e = a.ehdokkaat.find((x) => x.id === "testi-e2-joulutori")!;
  e.tausta = [{
    id: "f1", aihe: "Testikaupunki", vaite: "Testikaupunki tunnetaan lasinpuhalluksesta", arvo: "Lasinpuhallus",
    lahteet: [{ nimi: "Testitietosanakirja", url: "https://tietosanakirja.testi.invalid/testikaupunki" }], kohta: "Testikaupunki on tunnettu lasinpuhalluksesta.",
  }];
  e.pankki = [{
    question_id: "q-1", quiz_id: "visa-1", quiz_nimi: "Testikaupungit", kysymys: "Missä maakunnassa Testikaupunki on?",
    vaihtoehdot: ["Testimaa", "Kuvitelmamaa", "Keksintälä", "Mallimaa"], oikea: 0, selitys: "Testikaupunki on Testimaassa.", osuma: "Testikaupunki",
  }];
  a.ehdokkaat = [e];
  return a;
}

const vastaus = (valinta: { tyyppi: "koukku" | "pankki" | "uutinen"; fakta_id?: string; pankki_id?: string }, sisalto: Partial<KysymysSisalto>) => ({
  "testi-e2-joulutori": { sisalto: { aihe: "Testikaupunki", juonto: "Testikaupungin joulutori avattiin eilen", ...sisalto }, valinta, kaytto: { syote_tokenit: 3000, tuotos_tokenit: 800, malli: HAIKU } },
});
const tarkistus = { "testi-e2-joulutori": { ok: true, huomiot: [], kaytto: { syote_tokenit: 3500, tuotos_tokenit: 300, malli: SONNET } } };

/** Malli, joka raportoi generoinnin Haikulla ja tarkistuksen Sonnetilla (kuten AnthropicMalli). */
function kaksiMallia(f: FixtureMalli): Malli {
  return { nimi: `${HAIKU}+${SONNET}`, generointiMalli: HAIKU, tarkistusMalli: SONNET, generoi: f.generoi.bind(f), tarkista: f.tarkista.bind(f) };
}

async function aja(a: AineistoTiedosto, malli: Malli, v = varasto(), ohjelmalliset?: Parameters<typeof ajaUutisajo>[0]["ohjelmalliset"]) {
  const r = await ajaUutisajo({ pvm: PVM, varasto: v, lahde: new TallennettuAineisto(a), malli, kello: AAMU, ohjelmalliset });
  return { r, v };
}

test("koukku: oikea vastaus on faktan arvo, lähteeksi faktan lähde; kulut mallikohtaisesti", async () => {
  const a = aineisto();
  const f = new FixtureMalli(vastaus({ tyyppi: "koukku", fakta_id: "f1" }, {
    kysymys: "Mistä käsityöstä Testikaupunki tunnetaan?", vaihtoehdot: ["Lasinpuhallus", "Puusepäntyö", "Kankaankudonta", "Sepäntyö"], oikea: 0,
    selitys: "Testikaupunki on tunnettu lasinpuhalluksesta.",
  }), tarkistus);
  const { r, v } = await aja(a, kaksiMallia(f));
  assert.equal(r.tila, "valmis");
  const e = v.ehdotukset.find((x) => x.nro === 2)!;
  assert.equal(e.hylkays, null, String(e.hylkays));
  assert.equal(e.sisalto.lahde_url, "https://tietosanakirja.testi.invalid/testikaupunki");
  assert.equal((e.tarkistukset as Record<string, unknown>).tyyppi, "koukku");
  const ajo = v.ajot[0];
  const mallit = ajo.tiedot!.mallit as Record<string, { kutsuja: number; hinta_usd: number }>;
  assert.equal(mallit[HAIKU].kutsuja, 1);
  assert.equal(mallit[SONNET].kutsuja, 1);
  const odotettu = hinta({ malli: HAIKU, syote_tokenit: 3000, tuotos_tokenit: 800, hakuja: 0 })! + hinta({ malli: SONNET, syote_tokenit: 3500, tuotos_tokenit: 300, hakuja: 0 })!;
  assert.equal(ajo.hinta_usd, Math.round(odotettu * 10000) / 10000);
  assert.equal(mallit[HAIKU].hinta_usd, hinta({ malli: HAIKU, syote_tokenit: 3000, tuotos_tokenit: 800, hakuja: 0 }));
});

test("koukku: väärä oikea vastaus (ei faktan arvo) hylätään koodilla ennen mallitarkistusta", async () => {
  const f = new FixtureMalli(vastaus({ tyyppi: "koukku", fakta_id: "f1" }, {
    kysymys: "Mistä käsityöstä Testikaupunki tunnetaan?", vaihtoehdot: ["Lasinpuhallus", "Puusepäntyö", "Kankaankudonta", "Sepäntyö"], oikea: 1,
    selitys: "Puusepäntyö.",
  }), tarkistus);
  const { v } = await aja(aineisto(), kaksiMallia(f));
  const e = v.ehdotukset.find((x) => x.nro === 2)!;
  assert.match(String(e.hylkays), /ei vastaa lähteiden arvoa "Lasinpuhallus"/);
  assert.equal(v.ajot[0].kutsuja, 1, "tarkistusta ei kutsuta, kun koodi jo hylkäsi");
});

test("koukku: tuntematon fakta hylätään", async () => {
  const f = new FixtureMalli(vastaus({ tyyppi: "koukku", fakta_id: "keksitty" }, {
    kysymys: "Mikä?", vaihtoehdot: ["A", "B", "C", "D"], oikea: 0, selitys: "x",
  }), tarkistus);
  const { v } = await aja(aineisto(), kaksiMallia(f));
  assert.match(String(v.ehdotukset[0].hylkays), /faktaa keksitty ei ole annetussa aineistossa/);
});

test("pankki: kysymys kopioidaan pankista sellaisenaan, malli kirjoittaa vain juonnon", async () => {
  const f = new FixtureMalli(vastaus({ tyyppi: "pankki", pankki_id: "q-1" }, { kysymys: "Muutettu teksti?", vaihtoehdot: ["x", "y", "z", "w"], oikea: 3 }), tarkistus);
  const { v } = await aja(aineisto(), kaksiMallia(f));
  const e = v.ehdotukset.find((x) => x.nro === 2)!;
  assert.equal(e.hylkays, null, String(e.hylkays));
  assert.equal(e.sisalto.kysymys, "Missä maakunnassa Testikaupunki on?");
  assert.equal(e.sisalto.question_id, "q-1");
  assert.equal(e.sisalto.quiz_id, "visa-1");
  assert.equal(e.sisalto.lahde_url, "https://testikaupunki.invalid/tiedotteet/joulutori-avattu", "juonnon väite: ensisijainen uutislähde");
});

test("mallitarkistus: ajankohtaisen väitteen ja kysymyksen arviot kirjataan erikseen", async () => {
  const f = new FixtureMalli(vastaus({ tyyppi: "koukku", fakta_id: "f1" }, {
    kysymys: "Mistä käsityöstä Testikaupunki tunnetaan?", vaihtoehdot: ["Lasinpuhallus", "Puusepäntyö", "Kankaankudonta", "Sepäntyö"], oikea: 0, selitys: "Lasinpuhallus.",
  }), { "testi-e2-joulutori": { ok: false, huomiot: ["Ajankohtainen: tori avattiin toissapäivänä"], ajankohtainen: { ok: false, huomiot: ["tori avattiin toissapäivänä"] }, kysymys: { ok: true, huomiot: [] } } });
  const { v } = await aja(aineisto(), kaksiMallia(f));
  const e = v.ehdotukset[0];
  assert.equal(e.tila, "hylatty");
  const t = e.tarkistukset as Record<string, { ok: boolean }>;
  assert.equal(t.malli_ajankohtainen.ok, false);
  assert.equal(t.malli_kysymys.ok, true);
});

test("ohjelmallinen sää kytkettynä ajoon: ehdotus ilman mallikutsuja, Ilmatieteen laitos yksin riittää", async () => {
  const a = aineisto();
  a.ehdokkaat = [];
  const saa: SaaData = {
    tyyppi: "saa", havaintopvm: "2026-12-18", suure: "alin",
    asemat: [
      { asema: "A", paikkakunta: "Pakkala", arvo: -24.1 }, { asema: "B", paikkakunta: "Lauhala", arvo: -18.2 },
      { asema: "C", paikkakunta: "Suvela", arvo: -9.5 }, { asema: "D", paikkakunta: "Leutola", arvo: -4.0 }, { asema: "E", paikkakunta: "Rannikko", arvo: -2.1 },
    ],
    lahde: { nimi: "Ilmatieteen laitos", url: "https://ilmatieteenlaitos.testi.invalid/havainnot" },
  };
  const { r, v } = await aja(a, new FixtureMalli({}), varasto(), [{ nro: 1, data: saa, haettu: "2026-12-19T03:00:00Z" }]);
  assert.equal(r.tila, "valmis");
  assert.equal(v.ajot[0].kutsuja, 0);
  const e = v.ehdotukset[0];
  assert.equal(e.hylkays, null, String(e.hylkays));
  assert.equal((e.tarkistukset as Record<string, unknown>).tyyppi, "ohjelmallinen");
  assert.equal(e.sisalto.vaihtoehdot![e.sisalto.oikea!], "Pakkala");
});

test("mallille annettava aineisto ei sisällä aiheen löytäneen syötteen tietoja", () => {
  const e = aineisto().ehdokkaat[0] as Ehdokas;
  e.loydetty = { lahde: "Ylen otsikkosyöte", url: "https://yle.testi.invalid/a/1" };
  const t = lahdeteksti(e);
  assert.ok(!t.includes("yle.testi.invalid") && !t.includes("otsikkosyöte"));
  assert.ok(t.includes("Lasinpuhallus") && t.includes("q-1"));
});
