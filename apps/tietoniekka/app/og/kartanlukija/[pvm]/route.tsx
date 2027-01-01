// KARTANLUKIJAN PROMOKUVA (Heikki 1.1.2027): hyväksytty tienviittakuva, jossa on päivän ensimmäisen paikan oikeat ajomatkat.
// /og/kartanlukija/2027-01-01 → 1200 × 900 WebP, ?koko=pysty → 1000 × 1250 (hubin hero tietokoneella: viitta kokonaan, taivasta lisää). Viitta on pelissä heti näkyvissä, joten kuva ei paljasta vastausta. Tuotannossa vain
// julkaistu päivä; muuten ja virheessä ohjataan vakiokuvaan /20/kartanlukija/kortti.webp. Taustana on sama kuva, kyltti piirretään päälle.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { helsinginPaiva } from "@/lib/aika";
import { KA_ALKU } from "@/lib/kartanlukija/kartanlukija";
import { paivanPaikat } from "@/lib/kartanlukija/kierros";

export const runtime = "nodejs";

const W = 1200, H = 900, TAIVAS = "#8fcbe3";
let osat: Promise<[Buffer, Buffer]> | null = null;
const lue = (f: string) => readFile(join(process.cwd(), "assets/og", f));
const vakio = (req: Request) => Response.redirect(new URL("/20/kartanlukija/kortti.webp", req.url), 302);

export async function GET(req: Request, { params }: { params: Promise<{ pvm: string }> }) {
  const { pvm } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pvm) || Number.isNaN(Date.parse(pvm)) || pvm < KA_ALKU) return vakio(req);
  if (process.env.VERCEL_ENV === "production" && pvm > helsinginPaiva().iso) return vakio(req);
  const pysty = new URL(req.url).searchParams.get("koko") === "pysty";
  const w = pysty ? 1000 : W, h = pysty ? 1250 : H;
  try {
    const [tausta, fontti] = await (osat ??= Promise.all([lue("kartanlukija-tausta.jpg"), lue("barlow-700.woff")]));
    const viitat = paivanPaikat(pvm)[0].viitat;
    /* Kyltin sisäleveys 770 px. Barlow 700: versaali enintään ~0,66 em, luku ja km ~2,7 em, väli 0,3 em. "LAPPEENRANTA 235 km" → 70 px. */
    const koko = Math.min(100, ...viitat.map(([n]) => Math.floor(770 / (n.length * 0.66 + 3))));
    const png = new ImageResponse(
      (
        <div style={{ width: w, height: h, display: "flex", position: "relative", overflow: "hidden", background: TAIVAS }}>
          <div style={{ width: W, height: H, display: "flex", position: "absolute", left: (w - W) / 2, top: h - H }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/jpeg;base64,${tausta.toString("base64")}`} width={W} height={H} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
          <div style={{ position: "absolute", left: 170, top: 240, width: 860, height: 384, display: "flex", flexDirection: "column", justifyContent: "space-around",
            padding: "12px 45px", borderRadius: 10, background: "#0554ad", color: "#fff", fontFamily: "Barlow", fontWeight: 700, fontSize: koko, lineHeight: 1 }}>
            {viitat.map(([n, km]) => (
              <div key={n} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span>{n.toUpperCase()}</span>
                <span style={{ display: "flex", alignItems: "baseline" }}>{km}<span style={{ fontSize: koko * 0.76, marginLeft: koko * 0.2 }}>km</span></span>
              </div>
            ))}
          </div>
          </div>
        </div>
      ),
      { width: w, height: h, fonts: [{ name: "Barlow", data: fontti, weight: 700, style: "normal" }] },
    );
    const webp = await sharp(Buffer.from(await png.arrayBuffer())).webp({ quality: 84 }).toBuffer();
    return new Response(new Uint8Array(webp), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch (e) {
    osat = null;
    console.error("kartanlukijan promokuva", e);
    return vakio(req);
  }
}
