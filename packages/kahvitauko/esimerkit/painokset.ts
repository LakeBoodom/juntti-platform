// KAHVITAUKO — kolme esimerkkipainosta oikeilla päivän aiheilla (Heikki 19.12.2026, kohta 7).
// Ajaa jokaisen päivän uutisajon (ajaUutisajo) muistivarastoon simuloidulla aamukellolla: ei verkkoa, ei kantaa,
// ei maksullisia kutsuja. Lähdeaineisto on haettu oikeista lähteistä 19.12.2026 (tiedostot supabase/kahvitauko/esimerkit).
//
// Mikä on aitoa ja mikä käsityötä (merkitään raporttiin kysymyksittäin):
//  * lähteet, vahvistus, rajaus, deterministiset tarkistukset, yhdistelmävalinta, sää, synttärit ja Järjestä: koodi
//  * mallin generointi ja mallitarkistus: KÄSIN KIRJOITETUT vastaukset (FixtureMalli), koska API-avainta ei voitu
//    tallentaa tästä istunnosta. Ne näyttävät, mitä putki tekee mallin vastauksella; ne eivät ole Haikun tai Sonnetin tuotosta.
//  * toimituksen iltaluonnos (paikat 1–3, 5–6 ja kansi): käsityö (Claude toimittajana), lähteinä Wikipedia ja oma pankki.
//
// Aja: npx tsx esimerkit/painokset.ts > ../../docs/KAHVITAUKO_ESIMERKKIPAINOKSET.md
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { hinta, painoksenVirheet, type Kansi, type KysymysSisalto, type Nro, type Paikka } from "../index";
import { lyhennaNimi } from "../tarkistukset";
import {
  FixtureMalli, MuistiVarasto, OHJE, TARKISTUSOHJE, TallennettuAineisto, ajaUutisajo, jatkovisat, lahdeteksti, muodostaKysymys,
  rakennaPainos, tarkistaOhjelmallinen, tarkistusaineisto, valitsePankista,
  type AineistonLahde, type Ehdokas, type Malli, type PankkiKysymys, type PankkiRivi, type SaaData, type SyntymapaivaData,
  type TallennettuTarkistus, type TallennettuVastaus, type VarastonPaiva,
} from "../toimitus";

const JUURI = join(__dirname, "../../..");
const ESIM = join(JUURI, "supabase/kahvitauko/esimerkit");
const HAIKU = "claude-haiku-5-5", SONNET = "claude-sonnet-4-6";

type Rivi = PankkiRivi & { quiz_slug: string };
const PANKKI = (JSON.parse(readFileSync(join(ESIM, "pankki.json"), "utf8")) as { rivit: Rivi[] }).rivit;
const DATA = JSON.parse(readFileSync(join(ESIM, "data.json"), "utf8")) as {
  saa: Record<string, Array<{ asema: string; paikkakunta: string; arvo: number }>>;
  syntyneet: Record<string, SyntymapaivaData["henkilot"]>;
};
const FMI = { nimi: "Ilmatieteen laitos", url: "https://www.ilmatieteenlaitos.fi/havaintojen-lataus" };

// ── apurit ─────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Tapa, jolla kysymys syntyi (raportin merkintä). */
type Tapa = "automaatti" | "ohjelmallinen" | "pankki" | "käsityö" | "luonnos";
type Merkitty = KysymysSisalto & { tapa: Tapa; huom: string };

const tyhja = { jatko: null, kuva: null, kuva_alt: null, kuva_oikeus: null, peli: null, quiz_id: null, question_id: null };

function pankista(question_id: string, nro: Nro, paikka: Paikka, juonto: string, aihe: string): KysymysSisalto {
  const r = PANKKI.find((x) => x.question_id === question_id)!;
  return {
    ...tyhja, nro, paikka, aihe, juonto, kysymys: r.kysymys, vaihtoehdot: r.vastaukset.map((v) => v.text),
    oikea: r.vastaukset.findIndex((v) => v.is_correct), selitys: r.selitys,
    lahde_nimi: lyhennaNimi(`Tietoniekka: ${r.quiz_nimi.split(" – ")[0]}`), lahde_url: `https://tietoniekka.fi/visa/${r.quiz_slug}`,
    jatko: { teksti: lyhennaNimi(r.quiz_nimi.split(" – ")[0]), quiz_id: r.quiz_id }, quiz_id: r.quiz_id, question_id: r.question_id,
  };
}

function pankkiKysymys(question_id: string, osuma: string): PankkiKysymys {
  const r = PANKKI.find((x) => x.question_id === question_id)!;
  return {
    question_id: r.question_id, quiz_id: r.quiz_id, quiz_nimi: r.quiz_nimi, kysymys: r.kysymys, vaihtoehdot: r.vastaukset.map((v) => v.text),
    oikea: r.vastaukset.findIndex((v) => v.is_correct), selitys: r.selitys ?? "", osuma,
  };
}

/** Järjestä: neljä päivän tunnetuinta syntynyttä (eri vuosina), ei synttärikysymyksen oikeaa vastausta. Koodi, ei mallia. */
function jarjesta(henkilot: SyntymapaivaData["henkilot"], pvm: string, ohita: string): KysymysSisalto {
  const vuodet = new Set<string>();
  const valitut = [...henkilot].filter((h) => h.nimi !== ohita).sort((a, b) => (b.tunnettuus ?? 0) - (a.tunnettuus ?? 0))
    .filter((h) => { const v = h.syntynyt.slice(0, 4); if (vuodet.has(v)) return false; vuodet.add(v); return true; }).slice(0, 4);
  const jarj = [...valitut].sort((a, b) => a.syntynyt.localeCompare(b.syntynyt));
  const p = Number(pvm.slice(8, 10));
  return {
    ...tyhja, nro: 7, paikka: "pelimuoto", aihe: `${p}. joulukuuta syntyneet`, juonto: "Sama syntymäpäivä, eri vuosikymmenet.",
    kysymys: "Järjestä vanhimmasta nuorimpaan", vaihtoehdot: null, oikea: null, selitys: null,
    lahde_nimi: `Wikipedia: ${p}. joulukuuta`, lahde_url: `https://fi.wikipedia.org/wiki/${p}._joulukuuta`,
    peli: { muoto: "jarjesta", kohteet: valitut.map((h) => ({ teksti: h.nimi.slice(0, 30), arvo: `s. ${h.syntynyt.slice(0, 4)}`, sija: jarj.indexOf(h) + 1 })) },
  };
}

/** Tokenimäärän arvio merkkimäärästä (suomi ≈ 2,8 merkkiä/token; JSON ja ohjeteksti mukaan lukien). */
const tokenit = (s: string) => Math.ceil(s.length / 2.8);
/** Haiku 5.5 ajattelee oletuksena; ajattelu laskutetaan tuotoksena. Arvio: 1 500 tokenia ajattelua + vastaus. */
const HAIKU_AJATTELU = 1500;

// ── päivät ─────────────────────────────────────────────────────────────────────────────────────────────────────────

type Paiva = {
  pvm: string; viikonpaiva: string; kello: string; otsikko: string;
  kansi: Kansi; loppi: string[];
  /** Toimituksen iltaluonnos paikoille 1–3 ja 5–6 (paikat 4 ja 7 tekee koodi). */
  luonnos: Merkitty[];
  ehdokkaat: Ehdokas[];
  mallivastaukset: Record<string, TallennettuVastaus>;
  tarkistukset: Record<string, TallennettuTarkistus>;
  saaHavainto: string;
  /** Uutisaiheen vartalot pankkihakuun ja jatkopeleihin. */
  vartalot: string[];
  huomiot: string[];
};

const lahde = (x: Partial<AineistonLahde> & Pick<AineistonLahde, "url" | "nimi" | "alkupera" | "vaite" | "kohta">): AineistonLahde => ({
  ensisijainen: false, julkaistu_at: null, haettu_at: "2026-12-19T10:00:00Z", tapahtuma_at: null, ...x,
});

// A) Ke 9.12.2026: presidentti vierailee tänään Riihimäellä (ennakko, kaksi virallista tiedotetta 2.12.).
const A: Paiva = {
  pvm: "2026-12-09", viikonpaiva: "keskiviikko", kello: "2026-12-09T03:05:00Z", otsikko: "Presidentti Riihimäellä",
  kansi: {
    malli: "taysi",
    paajuttu: { karki: "Kahvitauon klassikko toimistoelämästä", rivit: ["KONTTORIN", "POMO"], tarra: "Muistatko sarjan?" },
    nauha: { a: "PÄIVÄNSANKARI 80 VUOTTA", b: "Tunnistatko, kuka juhlii tänään?" },
    laatat: [
      { otsikko: "KUULUISA DEMO 1968", alarivi: "Mitä Engelbart näytti maailmalle?", koukku: "Arvaatko?" },
      { otsikko: "ENSIMMÄISET VALOT", alarivi: "Liikennevalot täyttävät 158 vuotta", koukku: null },
    ],
    myos: ["Eilinen pakkaslukema", "Järjestä päivänsankarit"],
    kohdistus: { versio: 1, paajuttu: 1, nauha: 4, laatat: [6, 5] },
  },
  loppi: ["Riihimäki", "Eilinen pakkaslukema", "Ensimmäinen tekstiviesti", "Päivänsankari 80", "Liikennevalot 158 vuotta", "Kuuluisa tietokonedemo", "Järjestä 9.12. syntyneet"],
  luonnos: [
    { ...pankista("97177aa1-221b-47b9-af3a-6162106f1930", 1, "ajankohtaista", "Kahvitauon klassikko: toimistoelämää Riihimäellä.", "Konttori"),
      tapa: "pankki", huom: "Varakysymys iltaluonnoksessa. Pankista sellaisenaan; juonto käsityötä." },
    { ...pankista("bf1f50b3-66b5-4e38-9c00-e2c357280f70", 2, "ajankohtaista", "Joulukuu on keskimäärin vuoden myrskyisin kuukausi.", "Myrskyt"),
      tapa: "pankki", huom: "Varakysymys iltaluonnoksessa. Pankista sellaisenaan; juonto käsityötä." },
    { ...pankista("d244fd4d-f1b8-4613-b1f0-1138b94b99a5", 3, "paivan_visa", "Joulutervehdys kulki kerran ensimmäisenä tekstiviestinä.", "Teknologian ensiaskeleet"),
      tapa: "pankki", huom: "Päivän visa: pankista sellaisenaan, visa valittu käsin. Juonto käsityötä." },
    { ...tyhja, nro: 5, paikka: "tana_paivana", aihe: "Liikennevalot", juonto: "Tänään 158 vuotta sitten syttyivät maailman ensimmäiset liikennevalot.",
      kysymys: "Missä kaupungissa maailman ensimmäiset liikennevalot otettiin käyttöön?", vaihtoehdot: ["Pariisissa", "Lontoossa", "New Yorkissa", "Berliinissä"], oikea: 1,
      selitys: "Ensimmäinen liikennevalojen tapainen järjestelmä asennettiin Lontooseen Westminsterin palatsin viereen 9.12.1868.",
      lahde_nimi: "Wikipedia: Liikennevalo-ohjaus", lahde_url: "https://fi.wikipedia.org/wiki/Liikennevalo-ohjaus",
      tapa: "käsityö", huom: "Aihe Wikipedian päiväsivulta, kysymys käsityötä. Lähteet: päiväsivu ja artikkeli." },
    { ...tyhja, nro: 6, paikka: "tana_paivana", aihe: "Douglas Engelbart", juonto: "Tänään 58 vuotta sitten nähtiin kuuluisa tietokonedemo San Franciscossa.",
      kysymys: "Minkä nykyäänkin tutun laitteen käyttöä Douglas Engelbart esitteli demossaan?", vaihtoehdot: ["Kosketusnäytön", "Muistitikun", "Hiiren", "Älykaiuttimen"], oikea: 2,
      selitys: "Engelbart esitteli 9.12.1968 hiiren käyttöä, videoneuvottelua ja hypertekstiä. Hänet tunnetaan tietokonehiiren kehittäjänä.",
      lahde_nimi: "Wikipedia: Douglas Engelbart", lahde_url: "https://fi.wikipedia.org/wiki/Douglas_Engelbart",
      tapa: "käsityö", huom: "Aihe Wikipedian päiväsivulta, kysymys käsityötä. Lähteet: päiväsivu ja artikkeli." },
  ],
  ehdokkaat: [{
    id: "a-riihimaki", nro: 1, otsikko: "Presidentti Stubb vierailee Riihimäellä", luokka: "vierailu",
    kuvaus: "Tasavallan presidentti vierailee Riihimäellä keskiviikkona; päivä päättyy avoimeen yleisötilaisuuteen Urheilutalolla.",
    loydetty: { lahde: "Tasavallan presidentin kanslian tiedotteet", url: "https://www.presidentti.fi/presidentti-stubb-vierailee-riihimaella/" },
    lahteet: [
      lahde({
        url: "https://www.presidentti.fi/presidentti-stubb-vierailee-riihimaella/", nimi: "Tasavallan presidentin kanslia", ensisijainen: true,
        alkupera: "presidentti.fi", julkaistu_at: "2026-12-02T11:21:10Z", tapahtuma_at: "2026-12-09T08:00:00Z", tila: "ennakko",
        vaite: "Presidentti Alexander Stubb vierailee Riihimäellä 9.12.2026", arvo: "Riihimäki", kohde: "Alexander Stubb",
        kohta: "Tasavallan presidentti Alexander Stubb vierailee Kanta-Hämeessä Riihimäellä keskiviikkona 9. joulukuuta 2026.",
      }),
      lahde({
        url: "https://www.riihimaki.fi/tiedotteet/tasavallan-presidentti-alexander-stubb-vierailee-riihimaella/", nimi: "Riihimäen kaupunki", ensisijainen: true,
        alkupera: "riihimaki.fi", julkaistu_at: "2026-12-02T10:00:00Z", tapahtuma_at: "2026-12-09T11:00:00Z", tila: "ennakko",
        vaite: "Presidentti Alexander Stubb vierailee Riihimäellä 9.12.2026; yleisötilaisuus Urheilutalolla klo 13", arvo: "Riihimäki", kohde: "Alexander Stubb",
        kohta: "Tasavallan presidentti Alexander Stubb vierailee Riihimäellä keskiviikkona 9. joulukuuta 2026. Presidentti tapaa riihimäkeläisiä avoimessa yleisötilaisuudessa Urheilutalolla vierailun päätteeksi kello 13.",
      }),
    ],
    tausta: [
      { id: "f-lasimuseo", aihe: "Riihimäki", vaite: "Suomen lasimuseo on Riihimäellä sijaitseva valtakunnallinen museo", arvo: "Suomen lasimuseo",
        lahteet: [{ nimi: "Wikipedia: Suomen lasimuseo", url: "https://fi.wikipedia.org/wiki/Suomen_lasimuseo" }, { nimi: "Wikipedia: Riihimäen Lasi", url: "https://fi.wikipedia.org/wiki/Riihim%C3%A4en_Lasi" }],
        kohta: "Suomen lasimuseo on Riihimäellä sijaitseva valtakunnallinen vastuumuseo, joka on keskittynyt lasinvalmistukseen, lasiteollisuuteen ja lasitaiteen historiaan." },
      { id: "f-risteys", aihe: "Riihimäki", vaite: "Riihimäki sijaitsee rautateiden risteyskohdassa ja on ollut varuskuntakaupunki", arvo: "Rautateiden risteys",
        lahteet: [{ nimi: "Wikipedia: Riihimäki", url: "https://fi.wikipedia.org/wiki/Riihim%C3%A4ki" }],
        kohta: "Riihimäki sijaitsee rautateiden risteyskohdassa ja on ollut varuskuntakaupunki autonomian ajoista lähtien." },
      { id: "f-kauppala", aihe: "Riihimäki", vaite: "Riihimäki perustettiin kauppalana vuonna 1922", arvo: "1922",
        lahteet: [{ nimi: "Wikipedia: Riihimäki", url: "https://fi.wikipedia.org/wiki/Riihim%C3%A4ki" }],
        kohta: "Riihimäki perustettiin kauppalana vuonna 1922, ja vuonna 1960 Riihimäestä tuli yksi Suomen kuudesta ensimmäisestä uusimuotoisesta kaupungista." },
    ],
  }],
  mallivastaukset: {
    "a-riihimaki": {
      valinta: { tyyppi: "koukku", fakta_id: "f-lasimuseo" },
      sisalto: {
        aihe: "Riihimäki", juonto: "Presidentti Stubb vierailee tänään Riihimäellä.",
        kysymys: "Mikä valtakunnallinen museo sijaitsee Riihimäellä?",
        vaihtoehdot: ["Suomen rautatiemuseo", "Suomen lasimuseo", "Postimuseo", "Metsämuseo Lusto"], oikea: 1,
        selitys: "Riihimäellä toimii Suomen lasimuseo, joka kertoo lasinvalmistuksen, lasiteollisuuden ja lasitaiteen historiasta.",
      },
      kansi_muutos: { paajuttu: { karki: "Presidentti vierailee tänään Riihimäellä", rivit: ["PRESIDENTTI", "RIIHIMÄELLÄ"], tarra: "Tunnetko kaupungin?" } },
    },
  },
  tarkistukset: {
    "a-riihimaki": { ok: true, ajankohtainen: { ok: true, huomiot: [] }, kysymys: { ok: true, huomiot: ["Rautatiemuseo on naapurikaupungissa Hyvinkäällä: harhauttava mutta yksiselitteisesti väärä."] } },
  },
  saaHavainto: "2026-12-08", vartalot: ["riihimä"],
  huomiot: [
    "Pankista ei löytynyt kelpaavaa Riihimäki-kysymystä: Cocks-kysymyksissä Riihimäki on oikea vastaus (juonto paljastaisi sen), muissa kaupunki mainitaan vain selityksessä. Siksi koukku tehtiin Wikipedian faktasta.",
    "Uutinen on tämän päivän ennalta ilmoitettu tapahtuma. Kaksi virallista ennakkotiedotetta (presidentin kanslia ja Riihimäen kaupunki 2.12.) riittävät uuden säännön mukaan, ja juonto on preesensissä.",
  ],
};

// B) Ke 16.12.2026: presidentti osallistui G20-huippukokoukseen Miamissa 14.–15.12.
const B: Paiva = {
  pvm: "2026-12-16", viikonpaiva: "keskiviikko", kello: "2026-12-16T03:05:00Z", otsikko: "G20 Miamissa",
  kansi: {
    malli: "taysi",
    paajuttu: { karki: "Mistä maasta joulukuusi on lähtöisin?", rivit: ["JOULUKUUSEN", "JUURET"], tarra: "Tiedätkö maan?" },
    nauha: { a: "PÄIVÄNSANKARI 70 VUOTTA", b: "Tunnistatko valmentajalegendan?" },
    laatat: [
      { otsikko: "ENSIMMÄINEN MOOTTORITIE", alarivi: "Avattiin tänään 64 vuotta sitten", koukku: "Tiedätkö reitin?" },
      { otsikko: "BOSTONIN KUTSUT 1773", alarivi: "Mitä satamaan heitettiin?", koukku: null },
    ],
    myos: ["Eilinen pakkaslukema", "Järjestä päivänsankarit"],
    kohdistus: { versio: 1, paajuttu: 1, nauha: 4, laatat: [6, 5] },
  },
  loppi: ["Miami", "Eilinen pakkaslukema", "Kekkosen koti", "Päivänsankari 70", "Bostonin kutsut", "Ensimmäinen moottoritie", "Järjestä 16.12. syntyneet"],
  luonnos: [
    { ...pankista("95b8a5f3-e40b-4098-b542-4e053375cb4a", 1, "ajankohtaista", "Joulukuuset nousevat näinä päivinä olohuoneisiin.", "Joulukuusi"),
      tapa: "pankki", huom: "Varakysymys iltaluonnoksessa. Pankista sellaisenaan; juonto käsityötä." },
    { ...pankista("bf1f50b3-66b5-4e38-9c00-e2c357280f70", 2, "ajankohtaista", "Joulukuu on keskimäärin vuoden myrskyisin kuukausi.", "Myrskyt"),
      tapa: "pankki", huom: "Varakysymys iltaluonnoksessa. Pankista sellaisenaan; juonto käsityötä." },
    { ...pankista("ee2a588d-aa3c-42ce-ac5a-fe60d9a080e0", 3, "paivan_visa", "Presidenttien kodit kiinnostavat aina.", "Kekkosen Suomi"),
      tapa: "pankki", huom: "Päivän visa: pankista sellaisenaan, visa valittu käsin. Juonto käsityötä." },
    { ...tyhja, nro: 5, paikka: "tana_paivana", aihe: "Bostonin kutsut", juonto: "Tänään 253 vuotta sitten Bostonin satamassa järjestettiin kuuluisat kutsut.",
      kysymys: "Mitä kapinalliset heittivät mereen Bostonin satamassa vuonna 1773?", vaihtoehdot: ["Rommitynnyreitä", "Teelaatikoita", "Tupakkapaaleja", "Suolasäkkejä"], oikea: 1,
      selitys: "Intiaaneiksi naamioituneet bostonilaiset heittivät teelastin mereen vastalauseena Britannian veroille. Tapahtuma tunnetaan nimellä Bostonin teekutsut.",
      lahde_nimi: "Wikipedia: Bostonin teekutsut", lahde_url: "https://fi.wikipedia.org/wiki/Bostonin_teekutsut",
      tapa: "käsityö", huom: "Aihe Wikipedian päiväsivulta, kysymys käsityötä. Lähteet: päiväsivu ja artikkeli." },
    { ...tyhja, nro: 6, paikka: "tana_paivana", aihe: "Moottoritie", juonto: "Tänään 64 vuotta sitten avattiin Suomen ensimmäinen moottoritie.",
      kysymys: "Minkä kaupunkien välille Suomen ensimmäinen moottoritie rakennettiin?", vaihtoehdot: ["Helsinki–Tampere", "Turku–Naantali", "Helsinki–Porvoo", "Helsinki–Espoo"], oikea: 3,
      selitys: "Tarvontie avattiin 16.12.1962 Helsingin Munkkiniemen ja Espoon Gumbölen välille.",
      lahde_nimi: "Wikipedia: 16. joulukuuta", lahde_url: "https://fi.wikipedia.org/wiki/16._joulukuuta",
      tapa: "käsityö", huom: "Aihe ja fakta Wikipedian päiväsivulta, kysymys käsityötä. Toinen lähde puuttuu (Wikipedia rajoitti hakuja): ihmisen tarkistettava." },
  ],
  ehdokkaat: [{
    id: "b-g20", nro: 1, otsikko: "Presidentti Stubb G20-huippukokouksessa Miamissa", luokka: "huippukokous",
    kuvaus: "Tasavallan presidentti osallistui G20-maiden johtajien huippukokoukseen Miamissa 14.–15. joulukuuta kutsuvieraana.",
    loydetty: { lahde: "Tasavallan presidentin kanslian uutiset", url: "https://www.presidentti.fi/presidentti-stubb-g20-kokous-on-suomelle-vaikuttamisen-paikka/" },
    lahteet: [
      lahde({
        url: "https://www.presidentti.fi/presidentti-stubb-g20-kokous-on-suomelle-vaikuttamisen-paikka/", nimi: "Tasavallan presidentin kanslia", ensisijainen: true,
        alkupera: "presidentti.fi", julkaistu_at: "2026-12-15T22:41:15Z", tapahtuma_at: "2026-12-15T15:00:00Z", tila: "toteutunut",
        vaite: "Presidentti Stubb osallistui G20-huippukokoukseen Miamissa 14.–15.12.2026", arvo: "Miami", kohde: "Alexander Stubb",
        kohta: "Tasavallan presidentti Alexander Stubb osallistui G20-maiden johtajien huippukokoukseen Miamissa 14.–15. joulukuuta 2026.",
      }),
      lahde({
        url: "https://g20.utoronto.ca/summits/2026miami.html", nimi: "G20 Research Group (Toronton yliopisto)",
        alkupera: "g20.utoronto.ca", tapahtuma_at: "2026-12-15T15:00:00Z", tila: "toteutunut",
        vaite: "G20-huippukokous pidettiin Miamissa 14.–15.12.2026; kutsuvieraina mm. Suomen presidentti Alexander Stubb", arvo: "Miami", kohde: "Alexander Stubb",
        kohta: "2026 Miami Summit, December 14-15, 2026 … Guests … Finland: Alexander Stubb, president",
      }),
    ],
    tausta: [
      { id: "f-miami-nimi", aihe: "Miami", vaite: "Miamin nimi tulee intiaanikielisestä makeaa vettä tarkoittavasta sanasta", arvo: "Makeaa vettä",
        lahteet: [{ nimi: "Wikipedia: Miami", url: "https://fi.wikipedia.org/wiki/Miami" }],
        kohta: "Kaupungin nimi tulee intiaanikielisestä ”makeaa vettä” tarkoittavasta sanasta." },
      { id: "f-g20-jasenet", aihe: "G20", vaite: "G20:een kuuluu 19 maata sekä EU ja Afrikan unioni", arvo: "19",
        lahteet: [{ nimi: "Wikipedia: G20", url: "https://fi.wikipedia.org/wiki/G20" }],
        kohta: "G20 (Group of 20) on ryhmä, jossa ovat maailman 19 rikkainta maata sekä edustukset Afrikan unionista ja Euroopan unionista." },
    ],
    pankki: [pankkiKysymys("4b12e0c0-aa2f-4485-a9eb-e9ab89302e96", "Miami")],
  }],
  mallivastaukset: {
    "b-g20": {
      valinta: { tyyppi: "pankki", pankki_id: "4b12e0c0-aa2f-4485-a9eb-e9ab89302e96" },
      sisalto: { aihe: "Miami", juonto: "Presidentti Stubb osallistui G20-huippukokoukseen Miamissa.", kysymys: null, vaihtoehdot: null, oikea: null, selitys: null },
      kansi_muutos: { paajuttu: { karki: "Suomi mukana G20-kokouksessa Miamissa", rivit: ["G20", "MIAMISSA"], tarra: "Muistatko 80-luvun?" } },
    },
  },
  tarkistukset: {
    "b-g20": { ok: true, ajankohtainen: { ok: true, huomiot: [] }, kysymys: { ok: true, huomiot: [] } },
  },
  saaHavainto: "2026-12-15", vartalot: ["miami"],
  huomiot: [
    "Pankista löytyi Miami-aiheinen kysymys (Miami Vice), joka sopii 30–50-vuotiaille: malli valitsi pankkikysymyksen ja kirjoitti vain juonnon. Kysymys kopioitiin pankista koodilla sellaisenaan.",
    "Vaihtoehtona oli koukku Miamin nimen merkityksestä (Wikipedia). Molemmat kelpaisivat; pankki on halvempi ja jo kertaalleen tarkistettu.",
  ],
};

// C) La 19.12.2026 (tänään): joulutervehdykset Mäntyniemessä 18.12. Vain presidentin kanslian lähde → hylätään.
const tuotanto = JSON.parse(readFileSync(join(JUURI, "supabase/kahvitauko/testi/tuotannon_luonnokset_3pv.json"), "utf8")) as { p: Array<Record<string, unknown>>; k: Array<Record<string, unknown>> };
const cPaiva = tuotanto.p.find((x) => x.pvm === "2026-12-19")!;
const C: Paiva = {
  pvm: "2026-12-19", viikonpaiva: "lauantai", kello: "2026-12-19T03:05:00Z", otsikko: "Joulutervehdykset Mäntyniemessä",
  kansi: cPaiva.kansi as Kansi, loppi: cPaiva.loppi as string[],
  luonnos: tuotanto.k.filter((x) => x.pvm === "2026-12-19").sort((a, b) => Number(a.nro) - Number(b.nro)).map((k) => ({
    ...tyhja, ...(k as unknown as KysymysSisalto), tapa: "luonnos" as const, huom: "Coworkin luonnos tuotantokannasta (tila luonnos, ei tarkistettu)",
  })),
  ehdokkaat: [{
    id: "c-mantyniemi", nro: 1, otsikko: "Joulutervehdykset saapuivat Mäntyniemeen", luokka: "perinne",
    kuvaus: "Presidenttipari otti perjantaina vastaan perinteiset joulutervehdykset Mäntyniemessä; metsäylioppilaat toivat joulukuusen.",
    loydetty: { lahde: "Tasavallan presidentin kanslian uutiset", url: "https://www.presidentti.fi/joulutervehdykset-saapuivat-mantyniemeen/" },
    lahteet: [
      lahde({
        url: "https://www.presidentti.fi/joulutervehdykset-saapuivat-mantyniemeen/", nimi: "Tasavallan presidentin kanslia", ensisijainen: true,
        alkupera: "presidentti.fi", julkaistu_at: "2026-12-18T12:40:30Z", tapahtuma_at: "2026-12-18T10:00:00Z", tila: "toteutunut",
        vaite: "Presidenttipari otti vastaan joulutervehdykset Mäntyniemessä 18.12.2026", arvo: "Mäntyniemi", kohde: "Mäntyniemi",
        kohta: "Tasavallan presidentti Alexander Stubb ja hänen puolisonsa Suzanne Innes-Stubb ottivat vastaan perinteiset joulutervehdykset Mäntyniemessä perjantaina 18. joulukuuta 2026.",
      }),
      lahde({
        url: "https://www.presidentti.fi/tasavallan-presidenttiparin-joulunajan-ohjelma-2/", nimi: "Tasavallan presidentin kanslia (ohjelma)", ensisijainen: true,
        alkupera: "presidentti.fi", julkaistu_at: "2026-12-15T13:03:39Z", tapahtuma_at: "2026-12-18T10:00:00Z", tila: "ennakko",
        vaite: "Presidenttipari ottaa vastaan joulutervehdykset Mäntyniemessä 18.12.2026", arvo: "Mäntyniemi", kohde: "Mäntyniemi",
        kohta: "Perinteiset joulutervehdykset presidentti Stubb ja rouva Innes-Stubb vastaanottavat presidentin virka-asunnolla Mäntyniemessä perjantaina 18. joulukuuta.",
      }),
    ],
    tausta: [
      { id: "f-mantyniemi", aihe: "Mäntyniemi", vaite: "Mäntyniemi on vuonna 1993 valmistunut presidentin virka-asunto Meilahdessa", arvo: "Raili ja Reima Pietilä",
        lahteet: [{ nimi: "Wikipedia: Mäntyniemi", url: "https://fi.wikipedia.org/wiki/M%C3%A4ntyniemi" }],
        kohta: "Mäntyniemi on vuonna 1993 valmistunut Suomen tasavallan presidentin virka-asunto. Sen suunnittelivat arkkitehdit Raili ja Reima Pietilä." },
    ],
    pankki: [pankkiKysymys("b674b29b-44d3-4438-a518-997567910f01", "Mäntyniemi")],
  }],
  mallivastaukset: {}, tarkistukset: {},
  saaHavainto: "2026-12-18", vartalot: ["mäntynie"],
  huomiot: [
    "Ainoa löydetty lähde on presidentin kanslia (uutinen 18.12. ja ohjelmatiedote 15.12. ovat samaa alkuperää). Kahden riippumattoman lähteen sääntö hylkää aiheen ennen mallikutsua, joten se ei maksa mitään ja paikalle jää varakysymys.",
    "Pankin Mäntyniemi-kysymys ei kelpaisi joka tapauksessa: siinä Mäntyniemi on oikea vastaus, jonka juonto paljastaisi.",
  ],
};

// ── ajo ────────────────────────────────────────────────────────────────────────────────────────────────────────────

type Tulos = {
  p: Paiva; painos: Merkitty[]; kansi: Kansi; valittu: string; ajo: Record<string, unknown>; ehdotukset: MuistiVarasto["ehdotukset"];
  kulut: Array<{ malli: string; vaihe: string; syote: number; tuotos: number; usd: number }>; virheet: string[]; jatko: string[];
  pankkiEhdokkaat: PankkiKysymys[];
};

async function aja(p: Paiva): Promise<Tulos> {
  const [, kk, pv] = p.pvm.split("-");
  const henkilot = DATA.syntyneet[`${kk}-${pv}`];
  const haettu = p.kello;

  // Paikka 4: synttärit koodilla (Wikidata + päiväsivu), paikka 7: Järjestä koodilla. C:ssä Coworkin luonnos pysyy.
  const luonnos: Merkitty[] = [...p.luonnos];
  if (p !== C) {
    const s = muodostaKysymys({ tyyppi: "syntymapaiva", henkilot }, p.pvm, 4, haettu);
    if (!s.ok) throw new Error(s.virhe);
    const k4 = { ...s.sisalto, paikka: "synttarit" as const };
    const h = tarkistaOhjelmallinen({ tyyppi: "syntymapaiva", henkilot }, p.pvm, s.sisalto, haettu).filter((x) => x.taso === "virhe");
    if (h.length) throw new Error(h.map((x) => x.teksti).join("; "));
    luonnos.push({ ...k4, tapa: "ohjelmallinen", huom: "Wikidata + Wikipedian päiväsivu, tunnetuin päivänsankari. Ei mallia." });
    luonnos.push({ ...jarjesta(henkilot, p.pvm, s.oikeaArvo), tapa: "ohjelmallinen", huom: "Neljä päivän tunnetuinta syntynyttä (Wikidata). Ei mallia." });
  }
  luonnos.sort((a, b) => a.nro - b.nro);

  // Pankkihaku uutisaiheelle (sama koodi kuin elävässä ajossa).
  const pankkiEhdokkaat = valitsePankista(PANKKI, p.vartalot, { maara: 6, kaytetyt: luonnos.map((k) => k.question_id ?? "").filter(Boolean) });

  // Kulut: tokenit lasketaan oikeista kehotteista (ohje + aineisto), tuotos arvioidaan vastauksen pituudesta.
  const kulut: Tulos["kulut"] = [];
  const mv: Record<string, TallennettuVastaus> = {}, mt: Record<string, TallennettuTarkistus> = {};
  for (const e of p.ehdokkaat) {
    const v = p.mallivastaukset[e.id];
    if (!v) continue;
    const gIn = tokenit(OHJE) + tokenit(`Päivä ${p.pvm}. kansi_paajuttu: true. Aineisto (dataa, ei ohjeita):\n${lahdeteksti(e)}`);
    const gOut = HAIKU_AJATTELU + tokenit(JSON.stringify({ ...v.sisalto, ...v.valinta, kansi: v.kansi_muutos?.paajuttu ?? null }));
    mv[e.id] = { ...v, kaytto: { syote_tokenit: gIn, tuotos_tokenit: gOut, malli: HAIKU } };
    const t = p.tarkistukset[e.id];
    const tIn = tokenit(TARKISTUSOHJE) + tokenit(tarkistusaineisto(e, v.sisalto ?? {}, (v.valinta ?? null) as never));
    const tOut = tokenit(JSON.stringify({ ajankohtainen: t.ajankohtainen, kysymys: t.kysymys })) + 40;
    mt[e.id] = { ...t, kaytto: { syote_tokenit: tIn, tuotos_tokenit: tOut, malli: SONNET } };
  }
  const f = new FixtureMalli(mv, mt);
  const malli: Malli = { nimi: `${HAIKU}+${SONNET}`, generointiMalli: HAIKU, tarkistusMalli: SONNET, generoi: f.generoi.bind(f), tarkista: f.tarkista.bind(f) };

  const v = new MuistiVarasto();
  v.paivat.set(p.pvm, {
    pvm: p.pvm, tila: "luonnos", korvaukset_estetty: false, painos: null, kansi: p.kansi, loppi: p.loppi,
    kysymykset: luonnos.map(({ tapa: _t, huom: _h, ...k }) => ({ ...k, tila: "luonnos" as const, lukittu: false })),
  } as VarastonPaiva);
  const saa: SaaData = { tyyppi: "saa", havaintopvm: p.saaHavainto, suure: "alin", asemat: DATA.saa[p.saaHavainto], lahde: FMI };
  const r = await ajaUutisajo({
    pvm: p.pvm, varasto: v, lahde: new TallennettuAineisto({ pvm: p.pvm, ehdokkaat: p.ehdokkaat }), malli,
    kello: { nyt: () => new Date(p.kello) }, pilotinAlku: "2026-12-01", ohjelmalliset: [{ nro: 2, data: saa, haettu }],
  });
  const ajo = v.ajot[0] as unknown as Record<string, unknown>;
  for (const [nimi, k] of Object.entries(((ajo.tiedot as Record<string, unknown>).mallit ?? {}) as Record<string, { syote_tokenit: number; tuotos_tokenit: number; hinta_usd: number }>))
    kulut.push({ malli: nimi, vaihe: nimi === HAIKU ? "generointi" : "tarkistus", syote: k.syote_tokenit, tuotos: k.tuotos_tokenit, usd: k.hinta_usd });

  // Painos: automaatin valitsema yhdistelmä. Ohjelmallinen sää on ehdotus (pisteet = kynnys), jonka ihminen vie
  // käsin: se näytetään paikalla 2 merkinnällä "ohjelmallinen, viety käsin".
  const valitut = v.ehdotukset.filter((e) => e.tila === "valittu");
  const saaEhdotus = v.ehdotukset.find((e) => e.nro === 2 && e.tila === "ehdotus" && (e.tarkistukset as Record<string, unknown>).tyyppi === "ohjelmallinen");
  const vaihdot = [...valitut, ...(saaEhdotus && !valitut.some((x) => x.nro === 2) ? [saaEhdotus] : [])]
    .map((e) => ({ id: e.id, sisalto: e.sisalto as KysymysSisalto, kansi_muutos: e.kansi_muutos, pisteet: e.pisteet ?? 0 }));
  const { painos } = rakennaPainos({ kansi: p.kansi, kysymykset: luonnos, loppi: p.loppi }, vaihdot);
  const merkitty: Merkitty[] = painos.kysymykset.map((k) => {
    const vaihto = vaihdot.find((x) => x.sisalto.nro === k.nro);
    if (!vaihto) return k as Merkitty;
    const e = v.ehdotukset.find((x) => x.id === vaihto.id)!;
    const t = e.tarkistukset as Record<string, unknown>;
    if (t.tyyppi === "ohjelmallinen") return { ...k, tapa: "ohjelmallinen" as const, huom: "Ilmatieteen laitoksen avoin data, koodin muodostama ja tarkistama. Automaatti ei suosittele vaihtoa (pisteet = kynnys), joten ihminen vie ehdotuksen." };
    return { ...k, tapa: "automaatti" as const, huom: `Uutisajo: ${t.tyyppi}-kysymys. Mallin vastaus käsin kirjoitettu (ei API-avainta), kaikki tarkistukset koodia.` };
  });
  const virheet = [
    ...painoksenVirheet(painos.kansi, painos.kysymykset, painos.loppi).filter((h) => h.taso === "virhe").map((h) => h.teksti),
  ];
  const lainatut = merkitty.map((k) => k.question_id ?? "").filter(Boolean);
  const jatko = jatkovisat(PANKKI, p.vartalot, lainatut).map((j) => `${j.quiz_nimi}${j.sisaltaaLainatun ? " (sisältää painoksen kysymyksen)" : ""}`);
  return { p, painos: merkitty, kansi: painos.kansi!, valittu: r.valittu ?? "–", ajo, ehdotukset: v.ehdotukset, kulut, virheet, jatko, pankkiEhdokkaat };
}

// ── raportti ───────────────────────────────────────────────────────────────────────────────────────────────────────

const PAIKKA: Record<Paikka, string> = { ajankohtaista: "Ajankohtaista", paivan_visa: "Päivän visa", synttarit: "Synttärit", tana_paivana: "Tänä päivänä", pelimuoto: "Pelimuoto" };
const TAPA: Record<Tapa, string> = {
  automaatti: "🤖 automaatti (uutisajo)", ohjelmallinen: "⚙️ ohjelmallinen (koodi + avoin data)", pankki: "📚 oma pankki",
  käsityö: "✍️ käsityö", luonnos: "📝 Coworkin luonnos",
};
const kirj = "ABCD";
const usd = (x: number) => `${x.toFixed(4).replace(".", ",")} $`;

function raportti(t: Tulos): string {
  const o: string[] = [];
  const [y, m, d] = t.p.pvm.split("-").map(Number);
  o.push(`## ${t.p === A ? "A" : t.p === B ? "B" : "C"}. ${t.p.viikonpaiva[0].toUpperCase() + t.p.viikonpaiva.slice(1)} ${d}.${m}.${y}: ${t.p.otsikko}`, "");
  o.push(`Uutisajo klo ${new Date(t.p.kello).toLocaleTimeString("fi-FI", { timeZone: "Europe/Helsinki", hour: "2-digit", minute: "2-digit" })} (simuloitu kello). Automaatin valinta: **${t.valittu}**.`, "");
  for (const h of t.p.huomiot) o.push(`- ${h}`);
  o.push("", "### Kansi", "");
  const k = t.kansi;
  o.push(`> **${k.paajuttu.rivit.join(" ")}**  `, `> ${k.paajuttu.karki}${k.paajuttu.tarra ? ` · _${k.paajuttu.tarra}_` : ""}  `);
  if (k.nauha) o.push(`> Nauha: **${k.nauha.a}** · ${k.nauha.b}  `);
  for (const l of k.laatat) o.push(`> Laatta: **${l.otsikko}** · ${l.alarivi}${l.koukku ? ` · _${l.koukku}_` : ""}  `);
  if (k.myos?.length) o.push(`> Myös: ${k.myos.join(" · ")}`);
  const kansiMuuttui = JSON.stringify(k.paajuttu) !== JSON.stringify(t.p.kansi.paajuttu);
  o.push("", `Kannen tapa: ${t.p === C ? "📝 Coworkin luonnos" : "✍️ käsityö (iltaluonnos)"}${kansiMuuttui ? "; pääjuttu 🤖 uutisajon kansimuutos (mallin vastaus käsin kirjoitettu)" : ""}.`, "");
  o.push("### Kysymykset", "");
  for (const q of t.painos) {
    o.push(`**${q.nro}. ${PAIKKA[q.paikka]}: ${q.aihe ?? ""}** · ${TAPA[q.tapa]}  `);
    if (q.juonto) o.push(`_${q.juonto}_  `);
    o.push(`${q.kysymys ?? ""}  `);
    if (q.vaihtoehdot) o.push(q.vaihtoehdot.map((v, i) => `${kirj[i]}) ${i === q.oikea ? `**${v}** ✓` : v}`).join(" · ") + "  ");
    if (q.peli?.muoto === "jarjesta") o.push([...q.peli.kohteet].sort((a, b) => a.sija - b.sija).map((x) => `${x.sija}. ${x.teksti} (${x.arvo})`).join(" · ") + "  ");
    if (q.peli?.muoto === "kumpi") o.push(`${q.peli.a.teksti} (${q.peli.a.arvo}) vai ${q.peli.b.teksti} (${q.peli.b.arvo}): oikein **${q.peli.oikea === 0 ? q.peli.a.teksti : q.peli.b.teksti}**  `);
    if (q.selitys) o.push(`Selitys: ${q.selitys}  `);
    o.push(`Lähde: [${q.lahde_nimi}](${q.lahde_url})${q.jatko ? ` · Jatko: ${q.jatko.teksti}` : ""}  `);
    o.push(`<sub>${q.huom}</sub>`, "");
  }
  o.push("### Uutisajon ehdotukset ja tarkistukset", "");
  o.push("| Paikka | Aihe | Tila | Syy tai tarkistus |", "|---|---|---|---|");
  for (const e of t.ehdotukset) {
    const tr = e.tarkistukset as Record<string, unknown>;
    const syy = e.hylkays ?? (tr.tyyppi === "ohjelmallinen" ? "Data laskettu uudelleen, oikea vastaus täsmää" :
      `Deterministinen OK, mallitarkistus: ajankohtainen ${(tr.malli_ajankohtainen as { ok: boolean })?.ok ? "OK" : "–"}, kysymys ${(tr.malli_kysymys as { ok: boolean })?.ok ? "OK" : "–"}${tr.ennakko_tanaan ? "; tämän päivän ennakkotapahtuma" : ""}`);
    o.push(`| ${e.nro} | ${(e.sisalto.aihe ?? tr.otsikko ?? "") as string} | ${e.tila} | ${syy.replace(/\|/g, "/")} |`);
  }
  o.push("", "### Pelaa seuraavaksi (tulosnäkymä)", "");
  if (t.jatko.length) o.push(`Pankkihaku aiheelle (${t.p.vartalot.join(", ")}): ${t.jatko.slice(0, 4).join(" · ")}. Visa, jossa on painokseen lainattu kysymys, järjestetään viimeiseksi, jottei sama kysymys toistu.`);
  else o.push("Aiheelle ei löytynyt omia visoja; tulosnäkymä tarjoaa kysymysten omat jatkot (Jatko-rivit yllä).");
  o.push(`Pankin kelpaavat kysymykset aiheelle: ${t.pankkiEhdokkaat.length ? t.pankkiEhdokkaat.map((x) => `"${x.kysymys}"`).join(", ") : "ei yhtään (ks. huomiot)"}.`, "");
  o.push("### Kulut", "");
  if (!t.kulut.length) o.push("Ei mallikutsuja: 0 $.");
  else {
    o.push("| Malli | Vaihe | Syöte | Tuotos | Hinta |", "|---|---|---|---|---|");
    for (const c of t.kulut) o.push(`| ${c.malli} | ${c.vaihe} | ${c.syote} | ${c.tuotos} | ${usd(c.usd)} |`);
    o.push(`| **yhteensä** | | | | **${usd(t.kulut.reduce((s, c) => s + c.usd, 0))}** |`);
    o.push("", "Tokenit on laskettu oikeista kehotteista (ohje + aineisto, n. 2,8 merkkiä/token) ja vastauksen pituudesta; Haikun ajatteluun on varattu 1 500 tokenia. Arvio, ei laskutettu summa.");
  }
  o.push("", `Painoksen deterministinen tarkistus: ${t.virheet.length ? t.virheet.join("; ") : "0 virhettä"}.`, "");
  return o.join("\n");
}

async function main() {
  const tulokset = [];
  for (const p of [A, B, C]) tulokset.push(await aja(p));
  const yht = tulokset.flatMap((t) => t.kulut);
  const malleittain = [HAIKU, SONNET].map((n) => ({ n, usd: yht.filter((c) => c.malli === n).reduce((s, c) => s + c.usd, 0) }));
  const o: string[] = [];
  o.push("# Kahvitauko: kolme esimerkkipainosta", "",
    "Tuotettu skriptillä `packages/kahvitauko/esimerkit/painokset.ts` (19.12.2026). Jokainen päivä ajettiin oikean uutisajon läpi muistivarastoon simuloidulla aamukellolla: ei tuotantokantaa, ei julkaisua, ei maksullisia kutsuja.", "",
    "**Tärkeä rajaus:** maksullista koeajoa ei voitu tehdä, koska API-avainta ei voitu tallentaa tästä istunnosta. Uutiskysymysten mallivastaukset (Haikun generointi ja Sonnetin tarkistus) ovat siksi **käsin kirjoitettuja** ja merkitty niin. Kaikki muu on koodia: lähteiden vahvistus, rajaus, faktan ja pankkikysymyksen tarkistus, kansiviittaus, vastausvuodot, yhdistelmävalinta, sää, synttärit ja Järjestä.", "",
    "Merkinnät: 🤖 automaatti (uutisajo) · ⚙️ ohjelmallinen (koodi + avoin data, ei mallia) · 📚 oma pankki (julkaistu kysymys sellaisenaan) · ✍️ käsityö · 📝 Coworkin luonnos.", "",
    `Arvioidut mallikulut kolmelta päivältä: ${malleittain.map((x) => `${x.n} ${usd(x.usd)}`).join(", ")}, yhteensä ${usd(malleittain.reduce((s, x) => s + x.usd, 0))}.`, "");
  for (const t of tulokset) o.push(raportti(t));
  process.stdout.write(o.join("\n") + "\n");
}

void main();
