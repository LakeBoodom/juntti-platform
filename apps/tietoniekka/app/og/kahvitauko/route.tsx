// KAHVITAUKO 1.1 — painoksen jakokuva 1200 × 630: /og/kahvitauko?pvm=YYYY-MM-DD.
// Vain julkaistusta painoksesta (anon + RLS: hyväksytty ja pvm ≤ tänään) ja vain kun pilotti on näkyvissä; muuten 404.
// Kuvassa päiväys ja lööppirivit (tai kannen pääotsikko), ei kysymyksiä, vaihtoehtoja eikä ratkaisuja. Ei tulosta.
// Piirto kuten /og/paivan-visa (Satori, staattiset fontit).
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { onPvm } from "@juntti/kahvitauko";
import { brand } from "@/config/brand";
import { haePainos, kytkinPaalla } from "@/lib/kahvitauko/data";
import { paivays } from "@/lib/kahvitauko/pvm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const POHJA = "#12110E", PAPERI = "#FFF8E9", KELTA = "#FFBC31", HIMMEA = "#C5BDAE", VIIVA = "#3A3429";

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

/** Rivin koko pisimmän sanan ja koko rivin mukaan (sarake 690 px, enintään kaksi riviä; kerroin 0,5 kuten /og/paivan-visa). */
function koko(t: string, max: number) {
  const sana = Math.max(...t.split(/\s+/).map((w) => w.length));
  return Math.floor(Math.min(max, 690 / (sana * 0.5), (690 * 2) / (t.length * 0.5)));
}

const ei = () => new Response("Ei löydy", { status: 404, headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request) {
  const pvm = new URL(req.url).searchParams.get("pvm");
  if (!pvm || !onPvm(pvm) || !(await kytkinPaalla())) return ei();
  const p = await haePainos(pvm, false);
  if (!p || p.luonnos || p.esikatselu) return ei();
  const rivit = (p.loppi.length ? p.loppi : [p.kansi?.paajuttu.rivit.join(" ") ?? ""]).filter(Boolean).slice(0, 5);
  const pv = paivays(p.pvm);

  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", flexDirection: "column", background: POHJA, color: PAPERI }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 64px 22px", background: KELTA, color: "#141310" }}>
          <div style={{ display: "flex", fontFamily: "Archivo Condensed", fontWeight: 900, fontSize: 64, letterSpacing: -1 }}>KAHVITAUKO</div>
          <div style={{ display: "flex", fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: 26, letterSpacing: 3, textTransform: "uppercase" }}>{brand.name}</div>
        </div>
        <div style={{ display: "flex", flex: 1, gap: 52, padding: "34px 64px 44px" }}>
          <div style={{ display: "flex", flexDirection: "column", width: 330, flex: "none", gap: 14 }}>
            <div style={{ display: "flex", fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: 28, letterSpacing: 3, textTransform: "uppercase", color: HIMMEA }}>{pv.viikonpaiva}</div>
            <div style={{ display: "flex", fontFamily: "Archivo Condensed", fontWeight: 900, fontSize: pv.pv.length > 5 ? 132 : 168, lineHeight: 0.82, letterSpacing: -2 }}>{pv.pv}</div>
            {p.juhla && <div style={{ display: "flex", fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: 24, letterSpacing: 2, textTransform: "uppercase", color: KELTA }}>{p.juhla}</div>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
            {rivit.map((r, i) => (
              <div key={i} style={{
                display: "flex", fontFamily: "Archivo SemiCondensed", fontWeight: 800, lineHeight: 1.06,
                fontSize: i === 0 ? koko(r, 56) : koko(r, 34), color: i % 2 ? KELTA : PAPERI,
                padding: i === 0 ? "0 0 10px" : "8px 0", borderTop: i === 0 ? "none" : `1px solid ${VIIVA}`,
              }}>{r}</div>
            ))}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await haeFontit(), headers: { "Cache-Control": "public, max-age=600, s-maxage=3600" } },
  );
}
