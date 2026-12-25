// Promokirjasto yhdeksi HTML-tiedostoksi (Heikki 25.12.2026): tyylit, fontit ja kuvat tiedoston sisään, skriptit pois.
// Tiedosto avautuu ilman verkkoa, esim. Claude Designin lähteeksi.
// Käyttö (sivusto käynnissä): NODE_PATH=$(npm root -g) node scripts/kirjasto-tiedostoksi.cjs http://localhost:3000 promokirjasto.html
const fs = require("node:fs");
const { chromium } = require("playwright");
const [osoite = "http://localhost:3000", tiedosto = "promokirjasto.html"] = process.argv.slice(2);

async function kokoa() {
  const data = new Map();
  const upota = async (url) => {
    if (!data.has(url)) {
      data.set(url, fetch(url).then(async (r) => {
        if (!r.ok) throw new Error(`${r.status} ${url}`);
        const blob = await r.blob();
        return new Promise((ok) => { const l = new FileReader(); l.onload = () => ok(l.result); l.readAsDataURL(blob); });
      }));
    }
    return data.get(url);
  };
  await document.fonts.ready;
  // Tyylit tiedostojen tekstistä, ei cssText-muodosta: selain pudottaa siitä font-lyhenteet, joissa on var().
  const ladatut = [...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family}|${f.weight}|${f.unicodeRange}`.replace(/["'\s]/g, "").toLowerCase());
  const taustat = new Set([...document.querySelectorAll("*")].flatMap((e) => [null, "::before", "::after"].map((p) => getComputedStyle(e, p).backgroundImage)).filter((b) => b !== "none"));
  let css = "";
  for (const t of document.styleSheets) {
    let teksti = t.href ? await (await fetch(t.href)).text() : t.ownerNode.textContent;
    // Vain ladatut fontit mukaan. Selain ilmoittaa fontin samoilla arvoilla kuin @font-face-sääntö.
    const fontit = [...t.cssRules].filter((s) => s instanceof CSSFontFaceRule).map((s) => {
      const d = s.style;
      return `${d.getPropertyValue("font-family")}|${d.getPropertyValue("font-weight") || "normal"}|${d.getPropertyValue("unicode-range") || "U+0-10FFFF"}`.replace(/["'\s]/g, "").toLowerCase();
    });
    let n = 0;
    teksti = teksti.replace(/@font-face\s*\{[^}]*\}/g, (s) => (ladatut.includes(fontit[n++]) ? s : ""));
    for (const u of new Set([...teksti.matchAll(/url\(["']?((?!data:|#)[^"')]+)["']?\)/g)].map((m) => m[1]))) {
      const kokonaan = new URL(u, t.href ?? location.href).href;
      const tarvitaan = /\.woff2$/.test(u) || [...taustat].some((b) => b.includes(kokonaan));
      teksti = teksti.split(u).join(tarvitaan ? await upota(kokonaan) : "data:,");
    }
    css += `${teksti}\n`;
  }
  const sisus = document.querySelector("main.kirjasto");
  for (const i of sisus.querySelectorAll("img")) {
    i.src = await upota(i.currentSrc || i.src);
    i.removeAttribute("srcset"); i.removeAttribute("sizes"); i.removeAttribute("loading");
  }
  for (const i of sisus.querySelectorAll("image")) i.setAttribute("href", await upota(new URL(i.getAttribute("href"), location.href).href));
  for (const a of sisus.querySelectorAll("a[href^='/']")) a.href = `https://${location.host.startsWith("localhost") ? "tietoniekka.fi" : location.host}${a.getAttribute("href")}`;
  let kuori = sisus;
  const luokat = [];
  while ((kuori = kuori.parentElement) && kuori !== document.body) if (kuori.className) luokat.unshift(kuori.className);
  return `<!doctype html><html lang="fi" class="${document.documentElement.className}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Promokirjasto</title><style>${css}</style></head><body class="${document.body.className}">${luokat.map((l) => `<div class="${l}">`).join("")}${sisus.outerHTML}${luokat.map(() => "</div>").join("")}</body></html>`;
}

(async () => {
  const selain = await chromium.launch();
  const sivu = await selain.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await sivu.goto(`${osoite}/kirjasto`, { waitUntil: "load" });
  await sivu.evaluate(async () => {
    for (const i of document.images) i.loading = "eager";
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  });
  const html = await sivu.evaluate(kokoa);
  fs.writeFileSync(tiedosto, html);
  await selain.close();
  console.log(`${tiedosto}: ${(html.length / 2 ** 20).toFixed(1)} Mt`);
})();
