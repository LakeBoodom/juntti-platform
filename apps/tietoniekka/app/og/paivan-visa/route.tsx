// PÄIVÄN VISA 2.0 — jakokuva 1200 × 630 (CD Loppi.dc.html, muoto "og").
//   /og/paivan-visa?pvm=YYYY-MM-DD&t=5   jaettu tulos: leima "5/7"
//   /og/paivan-visa?pvm=YYYY-MM-DD       päivän sivun oma jakokuva (ei leimaa)
// Kuvassa päivämäärä ja lööppirivit, ei kysymyksiä eikä vastauksia. Ilman pvm:ää tämä päivä (Suomen aikaa).
// Satori ei tue muuttuvia fontteja: Archivo Condensed 900 (päivämäärä) ja SemiCondensed 800 (rivit) staattisina.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { brand } from "@/config/brand";
import { helsinginPaiva } from "@/lib/aika";
import { haeLoppi } from "@/lib/tanaan/data";
import { pv2Kaytossa } from "@/lib/tanaan/asetukset";
import { pvmLyhyt, viikonpaiva } from "@/lib/tanaan/pvm";
// Päivämäärä 168 px: "9.12." ≈ 310 px palstassa 330; kaksinumeroinen päivä ("24.12.") ≈ 385 px → 132 px (≈ 302 px). Mitattu 9.12.

export const runtime = "nodejs";

const POHJA = "#131109", KERMA = "#F3ECDD", KULTA = "#E8A320", HIMMEA = "#B5AB96", VIIVA = "#3A3429";

type Fontti = { name: string; data: Buffer; weight: 800 | 900; style: "normal" };
let fontit: Fontti[] | null = null;
async function haeFontit() {
  if (fontit) return fontit;
  const lue = (f: string) => readFile(join(process.cwd(), "assets/og", f));
  const [ac, asc, bc8] = await Promise.all([lue("archivo-condensed-900.ttf"), lue("archivo-semicondensed-800.ttf"), lue("barlow-condensed-800.woff")]);
  fontit = [
    { name: "Archivo Condensed", data: ac, weight: 900, style: "normal" },
    { name: "Archivo SemiCondensed", data: asc, weight: 800, style: "normal" },
    { name: "Barlow Condensed", data: bc8, weight: 800, style: "normal" },
  ];
  return fontit;
}

/** Rivin koko pisimmän sanan ja koko rivin mukaan: sarake 690 px, enintään kaksi riviä (mitattu kerroin 0,5).
 *  CD 52/34 px → 60/38 (kuvan alaosa jäi tyhjäksi); pahin tapaus 5 riviä × 2 riviä ≈ 476 px < 486 px tilaa. */
function koko(t: string, max: number) {
  const sana = Math.max(...t.split(/\s+/).map((w) => w.length));
  return Math.floor(Math.min(max, 690 / (sana * 0.5), (690 * 2) / (t.length * 0.5)));
}

export async function GET(req: Request) {
  if (!pv2Kaytossa()) return new Response("Ei löydy", { status: 404 });
  const sp = new URL(req.url).searchParams;
  const p = sp.get("pvm");
  const pvm = p && /^\d{4}-\d{2}-\d{2}$/.test(p) ? p : helsinginPaiva().iso;
  const t = sp.get("t");
  const leima = t && /^[0-7]$/.test(t) ? `${t}/7` : null;
  const d = await haeLoppi(pvm);
  if (!d || !d.loppi.length) return new Response("Ei löydy", { status: 404 });
  const rivit = d.loppi.slice(0, 5);

  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", flexDirection: "column", padding: "44px 64px 48px", background: POHJA, color: KERMA }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 14, borderBottom: `1px solid ${VIIVA}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: 22, letterSpacing: 4, color: HIMMEA, textTransform: "uppercase" }}>
            <div style={{ width: 13, height: 13, background: KULTA, transform: "rotate(45deg)" }} />
            {brand.name}
          </div>
          <div style={{ display: "flex", fontFamily: "Archivo Condensed", fontWeight: 900, fontSize: 36, letterSpacing: 1 }}>PÄIVÄN VISA</div>
        </div>
        <div style={{ display: "flex", flex: 1, gap: 52, paddingTop: 26 }}>
          <div style={{ display: "flex", flexDirection: "column", width: 330, flex: "none", gap: 14 }}>
            <div style={{ display: "flex", alignSelf: "flex-start", background: KULTA, color: POHJA, fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: 26, letterSpacing: 3, textTransform: "uppercase", padding: "5px 14px 4px", transform: "skewX(-12deg)" }}>
              {viikonpaiva(pvm)}
            </div>
            <div style={{ display: "flex", fontFamily: "Archivo Condensed", fontWeight: 900, fontSize: pvmLyhyt(pvm).length > 5 ? 132 : 168, lineHeight: 0.82, letterSpacing: -2 }}>{pvmLyhyt(pvm)}</div>
            {d.juhla && <div style={{ display: "flex", fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: 24, letterSpacing: 2, textTransform: "uppercase", color: KULTA }}>{d.juhla}</div>}
            {leima && (
              <div style={{ display: "flex", marginTop: "auto", alignSelf: "flex-start", border: `4px solid ${KULTA}`, borderRadius: 10, padding: "10px 18px 9px", fontFamily: "Archivo Condensed", fontWeight: 900, fontSize: 52, lineHeight: 1, transform: "rotate(-5deg)" }}>
                {leima}
              </div>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
            {rivit.map((r, i) => (
              <div key={i} style={{
                display: "flex", fontFamily: "Archivo SemiCondensed", fontWeight: 800, lineHeight: 1.06,
                fontSize: i === 0 ? koko(r, 60) : koko(r, 38), color: i % 2 ? KULTA : KERMA,
                padding: i === 0 ? "0 0 12px" : "10px 0", borderTop: i === 0 ? "none" : `1px solid ${VIIVA}`,
              }}>{r}</div>
            ))}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await haeFontit(), headers: { "Cache-Control": "public, max-age=600, s-maxage=3600" } },
  );
}
