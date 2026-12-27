// Kokoelmasivujen tietokonenäkymän tarkistus (Heikki 25.12.2026, verify-skill). Hylkää sivun, jos
//   1. promo tai pelikortti on kirjaston sallitun leveysalueen ulkopuolella (lib/promokirjasto.json)
//   2. promo on visa- tai henkilöosion sisällä
//   3. visa- tai pelirivin viimeisen kortin ja sisältöalueen oikean reunan väli on yli 120 px
//   4. sama peli on sivulla kahdessa paikassa: pelirivillä ja promokaistassa, tai pelirivillä kahdesti samalla aiheella
//   5. sivu vierii vaakaan, teksti ylittää laatikkonsa (Range), teksti on alle 12 px tai painike alle 44 px
//   6. pelipromo on väärää kokoa rivilleen (Heikki 27.12.2026): yksin alle 700 px, kaksi rinnakkain alle 440 px (ikkuna ≥ 973 px),
//      3–4 rinnakkain yli 400 px, tai samalla rivillä on kaksi erikokoista korttia
// Käyttö (sivusto käynnissä): NODE_PATH=$(npm root -g) node scripts/kokoelma-tietokone.cjs http://localhost:3000 [leveydet=1440] [sivut] [chromium|webkit]
// Leveydet alle 768 px tarkistavat vain kohdan 5. Tulostaa lisäksi, mistä ensimmäinen visaosio alkaa.
const pw = require("playwright");
const { koot } = require("../lib/promokirjasto.json");

const SIVUT = "musiikki kulttuuri nostalgia tiede tv elokuvat matkakohteet vaalit juhlat tunnetut-henkilot kaupungit historia jaakiekko urheilu luonto euroviisut jalkapallo".split(" ");
const [osoite = "http://localhost:3000", leveydet = "1440", sivut = SIVUT.join(","), moottori = "chromium"] = process.argv.slice(2);

function tarkista(koot) {
  const viat = [];
  const nakyy = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 1;
  const nimi = (e) => e.dataset?.promo ?? (e.textContent.trim().slice(0, 40) || e.className);
  const juuri = document.querySelector("main.kr3");
  const tietokone = innerWidth >= 768;
  if (tietokone) {
    // Pelipromon koko päätellään leveydestä samoilla rajoilla kuin CSS:ssä, promokaistan leveällä promolla se on attribuutissa.
    const promot = [...juuri.querySelectorAll("[data-promo]")].filter((p) => nakyy(p) && !p.querySelector("[data-promo]"));
    for (const p of promot) {
      const l = p.getBoundingClientRect().width, koko = p.dataset.koko ?? (l >= koot.levea.min ? "levea" : l >= koot.vaaka.min ? "vaaka" : "pelirivi");
      const { min, max } = koot[koko];
      if (l < min - 1 || l > max + 1) viat.push(`leveys ${Math.round(l)} px, sallittu ${min}–${max}: ${p.dataset.promo} (${koko})`);
      if (p.closest('.kr3-osio[id^="osio-"]')) viat.push(`promo osion sisällä: ${p.dataset.promo}`);
    }
    if ([...juuri.querySelectorAll(".kr3-mainos")].some(nakyy)) viat.push("300 × 250 -mainospaikka näkyy tietokoneella");
    // Pelirivillä sama pelimuoto saa olla kahdesti vain eri aiheella (eri osoite); rivin ulkopuolella se ei saa toistua.
    const rivilla = new Set(promot.filter((p) => p.closest("[data-pelirivi]")).map((p) => p.dataset.promo));
    const tunnus = (p) => p.closest("[data-pelirivi]") ? `${p.dataset.promo} ${p.querySelector("a").getAttribute("href").split("?")[0]}` : p.dataset.promo;
    const pelit = promot.map(tunnus);
    for (const p of new Set(pelit.filter((x, i) => pelit.indexOf(x) !== i))) viat.push(`sama peli kahdesti: ${p}`);
    for (const p of promot) if (!p.closest("[data-pelirivi]") && rivilla.has(p.dataset.promo)) viat.push(`sama peli kahdesti: ${p.dataset.promo}`);
    for (const alue of [...juuri.querySelectorAll(".pp-rivi")].filter(nakyy)) {
      const rivit = new Map();
      for (const k of alue.children) { const b = k.getBoundingClientRect(), y = Math.round(b.top); rivit.set(y, [...(rivit.get(y) ?? []), b]); }
      for (const kortit of rivit.values()) {
        const l = kortit.map((b) => Math.round(b.width)), h = kortit.map((b) => Math.round(b.height)), n = kortit.length;
        if (Math.max(...l) - Math.min(...l) > 1 || Math.max(...h) - Math.min(...h) > 1) viat.push(`samalla rivillä erikokoiset kortit: ${l.join(", ")} px`);
        if (n === 1 && l[0] < 700) viat.push(`yksi peli rivillä ei ole leveä: ${l[0]} px`);
        if (n === 2 && innerWidth >= 973 && l[0] < 440) viat.push(`kaksi peliä rivillä eivät ole vaakakortteja: ${l[0]} px`);
        if ((n >= 3 || l[0] < 440) && l[0] > 400) viat.push(`venytetty pelirivin kortti: ${l[0]} px`);
      }
    }
    for (const alue of juuri.querySelectorAll(".kr3-osiot, .pp-rivi")) {
      if (!nakyy(alue)) continue;
      const cs = getComputedStyle(alue), reuna = alue.getBoundingClientRect().right - parseFloat(cs.paddingRight);
      const rivit = new Map();
      for (const k of [...alue.querySelectorAll(".kr3-visat > *, .pp-paikka")].filter(nakyy)) {
        const r = k.getBoundingClientRect(), y = [...rivit.keys()].find((v) => Math.abs(v - r.top) < 40) ?? r.top;
        rivit.set(y, Math.max(rivit.get(y) ?? 0, r.right));
      }
      for (const [, oikea] of rivit) if (reuna - oikea > 120) viat.push(`vajaa rivi, tyhjää ${Math.round(reuna - oikea)} px: ${alue.className}`);
    }
    for (const k of [...juuri.querySelectorAll(".kr3-visa .kr3-kuva")].filter(nakyy)) {
      const r = k.getBoundingClientRect();
      if (r.width / r.height > 2.02) viat.push(`kuva ${(r.width / r.height).toFixed(2)}:1: ${nimi(k.parentElement)}`);
    }
  }
  if (document.documentElement.scrollWidth > innerWidth) viat.push(`vaakavieritys ${document.documentElement.scrollWidth} > ${innerWidth}`);
  const kulkija = document.createTreeWalker(juuri, NodeFilter.SHOW_TEXT);
  for (let n = kulkija.nextNode(); n; n = kulkija.nextNode()) {
    const e = n.parentElement;
    if (!n.data.trim() || !nakyy(e) || (!e.closest(".pp-alue") && e.closest('[aria-hidden="true"]')) || e.closest('.kr3-sr, .kr3-vh, .tn-pb-vh, .aly-sr, svg, script, style')) continue;
    const pienin = e.closest(".tn-es-laji-teksti, .tn-es-leima") ? 11 : 12; // UI-laatusääntö 3: merkit 11 px
    if (parseFloat(getComputedStyle(e).fontSize) < pienin) viat.push(`teksti ${getComputedStyle(e).fontSize}: ${n.data.trim()}`);
    let laatikko = e;
    while (getComputedStyle(laatikko).display.startsWith("inline") && laatikko !== juuri) laatikko = laatikko.parentElement;
    if (laatikko.closest(".kr3-aikajana")) continue;
    const alue = document.createRange();
    alue.selectNodeContents(n);
    const b = laatikko.getBoundingClientRect();
    for (const r of alue.getClientRects()) if (r.right > b.right + 1 || r.left < b.left - 1) { viat.push(`teksti yli ${Math.ceil(Math.max(r.right - b.right, b.left - r.left))} px: ${n.data.trim()}`); break; }
  }
  for (const a of [...juuri.querySelectorAll("a, button")].filter(nakyy)) {
    const jatke = getComputedStyle(a, "::after");
    const h = jatke.position === "absolute" && jatke.content !== "none" ? 44 : a.getBoundingClientRect().height;
    if (h < 43.5 && !a.closest(".kr3-kasvo, nav.tn-crumbs, [class*=crumb]")) viat.push(`painike ${Math.round(h)} px: ${nimi(a)}`);
  }
  const eka = [...juuri.querySelectorAll('.kr3-osio[id^="osio-"]')].find(nakyy);
  return { viat: [...new Set(viat)], eka: eka ? Math.round(eka.getBoundingClientRect().top + scrollY) : null };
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
      await sivu.goto(`${osoite}/kokoelma/${s}`, { waitUntil: "load" });
      await sivu.evaluate(() => document.fonts.ready);
      tulokset.push({ l, s, ...(await sivu.evaluate(tarkista, koot)) });
    }
  }));
  await selain.close();
  tulokset.sort((a, b) => a.l - b.l || SIVUT.indexOf(a.s) - SIVUT.indexOf(b.s));
  for (const { l, s, viat, eka } of tulokset) console.log(`${viat.length ? "HYLÄTTY" : "ok"}  ${l}  ${s}  ensimmäinen visaosio ${eka} px${viat.map((v) => `\n    ${v}`).join("")}`);
  const hylatyt = tulokset.filter((t) => t.viat.length).length;
  console.log(`${tulokset.length - hylatyt}/${tulokset.length} kunnossa (${moottori})`);
  process.exit(hylatyt ? 1 : 0);
})();
