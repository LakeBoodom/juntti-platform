// KELIKAMERA — laatukynnysten kalibrointi ja kuvien silmämääräinen tarkistus (Heikki 11.12.2026: "ei kameran nimiä kuvissa").
// Hakee jokaisesta kuvakulmasta tämän päivän klo 12.30 kuvan historiasta (1 s välein, 429-raja), laskee laadun ja tallentaa
// rajatut kuvat kansioon, josta tehdään kontaktiarkit. Ajo: node scripts/run-ts.cjs scripts/kelikamera-laatu.ts <kansio>
import { writeFile, mkdir } from "node:fs/promises";
import { laatu, valmista, kuvaushetki } from "../lib/kelikamera/kuvanhaku";

const kansio = process.argv[process.argv.length - 1];
const OTSAKE = { "Digitraffic-User": "Tietoniekka/1.0", "Accept-Encoding": "gzip" };
const kohteet: { kohde: string; ryhma: string; vastaus: string }[] = JSON.parse(process.env.KK_KOHTEET ?? "[]");
async function main() {
const huomenna = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
const hetki = kuvaushetki(huomenna);
await mkdir(kansio, { recursive: true });
const tulos: unknown[] = [];
for (const k of kohteet) {
  const r = await fetch(`https://tie.digitraffic.fi/api/weathercam/v1/stations/${k.kohde.slice(0, 6)}/history`, { headers: OTSAKE });
  const d = (await r.json()) as { presets?: { id: string; history: { lastModified: string; imageUrl: string }[] }[] };
  const h = (d.presets?.find((p) => p.id === k.kohde)?.history ?? []).sort((a, b) => Math.abs(Date.parse(a.lastModified) - hetki) - Math.abs(Date.parse(b.lastModified) - hetki))[0];
  if (!h) { tulos.push({ ...k, virhe: "ei historiaa" }); continue; }
  await new Promise((r) => setTimeout(r, 800));
  const kuva = Buffer.from(await (await fetch(h.imageUrl, { headers: { "Digitraffic-User": OTSAKE["Digitraffic-User"] } })).arrayBuffer());
  const l = await laatu(kuva);
  const { iso } = await valmista(kuva);
  await writeFile(`${kansio}/${k.kohde}.jpg`, iso);
  tulos.push({ ...k, aika: h.lastModified, ...l });
  console.log(k.kohde, k.vastaus.padEnd(14), h.lastModified.slice(11, 16), JSON.stringify(l));
  await new Promise((r) => setTimeout(r, 800));
}
await writeFile(`${kansio}/laatu.json`, JSON.stringify(tulos, null, 1));
}
void main();
