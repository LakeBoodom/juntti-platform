// SÄÄNIEKKA — bannerien kuvat CD-paketin siluetista: node scripts/saaniekka-kuvat.cjs <Saaniekka-1.0-kansio>
//   public/20/saaniekka/suomi.webp   siluetti läpinäkyvällä pohjalla (etusivun kortit; 70 kt:n SVG:n tilalla)
//   public/20/saaniekka/hero.webp    hubin hero 16:9 (1600 ja 800), Suomen pohjoispuoli lähempää ja kolme arvattavaa paikkaa
//   public/20/saaniekka/kortti.webp  tunnuskuva 4:3 (pelikortit, haku, jakokortti), public/20/rivi/peli-saaniekka.webp 288 × 216
const fs = require("node:fs"), path = require("node:path"), sharp = require("sharp");
const svg = fs.readFileSync(path.join(process.argv[2], "design/assets/suomi-siluetti.svg"), "utf8").replace(/<metadata>[\s\S]*?<\/metadata>/g, "").replace(/<c2pa:[\s\S]*?<\/c2pa:\w+>/g, "");
const sisus = svg.slice(svg.indexOf(">", svg.indexOf("<svg")) + 1, svg.lastIndexOf("</svg>"));
const PISTEET = [[170.9, 101.9], [188.7, 266.4], [210.8, 35.2], [213.3, 99.5], [228.7, 69.9], [242.9, 111.1]];
const piste = ([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#8CCBFF" stroke="#10263A" stroke-width="2.5"/>`;
const merkit = `${PISTEET.map(piste).join("")}<circle cx="242.9" cy="111.1" r="26" fill="none" stroke="#8CCBFF" stroke-width="2" stroke-dasharray="5 5"/>
  <circle cx="272.9" cy="81.1" r="17" fill="#8CCBFF" stroke="#10263A" stroke-width="3"/><path d="M267.6 76.6a5.6 5.6 0 1 1 8.6 4.7c-2 1.3-3.2 2.2-3.2 4.4" fill="none" stroke="#10263A" stroke-width="3.6"/><circle cx="273" cy="90.4" r="2.3" fill="#10263A"/>`;
(async () => {
  const ulos = "public/20/saaniekka";
  await sharp(Buffer.from(svg), { density: 150 }).resize({ height: 900 }).webp({ quality: 82 }).toFile(`${ulos}/suomi.webp`);
  const kortti = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-96 10 560 420" width="1120" height="840"><rect x="-96" y="10" width="560" height="420" fill="#10263A"/>${sisus}${merkit}</svg>`);
  await sharp(kortti).resize(800, 600).webp({ quality: 84 }).toFile(`${ulos}/kortti.webp`);
  await sharp(kortti).resize(288, 216).webp({ quality: 84 }).toFile("public/20/rivi/peli-saaniekka.webp");
  const kysymys = ([x, y]) => `<circle cx="${x}" cy="${y}" r="10.5" fill="#8CCBFF" stroke="#10263A" stroke-width="3"/><g transform="translate(${x + .4} ${y - .6}) scale(.72)"><path d="M-5.3 -4.6a5.6 5.6 0 1 1 8.6 4.7c-2 1.3-3.2 2.2-3.2 4.4" fill="none" stroke="#10263A" stroke-width="3.6"/><circle cx="0" cy="9.2" r="2.4" fill="#10263A"/></g>`;
  const hero = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-35 12 444 250" width="1600" height="900"><rect x="-60" y="0" width="500" height="280" fill="#10263A"/>${sisus}${[[176, 100], [224, 72], [222, 190]].map(kysymys).join("")}</svg>`);
  await sharp(hero).resize(1600, 900).webp({ quality: 82 }).toFile(`${ulos}/hero.webp`);
  await sharp(hero).resize(800, 450).webp({ quality: 82 }).toFile(`${ulos}/hero-800.webp`);
  for (const f of [`${ulos}/hero.webp`, `${ulos}/hero-800.webp`, `${ulos}/suomi.webp`, `${ulos}/kortti.webp`, "public/20/rivi/peli-saaniekka.webp"]) console.log(f, Math.round(fs.statSync(f).size / 1024), "kt");
})();
