// SUOSITUKSET 1.2 — tarkistukset (Heikki 15.12.2026; toimeksiannon tarkistuslistat). Ajetaan ennen julkaisua.
//
//   node scripts/run-ts.cjs scripts/suositukset-tarkistus.ts            (vain puhtaat tarkistukset, ei verkkoa)
//   NEXT_PUBLIC_SUPABASE_URL=… NEXT_PUBLIC_SUPABASE_ANON_KEY=… node scripts/run-ts.cjs scripts/suositukset-tarkistus.ts
//                                                                        (+ jonon kohteet julkaistuina kannassa)
//
// 1. Toimituksen jono ja jatkot: duplikaatit, itseensä viittaukset, voimassaolo, tekstin pituus, puuttuvat kohteet.
// 2. Valintafunktio: jono A → B → C (pelattu A → B; B pääkortissa → C; kaikki pelattu → piiloon), lähtöpeli ei ehdokkaana,
//    saman näkymän aiemmat paikat pois, vakaus (pidetyt), päiväpelin avain, tyhjä historia.
// 3. Ohituskokeilu simuloidulla kellolla: kolmas ohitus siirtää, aloitus nollaa, siirto vanhenee 7 päivässä.
// 4. Kertakäyttöinen siirtymä: vanhentunut, väärä polku, väärä tunniste, eri vaihtoehtojärjestys, puuttuva tieto.
import { JATKOT, VIIKON_VALINTA, viikonValinnat, voimassa } from "@/lib/seuraavaksi/toimitus";
import { valitseSuositukset, tyhjaHistoria, type Historia } from "@/lib/seuraavaksi/valinta";
import { OHITUKSIA_SIIRTOON, SIIRRON_KESTO, lisaaOhitus, nollaa, onSiirretty, siivoa, type OhitusTila } from "@/lib/seuraavaksi/ohitus";
import { SIIRRON_IKA_MS, tarkistaSiirto, type Siirto } from "@/lib/seuraavaksi/siirto";
import type { Ehdokas } from "@/lib/seuraavaksi/tyypit";

let virheita = 0;
let tarkistuksia = 0;
function ok(ehto: unknown, kuvaus: string) {
  tarkistuksia++;
  if (!ehto) { virheita++; console.log(`  ✗ ${kuvaus}`); }
}

/* ── 1. Jono ja jatkot ── */
console.log("1. Toimituksen jono ja jatkot");
{
  const slugit = VIIKON_VALINTA.map((v) => v.slug);
  ok(new Set(slugit).size === slugit.length, "jonossa ei duplikaatteja");
  ok(VIIKON_VALINTA.length >= 1 && VIIKON_VALINTA.length <= 5, "jonossa 1–5 kohdetta");
  for (const v of VIIKON_VALINTA) {
    ok(v.teksti.length <= 140, `teksti ≤ 140 merkkiä (${v.slug})`);
    ok((v.teksti.match(/[.?!](\s|$)/g) ?? []).length <= 2, `1–2 virkettä (${v.slug})`);
    ok(v.alku <= v.loppu, `voimassaolo järjestyksessä (${v.slug})`);
    ok(v.nimi.trim().length > 0 && v.syy.trim().length > 0, `nimi ja syy (${v.slug})`);
  }
  /* Jatkuvuus (Heikki 16.12.2026): voimassaolon päätyttyä viimeksi alkanut jono pysyy, kunnes uusi kirjataan. */
  ok(viikonValinnat("2027-01-15", true).length > 0, "jono ei katoa voimassaolon päätyttyä");
  ok(viikonValinnat("2027-01-15", true)[0]?.slug === VIIKON_VALINTA[0].slug, "ensimmäinen valinta pysyy ensimmäisenä");
  ok(viikonValinnat("2020-01-01", true).length === 0, "ennen ensimmäistä jonoa ei valintaa");
  /* Ajaton vs. kausi (Heikki 16.12.2026): kausivalinta poistuu loppupäivän jälkeen, ajaton jatkaa. */
  ok(viikonValinnat("2026-12-20", true).some((v) => v.laji === "kausi"), "kausivalinta näkyy viimeisenä voimassaolopäivänä");
  ok(viikonValinnat("2026-12-21", true).every((v) => v.laji === "ajaton"), "kausivalinta poistuu loppupäivän jälkeen");
  ok(VIIKON_VALINTA.find((v) => v.slug === "suomalaiset-mainosklassikot")?.laji === "ajaton", "TV-mainosten klassikot on ajaton");
  ok(VIIKON_VALINTA.find((v) => v.slug === "joulun-oudoimmat-tarinat-visa")?.laji === "kausi", "Joulun yllättävimmät tarinat on kausi");
  ok(viikonValinnat("2026-12-16", false).every((v) => !v.luonnos), "tuotannossa ei luonnoksia");
  const lahdot = JATKOT.map((j) => j.lahto);
  ok(new Set(lahdot).size === lahdot.length, "jatkoissa kukin lähtö kerran");
  for (const j of JATKOT) {
    const kaikki = [...j.paa, ...(j.lisaa ?? [])];
    ok(!kaikki.includes(j.lahto), `jatko ei viittaa itseensä (${j.lahto})`);
    ok(new Set(kaikki).size === kaikki.length, `jatkossa ei duplikaatteja (${j.lahto})`);
    ok(voimassa(j, "2026-12-16"), `jatko voimassa nyt (${j.lahto})`);
  }
}

/* ── 2. Valintafunktio ── */
console.log("2. Valintafunktio");
const visa = (id: string, extra: Partial<Ehdokas> = {}): Ehdokas => ({ tyyppi: "visa", id, nimi: id, href: `/visa/${id}`, kuva: null, merkki: "", kuvaton: "", porras: "t", ...extra });
const historia = (visat: string[], pelit: string[] = [], avaimet: Record<string, string> = {}): Historia => ({
  ...tyhjaHistoria("2026-12-16"), visat: new Set(visat), pelit: new Set(pelit), avain: (k) => avaimet[k] ?? null,
});
{
  const A = visa("A"), B = visa("B"), C = visa("C"), P1 = visa("P1"), P2 = visa("P2");
  const paikat = (paa: Ehdokas[]) => [{ paikka: 7, ehdokkaat: paa }, { paikka: 9, ehdokkaat: [A, B, C] }];
  const tulos = (h: Historia, paa: Ehdokas[] = [P1]) => Object.fromEntries(valitseSuositukset(paikat(paa), h, { lahto: "L" }).map((v) => [v.paikka, v.e.id]));
  ok(tulos(historia([]))[9] === "A", "jono: A ensin");
  ok(tulos(historia(["A"]))[9] === "B", "jono: pelattu A → B");
  ok(tulos(historia(["A"]), [B])[9] === "C", "jono: B pääkortissa → C");
  ok(tulos(historia(["A", "B", "C"]))[9] === undefined, "jono: kaikki pelattu → piiloon");
  ok(tulos(historia(["P1"]), [P1, P2])[7] === "P2", "pääkortti: pelattu → seuraava");
  ok(tulos(historia(["P1", "P2"]), [P1, P2])[7] === undefined, "pääkortti: kaikki pelattu → tyhjä (valintakortti)");
  ok(valitseSuositukset([{ paikka: 7, ehdokkaat: [visa("L"), P1] }], historia([]), { lahto: "L" })[0]?.e.id === "P1", "lähtöpeli ei ehdokkaana");
  ok(valitseSuositukset([{ paikka: 8, ehdokkaat: [A] }], historia(["A"]), { kaikkiPelattu: "ensimmainen" })[0]?.e.id === "A", "vanha rivi: kaikki pelattu → ensimmäinen (ennallaan)");
  /* Vakaus: kelvollinen kortti pysyy, vaikka järjestyksessä aiempi vapautuisi. */
  const pidetyt = new Map([[9, "B"]]);
  ok(valitseSuositukset(paikat([P1]), historia([]), { pidetyt })[1]?.e.id === "B", "vakaus: pidetty kortti pysyy");
  ok(valitseSuositukset(paikat([P1]), historia(["B"]), { pidetyt })[1]?.e.id === "A", "vakaus: pelattu pidetty korvataan");
  /* Sama peli eri osoitteilla: pelattu-avain. */
  const kuva = { ...visa("kuvavisa-linnut"), tyyppi: "peli" as const, href: "/kuvavisa/linnut?x=1", pelattuAvain: "kuvavisa:linnut" };
  ok(valitseSuositukset([{ paikka: 8, ehdokkaat: [kuva] }], historia([], ["kuvavisa:linnut"]), {}).length === 0, "peli tunnistetaan avaimella osoitteesta riippumatta");
  /* Päiväpeli: uusi päivä = uusi kierros. */
  const mm = { ...visa("mm"), tyyppi: "peli" as const, pelattu: { tapa: "mika-maa" as const } };
  ok(valitseSuositukset([{ paikka: 8, ehdokkaat: [mm] }], historia([], [], { "tn-mm-2026-12-16": "1" })).length === 0, "päiväpeli: pelattu tänään → pois");
  ok(valitseSuositukset([{ paikka: 8, ehdokkaat: [mm] }], historia([], [], { "tn-mm-2026-12-15": "1" })).length === 1, "päiväpeli: eilinen ei estä");
  ok(valitseSuositukset(paikat([P1]), null)[0]?.syy === "ilman-historiaa", "historia pois käytöstä → palvelimen järjestys");
  /* Ohituskokeilu: siirretty perään, ainoa vaihtoehto saa näkyä. */
  const s = (e: Ehdokas) => e.id === "A";
  ok(valitseSuositukset([{ paikka: 9, ehdokkaat: [A, B] }], historia([]), { siirretty: s })[0]?.e.id === "B", "ohitus: siirretty jonon perään");
  ok(valitseSuositukset([{ paikka: 9, ehdokkaat: [A] }], historia([]), { siirretty: s })[0]?.syy === "ohitus-ainoa-vaihtoehto", "ohitus: ainoa osuva näytetään");
}

/* ── 3. Ohituskokeilu ── */
console.log("3. Ohituskokeilu (simuloitu kello)");
{
  const PV = 864e5;
  let t: OhitusTila = {};
  const t0 = Date.UTC(2026, 11, 16);
  t = lisaaOhitus(t, "x", t0);
  t = lisaaOhitus(t, "x", t0 + PV);
  ok(!onSiirretty(t, "x", t0 + PV), "kaksi ohitusta ei siirrä");
  t = lisaaOhitus(t, "x", t0 + 2 * PV);
  ok(OHITUKSIA_SIIRTOON === 3 && onSiirretty(t, "x", t0 + 2 * PV), "kolmas ohitus siirtää");
  ok(!onSiirretty(t, "x", t0 + 2 * PV + SIIRRON_KESTO + 1), "siirto vanhenee seitsemässä päivässä");
  ok(!onSiirretty(nollaa(t, "x"), "x", t0 + 2 * PV), "aloitus nollaa");
  let u: OhitusTila = {};
  u = lisaaOhitus(u, "y", t0);
  u = lisaaOhitus(u, "y", t0 + PV);
  u = lisaaOhitus(u, "y", t0 + 9 * PV);
  ok(!onSiirretty(u, "y", t0 + 9 * PV), "ohitukset yli 7 päivän ikkunan eivät kerry");
  ok(Object.keys(siivoa({ z: { n: 1, eka: t0 } }, t0 + 30 * PV)).length === 0, "vanhentuneet tiedot siivotaan");
}

/* ── 4. Siirtymä ── */
console.log("4. Kertakäyttöinen siirtymä");
{
  const nyt = Date.UTC(2026, 11, 16, 12);
  const s: Siirto = {
    id: "t1", kohde: "/visa/x", luotu: nyt,
    mittaus: { nakymaId: "n", pilotti: "luonto", kokoelma: "luonto", versio: "tulos-1.2", lahde: "l", paikka: 7, saanto: "s", tyyppi: "visa", monikysymys: true, uusinta: false },
    vastaus: { quizId: "q", kysymysId: "k1", teksti: "Kuikka" },
  };
  const p = { polku: "/visa/x", urlTunnus: "t1", quizId: "q", kysymys1: "k1", vaihtoehdot: ["Metso", "Kuikka", "Teeri", "Pöllö"] };
  ok(tarkistaSiirto(s, p, nyt + 1000)?.vastausIndeksi === 1, "kelvollinen: vastaus haetaan tekstinä");
  ok(tarkistaSiirto(s, { ...p, vaihtoehdot: ["Kuikka", "Teeri", "Metso", "Pöllö"] }, nyt)?.vastausIndeksi === 0, "eri vaihtoehtojärjestys");
  ok(tarkistaSiirto(s, p, nyt + SIIRRON_IKA_MS + 1) === null, "vanhentunut → tavallinen avaus");
  ok(tarkistaSiirto(s, { ...p, polku: "/visa/y" }, nyt) === null, "väärä polku → tavallinen avaus");
  ok(tarkistaSiirto(s, { ...p, urlTunnus: null }, nyt)?.vastausIndeksi === null, "ei tunnistetta osoitteessa → ei oletettua vastausta");
  ok(tarkistaSiirto(s, { ...p, kysymys1: "k2" }, nyt)?.vastausIndeksi === null, "eri kysymys → ei oletettua vastausta");
  ok(tarkistaSiirto(s, { ...p, vaihtoehdot: ["a", "b", "c", "d"] }, nyt)?.vastausIndeksi === null, "vastausta ei löydy → ei oletettua vastausta");
  ok(tarkistaSiirto(null, p, nyt) === null, "ei siirtymää (toinen avaus, päivitys) → tavallinen avaus");
}

/* ── 5. Kanta: jonon ja jatkojen kohteet julkaistuina ── */
async function kanta() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) { console.log("5. Kanta: ohitettu (ei ympäristömuuttujia)"); return; }
  console.log("5. Kanta: jonon ja jatkojen kohteet");
  const slugit = [...new Set([...VIIKON_VALINTA.map((v) => v.slug), ...JATKOT.flatMap((j) => [j.lahto, ...j.paa, ...(j.lisaa ?? [])]).filter((s) => !s.startsWith("/"))])];
  const r = await fetch(`${url}/rest/v1/quiz_cards?select=slug,game_mode,target_age&slug=in.(${slugit.join(",")})`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  const rivit = (await r.json()) as Array<{ slug: string; game_mode: string | null; target_age: string | null }>;
  const loydetyt = new Map(rivit.map((x) => [x.slug, x]));
  for (const s of slugit) {
    ok(loydetyt.has(s), `julkaistu kannassa: ${s}`);
    const x = loydetyt.get(s);
    if (x) ok(x.game_mode !== "mega" && !["4-7", "8-12"].includes(x.target_age ?? ""), `kelpoinen (ei mega, ei lasten): ${s}`);
  }
}

kanta().then(() => {
  console.log(`\n${tarkistuksia - virheita}/${tarkistuksia} tarkistusta läpi${virheita ? `, ${virheita} virhettä` : ""}.`);
  process.exit(virheita ? 1 : 0);
});
