// KELIKAMERA — kuntien keskipisteet etäisyyspalautteeseen (brief 11.12.2026: "keskipiste lasketaan kunnat.geom_geojson-polygonista").
// Ajo: NEXT_PUBLIC_SUPABASE_URL=… NEXT_PUBLIC_SUPABASE_ANON_KEY=… node scripts/kelikamera-kunnat.mjs → lib/kelikamera/kunnat.json
// Keskipiste = monikulmion pinta-alalla painotettu painopiste (suurimmat osat painavat, saaret eivät siirrä sitä merelle).
// Laskenta tasokoordinaateissa, joissa pituusaste kerrotaan cos(lat0):lla, jotta Lapin kunnat eivät vinoudu.
import { writeFile } from "node:fs/promises";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const r = await fetch(`${url}/rest/v1/kunnat?select=code,name_fi,maakunta,geom_geojson&order=name_fi`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
if (!r.ok) throw new Error(`kunnat ${r.status}`);
const rivit = await r.json();

function painopiste(geom) {
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
  const lat0 = polys.flat(3).filter((_, i) => i % 2 === 1).reduce((a, b, _, x) => a + b / x.length, 0);
  const k = Math.cos((lat0 * Math.PI) / 180);
  let A = 0, X = 0, Y = 0;
  for (const poly of polys) for (const [ri, rengas] of poly.entries()) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < rengas.length - 1; i++) {
      const [x0, y0] = [rengas[i][0] * k, rengas[i][1]], [x1, y1] = [rengas[i + 1][0] * k, rengas[i + 1][1]];
      const c = x0 * y1 - x1 * y0;
      a += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c;
    }
    // Ulkorengas lisää, reiät vähentävät (etumerkki itseisarvosta riippumatta kiertosuunnasta).
    const s = ri === 0 ? Math.sign(a) || 1 : -(Math.sign(a) || 1);
    A += (s * a) / 2; X += (s * cx) / 6; Y += (s * cy) / 6;
  }
  return { lat: +(Y / A).toFixed(4), lon: +((X / A) / k).toFixed(4) };
}

const kunnat = rivit.map((r) => ({ k: r.code, n: r.name_fi, m: r.maakunta, ...painopiste(r.geom_geojson) }));
await writeFile(new URL("../lib/kelikamera/kunnat.json", import.meta.url), JSON.stringify({ lahde: "Kuntarajat: Tilastokeskus (CC BY 4.0), keskipisteet laskettu " + new Date().toISOString().slice(0, 10), kunnat }) + "\n");
console.log(kunnat.length, kunnat.find((x) => x.n === "Inari"), kunnat.find((x) => x.n === "Enontekiö"), kunnat.find((x) => x.n === "Helsinki"));
