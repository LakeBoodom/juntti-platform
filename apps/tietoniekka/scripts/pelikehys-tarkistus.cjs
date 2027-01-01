// PELIKEHYS K1–K4 -tarkistus (TOTEUTUSBRIEF §4, 20.10.2026) WebKitillä ja Chromiumilla.
// Jokaisen pelin aloitusnäkymä leveyksillä 320/375/390/430 × 844:
//   - tekstin ylivuoto (Range-pohjainen, KORTTISÄÄNTÖ) pk-*-teksteille, vaakavieritys
//   - pääpainike (.pk-aloitus .pk-nappi) ja valinta näkyvät ilman vieritystä (alareuna ≤ 844)
//   - paluulinkki kotikokoelmaan (.pk-paluu href) ja kosketuskohteet ≥ 44 px kehyksen osissa
//   - Megavisan tulos: läpikäynti kiinni, kohteet ≥ 44 px, K4 v2 -järjestys, ei ylivuotoa
// Päivitetty 16.12.2026 nykyiseen sovellukseen (Pelinäkymät 1.5, hubit, reittipelien intro), ks. PELIT-listan kommentti.
//   - Aloita-napin jälkeen pelinäkymän palkki: nimi ja tila mahtuvat, palkki 56 px, paluurivi piilossa mobiilissa
// Käyttö (playwright erillisessä kansiossa, ks. korttisaanto-webkit.cjs):
//   NODE_PATH=/tmp/wk/node_modules node apps/tietoniekka/scripts/pelikehys-tarkistus.cjs <perus-URL> [webkit|chromium]
// Chromium ajetaan koneen Chromella (CHROME_PATH tai macOS-oletuspolku).
// Megan läpipeluu kirjoittaa quiz_plays-rivin session_id:llä "testi-claude-pelikehys" → poista testin jälkeen.
const pw = require("playwright");
const BASE = process.argv[2];
const MOOTTORI = process.argv[3] || "webkit";
// Aloitustyypit:
//   k2    = K2-aloitus (.pk-aloitus .pk-nappi): Tupla tai kuitti -aihe, Järjestä-pakat, Megavisat.
//   intro = reittipelien valintanäkymä (.kv-cta, Karttapelit 2.4, 17.12.2026; ent. .rh-cta): Kuntaliitos, Rajanaapurit; ei K2-aloitusta.
//   lauta = alkaa suoraan laudalta (Heikki 21.10.2026): Vaalipiiriketju, Kelikamera 1.5 (16.12.2026); ei K2-aloitusta.
// Paluu (K1) on pelin oman perheen hubiin (nuolisääntö, Heikki 31.12.2026): tietopelit → /peli/tietopelit, karttapelit → /peli/karttapelit.
// /peli/tupla-tai-kuitti on hub-sivu (HUB-RUNKO 12.11.2026) eikä pelin aloitus → aiheen aloitus tarkistetaan SM-liigasta.
// /peli/ikajarjestys ohjaa Järjestä-hubiin (31.10.2026) → henkilöpakka tarkistetaan suoraan.
const PELIT = [
  ["/peli/tupla-tai-kuitti/sm-liiga", "/peli/tietopelit", "k2"],
  ["/peli/kuntaliitos", "/peli/karttapelit", "intro"],
  ["/peli/rajanaapurit", "/peli/karttapelit", "intro"],
  ["/peli/vaalipiiriketju", "/peli/karttapelit", "lauta"],
  ["/peli/jarjesta/tunnetut-suomalaiset", "/peli/tietopelit", "lauta"],
  ["/peli/jarjesta/paaministerit", "/peli/tietopelit", "lauta"],
  ["/peli?mega=suuri-mega-50", "/peli/porukalle", "k2"],
  ["/peli/kelikamera", "/peli/karttapelit", "lauta"],
  ["/peli/kartanlukija", "/peli/karttapelit", "lauta"],
  // Älypelit 1.0 (18.12.2026): kaikki alkavat suoraan laudalta.
  ["/peli/alypelit/kerrostalokyttaaja", "/peli/alypelit", "lauta"],
  ["/peli/alypelit/sanaetsiva", "/peli/alypelit", "lauta"],
  ["/peli/alypelit/kahvisudoku", "/peli/alypelit", "lauta"],
  ["/peli/alypelit/sanasokkelo", "/peli/alypelit", "lauta"],
  ["/peli/alypelit/etsi-virhe", "/peli/tietopelit", "lauta"],
  ["/peli/alypelit/loyda-yhteys", "/peli/tietopelit", "lauta"],
  ["/peli/alypelit/joukko", "/peli/tietopelit", "lauta"],
  ["/peli/alypelit/leffailta", "/peli/alypelit", "lauta"],
];
// Aloituselementti tyypeittäin. Haetaan ensimmäinen NÄKYVÄ osuma: Vaalipiiriketjun desktop-pino on DOMissa piilotettuna
// myös mobiilissa (vpk-vain-levea), mobiilin lauta on .vpk-ruudukko.
const ALOITUS = { k2: ".pk-aloitus .pk-nappi", intro: ".kv-cta", lauta: ".vpk-ruudukko, .vpk-pino, .vpk-ketju, .kk-lauta15, .aly-lauta" };
const LEVEYDET = [320, 375, 390, 430];
const TEKSTI = ".pk-h1,.pk-lause,.pk-peli,.pk-tila,.pk-paluu,.pk-nappi,.pk-vaihtoehto,.pk-alarivi,.pk-ohje summary,.pk-valinta legend";
(async () => {
  const b = MOOTTORI === "chromium"
    ? await pw.chromium.launch({ executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" })
    : await pw.webkit.launch();
  let virheita = 0;
  for (const [polku, koti, tyyppi] of PELIT) for (const w of LEVEYDET) {
    const ctx = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, isMobile: MOOTTORI === "webkit", hasTouch: true });
    const p = await ctx.newPage();
    let r = null;
    for (let yritys = 0; yritys < 3 && !r; yritys++) {
      try { r = await p.goto(`${BASE}${polku}`, { waitUntil: "load", timeout: 60000 }); } catch (e) { if (yritys === 2) throw e; }
    }
    await p.waitForTimeout(700);
    await p.evaluate(() => document.fonts.ready);
    const lauta = tyyppi === "lauta";
    const t = await p.evaluate(([TEKSTI, koti, tyyppi, aloitus]) => {
      const lauta = tyyppi === "lauta";
      const virheet = [];
      const blokki = (el) => { let x = el; while (x && getComputedStyle(x).display.startsWith("inline")) x = x.parentElement; return x; };
      document.querySelectorAll(TEKSTI).forEach((el) => {
        const cs = getComputedStyle(el); if (cs.display === "none" || !el.getClientRects().length) return;
        if (cs.textOverflow === "ellipsis") { if (el.scrollWidth > el.clientWidth + 1) virheet.push(`katkaistu "${el.textContent.trim().slice(0, 30)}"`); return; }
        const rg = document.createRange(); rg.selectNodeContents(el);
        const bl = blokki(el), bb = bl.getBoundingClientRect(), bc = getComputedStyle(bl);
        const vas = bb.left + parseFloat(bc.paddingLeft) + parseFloat(bc.borderLeftWidth) - 0.5;
        const oik = bb.right - parseFloat(bc.paddingRight) - parseFloat(bc.borderRightWidth) + 0.5;
        const yli = [...rg.getClientRects()].filter((q) => q.width > 0 && (q.left < vas || q.right > oik));
        if (yli.length) virheet.push(`ylivuoto ${el.className.split(" ")[0]} "${el.textContent.trim().slice(0, 30)}"`);
      });
      const hs = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      if (hs > 0) virheet.push(`vaakavieritys ${hs}px`);
      const nappi = [...document.querySelectorAll(aloitus)].find((el) => el.getClientRects().length && el.getBoundingClientRect().height > 0);
      const ala = nappi ? Math.round((lauta ? nappi.getBoundingClientRect().top : nappi.getBoundingClientRect().bottom) + scrollY) : null;
      if (!nappi) virheet.push(lauta ? "ei pelilautaa" : "ei aloitusnappia");
      else if (ala > 844) virheet.push(`${lauta ? "lauta alkaa" : "nappi alareuna"} ${ala} > 844`);
      if (tyyppi !== "k2" && document.querySelector(".pk-aloitus")) virheet.push(`K2-aloitus näkyy (${tyyppi})`);
      const valinta = document.querySelector(".pk-aloitus .pk-valinta");
      if (valinta && valinta.getBoundingClientRect().bottom + scrollY > 844) virheet.push("valinta ei mahdu");
      const paluu = document.querySelector(".pk-paluu");
      if (!paluu || paluu.getAttribute("href") !== koti) virheet.push(`paluu ${paluu && paluu.getAttribute("href")} ≠ ${koti}`);
      document.querySelectorAll(".pk-palkki a,.pk-aloitus button,.pk-aloitus a.pk-nappi,.pk-vaihtoehto,.pk-ohje summary,.pk-valikko,.kv-cta,.kv-alueet a").forEach((el) => {
        const q = el.getBoundingClientRect(); if (!q.width) return;
        if (q.height < 43.5) virheet.push(`kohde ${Math.round(q.height)}px "${el.textContent.trim().slice(0, 20)}"`);
      });
      const h1 = document.querySelector(".pk-h1");
      return { virheet, ala, h1: h1 ? getComputedStyle(h1).fontSize : null };
    }, [TEKSTI, koti, tyyppi, ALOITUS[tyyppi]]);
    if (r.status() !== 200) t.virheet.push(`HTTP ${r.status()}`);
    // Pelinäkymä: Aloita → palkin teksti ja korkeus.
    // Megavisan pelinäkymä on tavallisen visan HUD (K3, ei pelipalkkia) → vain aloitus tarkistetaan.
    if (t.ala != null && !polku.includes("mega=")) {
      if (!lauta) await Promise.all([p.waitForLoadState("load").catch(() => {}), p.click(`${ALOITUS[tyyppi]} >> visible=true`)]);
      await p.waitForTimeout(2500);
      const peli = await p.evaluate(() => {
        const v = [];
        const palkki = document.querySelector(".pk-palkki");
        if (!palkki) return ["ei palkkia pelissä"];
        const rivi = palkki.querySelector(".pk-palkki-rivi").getBoundingClientRect();
        if (Math.round(rivi.height) !== 56) v.push(`palkki ${Math.round(rivi.height)}px`);
        palkki.querySelectorAll(".pk-tunnus,.pk-peli,.pk-tila").forEach((el) => {
          const q = el.getBoundingClientRect(); if (!q.width) return;
          const rg = document.createRange(); rg.selectNodeContents(el);
          const yli = [...rg.getClientRects()].some((x) => x.width > 0 && (x.right > q.right + 0.5 || x.left < q.left - 0.5 || x.bottom > rivi.bottom + 0.5));
          if (yli) v.push(`pelissä ylivuoto "${el.textContent.trim()}"`);
        });
        const paluu = palkki.querySelector(".pk-paluu");
        if (palkki.hasAttribute("data-pelissa") && innerWidth < 900 && paluu && paluu.getClientRects().length) v.push("paluurivi näkyy pelissä");
        return v.concat(palkki.hasAttribute("data-pelissa") ? [] : ["ei pelissa-tilaa"]).map((x) => `${x} [${(palkki.querySelector(".pk-tila") || {}).textContent || "-"}]`);
      });
      t.virheet.push(...peli.filter((x) => !x.startsWith("ei pelissa-tilaa")));
      t.pelissa = peli.some((x) => x.startsWith("ei pelissa-tilaa")) ? "ei tilaa" : "tila ok";
    }
    virheita += t.virheet.length;
    console.log(`${MOOTTORI} ${polku} ${w}: nappi ${t.ala}px h1 ${t.h1} pelissä ${t.pelissa}${t.virheet.length ? " ✗ " + t.virheet.join("; ") : " ✓"}`);
    await ctx.close();
  }
  // Megavisan K4-tulos: pelataan lyhin mega läpi (ensimmäinen vastaus joka kerta) ja mitataan tulos + läpikäynti.
  for (const w of LEVEYDET) {
    const ctx = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, isMobile: MOOTTORI === "webkit", hasTouch: true });
    // Testipelaus kirjautuu quiz_plays-tauluun: tunniste, jolla rivit löytyvät ja poistetaan (Heikki 22.10.2026).
    await ctx.addInitScript(() => { try { localStorage.setItem("tn_session_id", "testi-claude-pelikehys"); } catch {} });
    const p = await ctx.newPage();
    p.on("dialog", (d) => d.accept());
    await p.goto(`${BASE}/peli?mega=maailman-kolkat-mega&aloita=1`, { waitUntil: "load", timeout: 60000 });
    // Pelinäkymät 1.5 (15.12.2026, components/tn20/peli15): vaihtoehto .tg-vaihtoehto (lukittu = aria-disabled), jatko .tg-jatko.
    for (let i = 0; i < 80 && !(await p.$(".pk-tulos")); i++) {
      const ans = await p.$('.tg-vaihtoehto:not([disabled]):not([aria-disabled="true"])');
      if (ans) { await ans.click().catch(() => {}); await p.waitForTimeout(250); }
      const seur = await p.$(".tg-jatko");
      if (seur) { await seur.click().catch(() => {}); await p.waitForTimeout(250); }
    }
    const v = await p.evaluate(async (TEKSTI) => {
      const out = [];
      const t = document.querySelector(".pk-tulos");
      if (!t) return ["ei tulosta"];
      const d = t.querySelector(".pk-lapikaynti");
      if (!d) out.push("ei läpikäyntiä");
      else {
        if (d.open) out.push("läpikäynti auki oletuksena");
        const sm = d.querySelector("summary");
        if (!/Näytä vastauksesi \(\d+\)/.test(sm.textContent)) out.push(`summary "${sm.textContent.trim()}"`);
        if (sm.getBoundingClientRect().height < 43.5) out.push("summary < 44 px");
        d.open = true; await new Promise((r) => setTimeout(r, 100));
        d.querySelectorAll(".tng-sum,.tng-ghost").forEach((el) => { if (el.getBoundingClientRect().height < 43.5) out.push(`ruutu ${Math.round(el.getBoundingClientRect().height)} px`); });
      }
      // K4 (PeliTulos): tulos → läpikäynti → jatko (lime) → Jaa-painike → pelin omat linkit → Pelaa seuraavaksi (PELINÄKYMÄSÄÄNNÖT 5, Heikki 16.12.2026).
      const K4 = ["pk-tulos-tulos", "pk-lapikaynti", "pk-jatka", "sks-toiminto", "pk-tulos-linkit", "pk-seuraava"];
      const jarj = [...t.querySelectorAll(K4.map((k) => "." + k).join(","))].map((e) => K4.find((k) => e.classList.contains(k)));
      if (jarj.join(",") !== K4.join(",")) out.push(`järjestys ${jarj.join(",")}`);
      if (!t.querySelector(".pk-tulos-linkit a, .pk-tulos-linkit button")) out.push("ei omia linkkejä");
      t.querySelectorAll(".pk-tulos-linkit a, .pk-tulos-linkit button, .pk-pelikortti").forEach((el) => { const q = el.getBoundingClientRect(); if (q.width && q.height < 43.5) out.push(`kohde ${Math.round(q.height)} px "${el.textContent.trim().slice(0, 20)}"`); });
      t.querySelectorAll(".pk-tulos-luku,.pk-tulos-taso,.pk-tulos-ala,.pk-pelikortti-nimi,.pk-pelikortti-kuvaus,.tng-sumtext,.tng-sumlabel,.tng-ghost,.pk-lapikaynti summary,.pk-tulos-linkit a,.pk-tulos-linkit button").forEach((el) => {
        const rg = document.createRange(); rg.selectNodeContents(el);
        let bl = el; while (getComputedStyle(bl).display.startsWith("inline")) bl = bl.parentElement;
        const q = bl.getBoundingClientRect();
        if ([...rg.getClientRects()].some((x) => x.width > 0 && (x.right > q.right + 0.5 || x.left < q.left - 0.5))) out.push(`ylivuoto "${el.textContent.trim().slice(0, 30)}"`);
      });
      const hs = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      if (hs > 0) out.push(`vaakavieritys ${hs}px`);
      return out;
    }, TEKSTI);
    virheita += v.length;
    console.log(`${MOOTTORI} mega-tulos ${w}:${v.length ? " ✗ " + v.join("; ") : " ✓"}`);
    await ctx.close();
  }
  await b.close();
  console.log(virheita ? `${virheita} virhettä` : "0 virhettä");
})();
