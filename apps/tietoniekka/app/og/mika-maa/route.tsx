// MIKÄ MAA? — jakokuva 1200 × 630 (Karttapelit 2.4 §8, Heikki 17.12.2026). Tutka koko alalle (pelin tunnus), pieni
// Tietoniekka-merkki. Sama kaikille kierroksille: ei maata, lippua, vihjettä eikä tulosta. Myöhemmin (Mikä maa? 2.0)
// kierroksen siluetti. Aiempi kortti päivän vihjeellä: /og/sivu/mika-maa (käytössä vielä muissa nostoissa).

import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { Merkki } from "../karttamerkki";

export const runtime = "nodejs";

let valmis: Buffer | null = null;
const TAUSTA = "#F2EDE3";

export async function GET() {
  if (!valmis) {
    const lue = (f: string) => readFile(join(process.cwd(), "assets/og", f));
    const [ac, b8] = await Promise.all([lue("archivo-condensed-900.ttf"), lue("barlow-800.woff")]);
    /* Tunnus 640 × 480 (4:3) koko korkeudelle (840 × 630) tunnuksen taustavärille: koko tähtäin näkyy. */
    const tutka = await sharp(join(process.cwd(), "public/20/mika-maa/tunnus.webp"))
      .resize(840, 630).extend({ left: 180, right: 180, background: TAUSTA }).jpeg({ quality: 90 }).toBuffer();
    const img = new ImageResponse(
      (
        <div style={{ width: 1200, height: 630, display: "flex", position: "relative", background: TAUSTA }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/jpeg;base64,${tutka.toString("base64")}`} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630 }} />
          <Merkki peli="Mikä maa?" />
        </div>
      ),
      {
        width: 1200, height: 630,
        fonts: [
          { name: "Archivo Condensed", data: ac, weight: 900, style: "normal" },
          { name: "Barlow", data: b8, weight: 800, style: "normal" },
        ],
      },
    );
    valmis = await sharp(Buffer.from(await img.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  }
  return new Response(new Uint8Array(valmis), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, s-maxage=604800" } });
}
