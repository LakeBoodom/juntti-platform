// PELIN TULOKSEN tarkistus (Heikki 2.1.2027, CC-brief 1). Uusi pelimuoto ei ole valmis, ennen kuin sen tuloksessa on seuraava peli auki.
// Korvaa 22.10.2026 version, joka mittasi poistettua TulosNakyma-osaa. Tietovisan tuloksen mittaa visasivu-asettelu.cjs.
//
//   node scripts/tulos-tarkistus.cjs                            vain koodi (ei verkkoa): jokaisella pelillä on rivi luettelossa alla, ja
//                                                               pelin tulos rakentuu Tulosrungosta (seuraava peli on sen pakollinen osa)
//   node scripts/tulos-tarkistus.cjs <URL> [chromium|webkit] [peli…]   lisäksi selaimessa, `?nayta=tulos`:
//     - seuraava peli on auki yhdessä kehyksessä, siinä on tehtävä ja vastattavaa, eikä se ole juuri pelattu
//     - sama avoimena, kun selaimen muisti on estetty
//     - KORTTISÄÄNTÖ 320–2450 px (Range-mittaus), ei vaakavieritystä, kosketuskohteet ≥ 44 px
//     - tulos ja ehdotukset samassa reunassa (tabletti 820 px), avoin peli ei toistu Kokeile heti -rivillä
//     - tietokoneella (1440 × 800) tulos ja seuraava peli näkyvät ilman vieritystä, puhelimessa tehtävä alkaa ensimmäisessä näkymässä
// `?nayta=tulos` toimii paikallisesti ja esikatselussa, ei tuotannossa, eikä kirjaa pelejä. Playwright: NODE_PATH=…/node_modules.
const { readdirSync, readFileSync } = require("node:fs");
const { join, relative } = require("node:path");
const JUURI = join(__dirname, "..");
const [BASE, MOOTTORI = "chromium", ...VAIN] = process.argv.slice(2);

/** Pelin tunnus (lib/peliperheet.ts) → tuloksen osoitteet. null = pelillä ei ole omaa tulosta. */
const PELIT = {
  kumpi: ["/kumpi/luonto", "/kumpi/seura/tappara", "/kumpi/paivan"],
  yhdista: ["/yhdista/historia"],
  jarjesta: ["/peli/jarjesta/eduskuntaryhmat"],
  tupla: ["/peli/tupla-tai-kuitti/luonto"],
  "kaksi-totta": ["/peli/kaksi-totta/luonto"],
  "loyda-yhteys": ["/peli/alypelit/loyda-yhteys"],
  "etsi-virhe": ["/peli/alypelit/etsi-virhe"],
  joukko: ["/peli/alypelit/joukko"],
  kahvisudoku: ["/peli/alypelit/kahvisudoku"],
  sanasokkelo: ["/peli/alypelit/sanasokkelo"],
  leffailta: ["/peli/alypelit/leffailta"],
  sanaetsiva: ["/peli/alypelit/sanaetsiva"],
  kerrostalokyttaaja: ["/peli/alypelit/kerrostalokyttaaja"],
  "mika-maa": ["/peli/mika-maa", "/peli/mika-maa/euroviisut"],
  rajanaapurit: ["/peli/rajanaapurit", "/peli/rajanaapurit/osavaltiot"],
  kuntaliitos: ["/peli/kuntaliitos"],
  junankuljettaja: ["/peli/junankuljettaja"],
  vaalipiiriketju: ["/peli/vaalipiiriketju"],
  kelikamera: ["/peli/kelikamera"],
  saaniekka: ["/peli/saaniekka"],
  kartanlukija: ["/peli/kartanlukija"],
  kuvavisat: ["/kuvavisa/liput", "/kuvavisa/liput?maanosa=eurooppa", "/kuvavisa/viikko"],
  "aanivisa-linnut": ["/aanivisa/suomen-linnut"],
  megavisa: ["/peli?mega=maailman-kolkat-mega"],
  visapaketti: null, // tulostettava paketti
};
/** Pelit, jotka eivät ole perheiden luettelossa. */
const MUUT = { aikamatka: ["/aikamatka/1994"], tahdet: ["/kokoelma/tunnetut-henkilot#peli-kukakuvassa", "/kokoelma/tunnetut-henkilot#peli-teema-leijonalegendat"] };

const viat = [];

/* ── Koodi ── */
const perheet = readFileSync(join(JUURI, "lib/peliperheet.ts"), "utf8");
for (const [, peli] of perheet.matchAll(/\{ peli: "([^"]+)"/g)) if (!(peli in PELIT)) viat.push(`${peli}: pelillä ei ole riviä tässä luettelossa. Lisää tuloksen osoite, kun tuloksessa on seuraava peli auki.`);
const tiedostot = (k) => readdirSync(k, { withFileTypes: true }).flatMap((t) => (t.isDirectory() ? tiedostot(join(k, t.name)) : t.name.endsWith(".tsx") ? [join(k, t.name)] : []));
const koodi = ["app", "components"].flatMap((k) => tiedostot(join(JUURI, k))).map((t) => [relative(JUURI, t), readFileSync(t, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")]);
for (const [nimi, s] of koodi) {
  /* Seuraava peli on rungon pakollinen osa (TypeScript). Tyhjä arvo on sama kuin puuttuva. */
  for (const [, arvo] of s.matchAll(/<(?:Tulosrunko|PeliTulos)\b[^>]*?\bseuraava(?:Peli)?=\{(null|undefined|false)\}/g)) viat.push(`${nimi}: seuraava peli puuttuu tuloksesta (${arvo}).`);
  if (/className="tr-(?:rivi|kortti)"/.test(s) && !nimi.endsWith("jatko/Tulosrunko.tsx")) viat.push(`${nimi}: oma tuloskortti. Käytä osaa jatko/Tulosrunko.`);
}

/* ── Selain ── */
const LEVEYDET = [[1440, 800], [320, 844], [375, 667], [390, 844], [430, 932], [768, 1024], [820, 1180], [1024, 768], [1920, 1080], [2450, 1200]];
const osoite = (polku) => { const [u, h] = polku.split("#"); return `${BASE}${u}${u.includes("?") ? "&" : "?"}nayta=tulos${h ? `#${h}` : ""}`; };

/** Sivulla ajettava mittaus. */
function mittaa() {
  const vika = [], laatikko = (e) => e.getBoundingClientRect();
  const tr = document.querySelector(".tr"), kehykset = document.querySelectorAll(".sp-kehys"), auki = document.querySelectorAll(".sp-kortti[data-auki]");
  if (!tr) return ["ei tulosta"];
  if (kehykset.length !== 1 || auki.length !== 1) return [`seuraava peli ei ole auki (kehyksiä ${kehykset.length}, auki ${auki.length})`];
  if (!auki[0].querySelector(":is(a[href], button, input):not([disabled])")) vika.push("avoimessa pelissä ei ole vastattavaa");
  if (!auki[0].innerText.trim()) vika.push("avoin peli on tyhjä");
  /* KORTTISÄÄNTÖ: tekstin todelliset rivit eivät ylitä lähintä lohkoa. */
  for (const juuri of document.querySelectorAll(".tr, .pj")) {
    const k = document.createTreeWalker(juuri, NodeFilter.SHOW_TEXT);
    for (let t; (t = k.nextNode());) {
      if (!t.data.trim()) continue;
      let e = t.parentElement;
      if (e.closest("[aria-hidden], script, style") || e.getBoundingClientRect().width <= 1 || /inset/.test(getComputedStyle(e).clipPath) || getComputedStyle(e).visibility === "hidden") continue;
      while (getComputedStyle(e).display.startsWith("inline") && e.parentElement) e = e.parentElement;
      /* Sana ei katkea keskeltä ilman tavuviivaa. */
      for (const m of t.data.matchAll(/(?<![\u00AD\u200B])\p{L}{8,}(?!\u00AD)/gu)) { const s = document.createRange(); s.setStart(t, m.index); s.setEnd(t, m.index + m[0].length); if (new Set([...s.getClientRects()].map((q) => Math.round(q.top))).size > 1) vika.push(`sana katkeaa keskeltä: "${m[0]}"`); }
      const r = document.createRange(), b = laatikko(e); r.selectNodeContents(t);
      for (const q of r.getClientRects()) if (q.width > 0 && (q.right > b.right + 1.5 || q.left < b.left - 1.5)) { vika.push(`teksti ylittää kortin: "${t.data.trim().slice(0, 30)}" +${Math.round(q.right - b.right)} px`); break; }
    }
  }
  const vaaka = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (vaaka > 0) vika.push(`vaakavieritys ${vaaka} px`);
  for (const e of document.querySelectorAll(".tr :is(a[href], button), .sp :is(a[href], button)")) { const r = laatikko(e); if (r.height > 0 && r.height < 43.5 && !e.closest(".sp-sudoku") && /* 6 × 6 ruutua ei mahdu 320 px:n puhelimeen 44 px:n kokoisina */ !/^(digitraffic|CC BY)/.test(e.textContent)) vika.push(`kosketuskohde ${Math.round(r.height)} px: "${e.textContent.trim().slice(0, 24)}"`); }
  const reuna = (q) => { const e = document.querySelector(q); return e && Math.round(laatikko(e).left); };
  const a = reuna(".tr-rivi"), muut = [".kvi", ".pj .lv-kortti"].map(reuna).filter((x) => x != null);
  if (muut.some((x) => Math.abs(x - a) > 1)) vika.push(`reunat eroavat: tulos ${a}, ehdotukset ${muut.join(", ")}`);
  const peli = kehykset[0].dataset.seuraava.split(":")[0].replace(/_/g, "-");
  if (document.querySelector(`.pj [data-peli="${peli}"]`)) vika.push(`avoin peli toistuu Kokeile heti -rivillä: ${peli}`);
  const k = laatikko(auki[0]), t = laatikko(document.querySelector(".tr-kortti"));
  if (innerWidth === 1440 && Math.max(k.bottom, t.bottom) > innerHeight) vika.push(`tulos ja seuraava peli eivät mahdu näkymään: ${Math.round(Math.max(k.bottom, t.bottom))} px`);
  if (innerWidth === 390 && k.top > innerHeight - 120) vika.push(`seuraava peli alkaa vasta ${Math.round(k.top)} px:n kohdalla`);
  return vika;
}

async function selain() {
  const b = await require("playwright")[MOOTTORI].launch();
  const jono = Object.entries({ ...PELIT, ...MUUT }).filter(([p, o]) => o && (!VAIN.length || VAIN.includes(p))).flatMap(([, o]) => o);
  let n = 0;
  const aja = async (polku) => {
    const omat = new Set();
    for (const estetty of [false, true]) {
      const c = await b.newContext({ viewport: { width: 1440, height: 800 }, reducedMotion: "reduce" });
      if (estetty) await c.addInitScript(() => { for (const m of ["localStorage", "sessionStorage"]) Object.defineProperty(window, m, { get() { throw new DOMException("estetty", "SecurityError"); } }); });
      await c.route(/\/rest\/v1\/(?!.*select=)/, (r) => (r.request().method() === "POST" ? r.abort() : r.continue())); // ei mittausrivejä
      const p = await c.newPage(), merkki = estetty ? "estetty muisti: " : "";
      p.on("pageerror", (e) => omat.add(`${merkki}virhe sivulla: ${e.message.slice(0, 120)}`));
      const v = await p.goto(osoite(polku), { waitUntil: "load", timeout: 60000 });
      if (v && v.status() >= 400) { omat.add(`sivu ei aukea (${v.status()})`); await c.close(); break; }
      await p.waitForSelector(".sp-kortti[data-auki] :is(a[href], button, input)", { timeout: 15000 }).catch(() => {});
      await p.waitForSelector(".pj .lv-kortti", { timeout: 8000 }).catch(() => {});
      for (const [width, height] of estetty ? LEVEYDET.slice(0, 1) : LEVEYDET) {
        /* Ensimmäinen mitta pelin omasta vierityskohdasta: Tähdet avaa pelin kokoelmasivun keskelle. */
        if (width !== 1440) { await p.setViewportSize({ width, height }); await p.evaluate(() => scrollTo(0, 0)); }
        await p.waitForTimeout(120);
        for (const x of await p.evaluate(mittaa)) omat.add(`${merkki}${width} px: ${x}`);
        n++;
      }
      await c.close();
    }
    console.log(omat.size ? `✗ ${polku}\n    ${[...omat].join("\n    ")}` : `✓ ${polku}`);
    for (const x of omat) viat.push(`${polku}: ${x}`);
  };
  await Promise.all([0, 1, 2].map(async () => { while (jono.length) await aja(jono.shift()); }));
  await b.close();
  console.log(`${MOOTTORI}: ${n} mittausta`);
}

(async () => {
  for (const v of viat) console.log(v);
  if (BASE) await selain();
  console.log(viat.length ? `Pelin tulos: ${viat.length} ongelmaa.` : "Pelin tulos kunnossa: seuraava peli on auki jokaisessa pelimuodossa.");
  process.exit(viat.length ? 1 : 0);
})();
