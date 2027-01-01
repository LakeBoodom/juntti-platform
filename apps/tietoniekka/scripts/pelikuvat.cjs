/* PELIKUVAT: etusivun pelikortin kuva promokirjaston kortin kuva-alueesta (vaihe 6c, 1.1.2027). Kuva on sama piirros kuin hubin
   kortissa. Aja, kun kirjaston kuva muuttuu:  node scripts/pelikuvat.cjs http://localhost:3000  (käynnissä oleva sivusto) */
const { chromium } = require("playwright");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

const PELIT = ["sanaetsiva", "kahvisudoku"];
(async () => {
  const selain = await chromium.launch();
  const sivu = await selain.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await sivu.goto(`${process.argv[2]}/kirjasto`, { waitUntil: "load" });
  await sivu.evaluate(() => document.fonts.ready);
  for (const peli of PELIT) {
    const alue = sivu.locator(`[data-ryhma="pelirivi"] [data-promo="${peli}"] .pp-alue`).first();
    /* Ilman tilan merkkiä, pientä tekstiä ja kortin pyöristystä: etusivun kortissa kuva on pieni ja pyöristys kortin oma. */
    await alue.evaluate((e) => {
      e.querySelectorAll(".pp-merkki, .ss-tila").forEach((x) => x.remove());
      for (let x = e; x && !x.matches(".pp-paikka"); x = x.parentElement) { x.style.borderRadius = "0"; x.style.border = "0"; }
    });
    const png = `/tmp/pelikuva-${peli}.png`;
    await alue.screenshot({ path: png });
    const kohde = path.join(__dirname, `../public/20/pelit/kuva/${peli}.webp`);
    execFileSync("python3", ["-c", "import sys,os;from PIL import Image;os.makedirs(os.path.dirname(sys.argv[2]),exist_ok=True);Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],'WEBP',quality=82,method=6)", png, kohde]);
    console.log(kohde, await alue.boundingBox());
  }
  await selain.close();
})();
