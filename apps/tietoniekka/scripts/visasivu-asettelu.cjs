// Visasivun asettelun tarkistus (Heikki 27.12.2026, verify-skill). Hylkää sivun, jos
//   1. tyhjä alue on korkeampi kuin osioiden väli (112 px) ja leveämpi kuin yksi korttipalsta (neljäsosa sisällöstä)
//   2. osio on kapeampi kuin sisältö (sivupalsta) tai osiot ovat väärässä järjestyksessä
//   3. Ajankohtaista nyt näkyy ensimmäisessä näkymässä, tai alun palstojen korkeus eroaa yli 40 px
//   4. sivu vierii vaakaan, teksti ylittää laatikkonsa (Range), teksti on alle 12 px tai painike alle 44 px
// Leveydet alle 768 px tarkistavat vain kohdan 4. Puhelimen näkymä on hyväksytty sellaisenaan.
// Käyttö (sivusto käynnissä): NODE_PATH=$(npm root -g) node scripts/visasivu-asettelu.cjs http://localhost:3000 [leveydet=1024,1440,1920] [visojen slugit] [chromium|webkit]
const pw = require("playwright");

const SIVUT = "hifk-helsinki-punavalkoiset-tietovisa tarja-halonen?tulos=8-10 tampere-visa-savupiippujen-kaupunki italia-1990-mm-kisat linnanmaki-huvipuisto popeda-visa-manserock".split(" ");
const [osoite = "http://localhost:3000", leveydet = "1024,1440,1920", sivut = SIVUT.join(","), moottori = "chromium"] = process.argv.slice(2);
const VALI = 112, TIETOKONE = 768;

function tarkista({ VALI, TIETOKONE }) {
  const viat = [], juuri = document.querySelector("main.v3");
  const nakyy = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 1;
  if (document.documentElement.scrollWidth > innerWidth) viat.push(`vaakavieritys ${document.documentElement.scrollWidth} > ${innerWidth}`);
  const tekstit = [], kulkija = document.createTreeWalker(juuri, NodeFilter.SHOW_TEXT);
  for (let n = kulkija.nextNode(); n; n = kulkija.nextNode()) {
    const e = n.parentElement;
    if (!n.data.trim() || !nakyy(e) || e.closest(".kr3-sr, .kr3-vh, .tn-pb-vh, .aly-sr, svg, script, style")) continue;
    const alue = document.createRange();
    alue.selectNodeContents(n);
    const rivit = [...alue.getClientRects()];
    tekstit.push(...rivit);
    if (parseFloat(getComputedStyle(e).fontSize) < 12) viat.push(`teksti ${getComputedStyle(e).fontSize}: ${n.data.trim()}`);
    let laatikko = e;
    while (getComputedStyle(laatikko).display === "inline" && laatikko !== juuri) laatikko = laatikko.parentElement;
    const b = laatikko.getBoundingClientRect();
    const yli = Math.max(...rivit.map((r) => Math.max(r.right - b.right, b.left - r.left)));
    if (yli > 1) viat.push(`teksti yli ${Math.ceil(yli)} px: ${n.data.trim()}`);
  }
  for (const a of [...juuri.querySelectorAll("a, button")].filter(nakyy)) {
    const h = a.getBoundingClientRect().height, jatke = getComputedStyle(a, "::after");
    if (h < 43.5 && !(jatke.position === "absolute" && jatke.content !== "none")) viat.push(`painike ${Math.round(h)} px: ${a.textContent.trim().slice(0, 40)}`);
  }
  if (innerWidth < TIETOKONE) return [...new Set(viat)];

  const sisalto = (e) => { const b = e.getBoundingClientRect(), t = getComputedStyle(e); return { vasen: b.left + parseFloat(t.paddingLeft), oikea: b.right - parseFloat(t.paddingRight), yla: b.top + scrollY, ala: b.bottom + scrollY }; };
  const alku = sisalto(juuri.querySelector(".v3-palstat")), leveys = alku.oikea - alku.vasen;
  const osiot = [...juuri.querySelectorAll(".v3-osio")].filter(nakyy).map((e) => ({ e, nimi: e.querySelector("h2").textContent, ...sisalto(e) })).sort((a, b) => a.yla - b.yla);
  for (const o of osiot) if (Math.abs(o.vasen - alku.vasen) > 1 || Math.abs(o.oikea - alku.oikea) > 1) viat.push(`osio ei ole sisällön levyinen: ${o.nimi}`);
  const JARJESTYS = ["v3-samasta", "v3-sisar", "v3-tanaan", "v3-kokeile", "v3-lisaa"];
  const jarjestys = osiot.map((o) => JARJESTYS.findIndex((l) => o.e.classList.contains(l)));
  if (jarjestys.some((x, i) => i && x < jarjestys[i - 1])) viat.push(`osioiden järjestys: ${osiot.map((o) => o.nimi).join(" / ")}`);
  const tanaan = osiot.find((o) => o.e.matches(".v3-tanaan"));
  if (tanaan && tanaan.yla < innerHeight) viat.push(`Ajankohtaista nyt ensimmäisessä näkymässä (${Math.round(tanaan.yla)} px)`);
  const pohja = (s) => { const e = [...juuri.querySelectorAll(`${s} > *`)].filter(nakyy).pop(); return e?.getBoundingClientRect().bottom; };
  const [v, o] = [pohja(".v3-vasen"), pohja(".v3-oikea")];
  if (v && o && Math.abs(v - o) > 40) viat.push(`alun palstat eri korkuiset: ${Math.round(Math.abs(v - o))} px`);

  /* Tyhjä alue: tekstit, kuvat ja pinnat 4 px:n ruudukkoon. Sivun ja kaistan oma tausta ei ole sisältöä,
     mutta kortin tai paneelin pinta on. */
  const R = 4, X = Math.ceil(leveys / R), Y = Math.ceil((osiot.at(-1).ala - alku.yla) / R), taynna = new Uint8Array(X * Y);
  const pinnat = [...juuri.querySelectorAll("*")].filter((e) => {
    if (!nakyy(e) || e.matches(".v3-osio")) return false;
    if (e.matches("img, svg")) return true;
    const t = getComputedStyle(e);
    return !/^rgba\(.*, 0\)$/.test(t.backgroundColor) || t.backgroundImage !== "none" || parseFloat(t.borderTopWidth) + parseFloat(t.borderBottomWidth) > 0;
  }).map((e) => e.getBoundingClientRect());
  /* Näkyvät viivat jakavat alueen: kaistan reunat (border-image) ja otsikon sivuviivat (::before ja ::after). */
  const viivat = [...juuri.querySelectorAll(".v3-osio, .v3-osio .kr3-otsake")].filter(nakyy).flatMap((e) => {
    const { left, right, top, bottom } = e.getBoundingClientRect(), keski = (top + bottom) / 2;
    if (getComputedStyle(e).borderImageSource !== "none") return [{ left, right, top, bottom: top + 3 }, { left, right, top: bottom - 3, bottom }];
    return getComputedStyle(e, "::before").content !== "none" ? [{ left, right, top: keski, bottom: keski + 1 }] : [];
  });
  for (const b of [...tekstit, ...pinnat, ...viivat]) {
    const x1 = Math.max(0, Math.floor((b.left - alku.vasen) / R)), x2 = Math.min(X, Math.ceil((b.right - alku.vasen) / R));
    const y1 = Math.max(0, Math.floor((b.top + scrollY - alku.yla) / R)), y2 = Math.min(Y, Math.ceil((b.bottom + scrollY - alku.yla) / R));
    for (let y = y1; y < y2; y++) if (x2 > x1) taynna.fill(1, y * X + x1, y * X + x2);
  }
  const palsta = (leveys - 48) / 4, korkeus = new Uint16Array(X);
  let pahin = null;
  for (let y = 0; y < Y; y++) {
    let jakso = 0;
    for (let x = 0; x <= X; x++) {
      if (x < X) korkeus[x] = taynna[y * X + x] ? 0 : korkeus[x] + 1;
      if (x < X && korkeus[x] * R > VALI) { jakso++; continue; }
      if (jakso * R > palsta) { const h = Math.min(...korkeus.slice(x - jakso, x)) * R; if (!pahin || h > pahin.h) pahin = { h, w: jakso * R, y: Math.round(y * R + alku.yla) }; }
      jakso = 0;
    }
  }
  if (pahin) viat.push(`tyhjä alue ${pahin.w} × ${pahin.h} px, päättyy kohtaan ${pahin.y} px`);
  return [...new Set(viat)];
}

(async () => {
  const selain = await pw[moottori].launch();
  const tyot = leveydet.split(",").flatMap((l) => sivut.split(",").map((s) => [Number(l), s]));
  const tulokset = [];
  await Promise.all(Array.from({ length: 4 }, async () => {
    const sivu = await selain.newPage({ reducedMotion: "reduce" });
    for (let t = tyot.shift(); t; t = tyot.shift()) {
      const [l, s] = t;
      await sivu.setViewportSize({ width: l, height: 900 });
      await sivu.goto(`${osoite}/visa/${s}`, { waitUntil: "load" });
      /* Päivän tieto haetaan vasta, kun lohko on tulossa näkyviin. */
      for (const osio of [".v3-tanaan", ".v3-kokeile"]) await sivu.locator(osio).evaluate((e) => e.scrollIntoView()).catch(() => {});
      await sivu.waitForFunction(() => !document.querySelector(".v3-osio[aria-busy]"), null, { timeout: 15_000 });
      await sivu.evaluate(() => scrollTo(0, 0));
      /* Päivän kortit tuovat oman fonttinsa: mitataan vasta, kun se on ladattu. */
      await sivu.evaluate(() => new Promise(requestAnimationFrame).then(() => document.fonts.ready).then(() => {}));
      tulokset.push({ l, s, viat: await sivu.evaluate(tarkista, { VALI, TIETOKONE }) });
    }
  }));
  await selain.close();
  tulokset.sort((a, b) => a.l - b.l || a.s.localeCompare(b.s));
  for (const { l, s, viat } of tulokset) console.log(`${viat.length ? "HYLÄTTY" : "ok"}  ${l}  ${s}${viat.map((v) => `\n    ${v}`).join("")}`);
  const hylatyt = tulokset.filter((t) => t.viat.length).length;
  console.log(`${tulokset.length - hylatyt}/${tulokset.length} kunnossa (${moottori})`);
  process.exit(hylatyt ? 1 : 0);
})();
