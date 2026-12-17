// KELIKAMERA 1.6 — kierroksen oma jakokuva 1200 × 630 (Heikki 17.12.2026). /og/kelikamera/2026-12-17
//   - Päivän oikea kelikamerakuva koko kuvan kokoisena (pelikuva 1280 × 673 ≈ sama kuvasuhde). Kuvassa ovat jo pelin peitot:
//     kameranimi rajattu ja paikannimet pikselöity kuvanhaussa (lib/kelikamera/kuvanhaku.ts), joten paikka ei paljastu.
//   - Teippi KELIKAMERA + kierroksen päivä, pieni Tietoniekka-tunnus ja kuvalähde lisensseineen. Ei kysymystä, ohjeita,
//     paikkaa eikä tulosta.
//   - Päivä osoitteessa → oma osoite jokaiselle kierrokselle (WhatsAppin välimuisti). Tuotannossa vain julkaistu päivä
//     (≤ tänään Helsingissä, RLS sama): tulevan kameran kuva ei aukea. Muuten ohjataan pelin yleiseen jakokuvaan.
//   - JPEG (sharp): valokuva PNG:nä olisi yli megatavun, WhatsApp jättää liian ison kuvan näyttämättä.

import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { helsinginPaiva } from "@/lib/aika";
import { kelikameraKierros, kkEsikatselu } from "@/lib/kelikamera/data";
import { KK_JULKAISU, onJulkaisupaiva } from "@/lib/kelikamera/kelikamera";

export const runtime = "nodejs";

const W = 1200, H = 630;
const TEIPPI = "#EEE1BC", TEIPPI_T = "#0E3657", KERMA = "#F5F0E6", KULTA = "#E8A320";

let fontit: { name: string; data: Buffer; weight: 800 | 900; style: "normal" }[] | null = null;
async function haeFontit() {
  if (fontit) return fontit;
  const lue = (f: string) => readFile(join(process.cwd(), "assets/og", f));
  const [ac, b8] = await Promise.all([lue("archivo-condensed-900.ttf"), lue("barlow-800.woff")]);
  fontit = [
    { name: "Archivo Condensed", data: ac, weight: 900, style: "normal" },
    { name: "Barlow", data: b8, weight: 800, style: "normal" },
  ];
  return fontit;
}

const yleinen = (req: Request) => Response.redirect(new URL("/og/sivu/kelikamera", req.url), 302);

export async function GET(req: Request, { params }: { params: Promise<{ pvm: string }> }) {
  const { pvm } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pvm) || pvm < KK_JULKAISU || !onJulkaisupaiva(pvm)) return yleinen(req);
  const esi = kkEsikatselu();
  if (!esi && pvm > helsinginPaiva().iso) return yleinen(req);
  const k = await kelikameraKierros(pvm, esi);
  if (!k || k.iso !== pvm) return yleinen(req);
  const r = await fetch(k.kuva.src);
  if (!r.ok) return yleinen(req);
  /* Kuva valmiiksi 1200 × 630:ksi (cover): satori ei rajaa, ja pienempi data-URI nopeuttaa piirtoa. */
  const kuva = await sharp(Buffer.from(await r.arrayBuffer())).resize(W, H, { fit: "cover", position: "centre" }).jpeg({ quality: 90 }).toBuffer();
  const [v, kk, pv] = pvm.split("-").map(Number);

  const png = new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", position: "relative", background: "#0b0904" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/jpeg;base64,${kuva.toString("base64")}`} width={W} height={H} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
        {/* Alareunan tummennus tunnukselle ja lähteelle. */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, display: "flex", backgroundImage: "linear-gradient(180deg, rgba(11,9,4,0) 0%, rgba(11,9,4,0.78) 100%)" }} />
        {/* Teippi kuten pelissä: KELIKAMERA ja kierroksen päivä. */}
        <div style={{ position: "absolute", left: 34, top: 30, display: "flex", alignItems: "center", gap: 22, height: 84, padding: "0 30px",
          background: TEIPPI, color: TEIPPI_T, transform: "rotate(-2deg)", boxShadow: "0 4px 10px rgba(0,0,0,0.35)",
          fontFamily: "Archivo Condensed", fontWeight: 900, fontSize: 54, letterSpacing: 4 }}>
          <span>KELIKAMERA</span>
          <span style={{ width: 4, height: 44, background: TEIPPI_T, opacity: 0.35 }} />
          <span>{`${pv}.${kk}.${v}`}</span>
        </div>
        <div style={{ position: "absolute", left: 36, bottom: 26, display: "flex", fontFamily: "Archivo Condensed", fontWeight: 900, fontSize: 34, letterSpacing: 1 }}>
          <span style={{ color: KULTA }}>TIETO</span>
          <span style={{ color: KERMA }}>NIEKKA</span>
        </div>
        <div style={{ position: "absolute", right: 36, bottom: 30, display: "flex", fontFamily: "Barlow", fontWeight: 800, fontSize: 20, color: "rgba(245,240,230,0.86)" }}>
          Kuva: Fintraffic / digitraffic.fi, CC BY 4.0
        </div>
      </div>
    ),
    { width: W, height: H, fonts: await haeFontit() },
  );
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
  });
}
