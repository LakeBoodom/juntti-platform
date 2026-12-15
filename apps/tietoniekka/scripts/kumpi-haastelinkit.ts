// KUMPI? — vanhojen haastelinkkien tarkistus (Heikki 15.12.2026). Ennen kierrosten monipuolistusta (47cbda2) lähetetty
// haastelinkki (?sarja=…&oikein=…, ei &v=2) on arvottava täsmälleen kuten vanha koodi arpoi. Skripti tulostaa jokaisen
// teeman ja seuran kierrokset (kysymysten tunnisteet) samoilla siemenillä. Aja sama skripti vanhassa koodissa
// (git archive 47cbda2^) ja uudessa samalla tallennetulla datalla ja vertaa tulosteita (diff tai tiiviste).
//
//   node scripts/run-ts.cjs scripts/kumpi-haastelinkit.ts /tmp/kumpi-data.json > uusi.json
//   (vanha puu) node scripts/run-ts.cjs scripts/kumpi-haastelinkit.ts /tmp/kumpi-data.json > vanha.json
//
// Data tallennetaan: node scripts/run-ts.cjs scripts/kumpi-kierrosmittaus.ts --tallenna /tmp/kumpi-data.json
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import * as gen from "@/lib/kumpi/generate";
import { PERUSTEEMAT, SEURAT, TEEMAT, seuraTeema, type Teema } from "@/lib/kumpi/teemat";
import type { KVisa, KumpiData, KumpiKysymys, Vaikeus } from "@/lib/kumpi/tyypit";

const SIEMENIA = 60;
const VISA_SIEMEN = /^nosto-[a-z0-9-]+-visa-([0-9a-f]{8})$/;

type Kierros = (d: KumpiData, t: Teema, s: string, k?: Vaikeus[], a?: KVisa) => KumpiKysymys[];
/* Uusi koodi: vanhojen linkkien generaattori; vanha koodi: sen ainoa generaattori. */
const arvo: Kierros = (gen as unknown as { teeVanhaKierros?: Kierros }).teeVanhaKierros ?? (gen.teeKierros as unknown as Kierros);

/** Sama kuin vanha arvoKierros (lib/kumpi/sivu.ts @ 47cbda2^) ilman datan latausta. */
function vanhaArvonta(data: KumpiData, teema: Teema, siemen: string): string {
  const visa = siemen.match(VISA_SIEMEN)?.[1];
  const alkuVisa = visa ? gen.teemanVisat(data, teema).find((v) => v.id.startsWith(visa)) : undefined;
  const k = arvo(data, teema, siemen, siemen.startsWith("nosto-") ? gen.NOSTO_KAAVA : undefined, alkuVisa);
  return k.length >= 10 ? k.map((q) => `${q.attr}:${q.vaihtoehdot.map((v) => v.id).join("/")}`).join(",") : "-";
}

const data: KumpiData = JSON.parse(readFileSync(process.argv[3], "utf8"));
const teemat: Teema[] = [...PERUSTEEMAT, ...TEEMAT, ...SEURAT.map((s) => seuraTeema(s.slug)!).filter(Boolean)];
const ulos: Record<string, string> = {};
let kierroksia = 0;
for (const t of teemat) {
  const h = createHash("sha256");
  for (let i = 0; i < SIEMENIA; i++) {
    for (const siemen of [`${t.slug}-${(i * 7919 + 13).toString(36).padStart(6, "0").slice(-6)}`, `nosto-${t.slug}-2026-12-${String((i % 28) + 1).padStart(2, "0")}`]) {
      h.update(`${siemen}=${vanhaArvonta(data, t, siemen)};`);
      kierroksia++;
    }
  }
  ulos[t.slug] = h.digest("hex").slice(0, 16);
}
console.log(JSON.stringify({ kierroksia, teemat: ulos }, null, 1));
