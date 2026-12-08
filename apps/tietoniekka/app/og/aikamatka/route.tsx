// AIKAMATKA — hubin jakokuva 1200 × 630 (CD "Aikamatka – mainosbannerit", Jakokuva-1200x630; Heikki 7.12.2026).
// Kuva vasemmalla (Aikamatka-sivun herokuva), häivytys oikealle; kortti oikealla: tunnus, nimi, otsikko, kehote,
// vuosirulla paikallaan, vuosiväli ja osoite. Vuosiväli pelattavista vuosista (ei kovakoodattuna); jos kanta ei vastaa,
// väli jätetään pois. Satori ei osaa WebP:tä → kuva sharpilla JPEG:ksi. Fontit assets/og (Archivo 900 = CD:n 800 lähin).
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { brand } from "@/config/brand";
import { AIKAMATKA_POLKU } from "@/lib/aikamatka";
import { haeVuodet } from "@/lib/aikamatkaKortit";

export const runtime = "nodejs";
export const revalidate = 3600;

const POHJA = "#131109", KERMA = "#F4EFE4", HEIKKO = "#D9D1C2", PIENI = "#C9BFAD", KULTA = "#E8A320", REUNA = "#5A4A22", LAATTA = "#1A1712";
const VUOSI = 1995; // CD:n rullan vuosi

type Fontti = { name: string; data: Buffer; weight: 700 | 800 | 900; style: "normal" };
let fontit: Fontti[] | null = null;
async function haeFontit() {
  if (fontit) return fontit;
  const lue = (f: string) => readFile(join(process.cwd(), "assets/og", f));
  const [a9, b7, bc8] = await Promise.all([lue("archivo-900.woff"), lue("barlow-700.woff"), lue("barlow-condensed-800.woff")]);
  fontit = [
    { name: "Archivo", data: a9, weight: 900, style: "normal" },
    { name: "Barlow", data: b7, weight: 700, style: "normal" },
    { name: "Barlow Condensed", data: bc8, weight: 800, style: "normal" },
  ];
  return fontit;
}

async function kuva(origin: string): Promise<string | null> {
  try {
    const r = await fetch(new URL("/20/aikamatka/hero.webp", origin));
    if (!r.ok) return null;
    const raw = Buffer.from(await r.arrayBuffer());
    /* 800 × 630 cover, kohdistus 63 % / 30 % (CD). */
    const meta = await sharp(raw).metadata();
    const sw = meta.width ?? 1672, sh = meta.height ?? 941;
    const s = Math.max(800 / sw, 630 / sh);
    const rw = Math.round(sw * s), rh = Math.round(sh * s);
    const out = await sharp(raw).resize(rw, rh)
      .extract({ left: Math.round((rw - 800) * 0.63), top: Math.round((rh - 630) * 0.3), width: 800, height: 630 })
      .jpeg({ quality: 84 }).toBuffer();
    return `data:image/jpeg;base64,${out.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Yksi rullan laatta: keskellä numero, ylä- ja alanaapuri pilkottavat ja häivytetään laatan väriin. */
function Laatta({ n }: { n: number }) {
  const rivi = 49;
  const numero = (d: number, y: number, vari: string) => (
    <div style={{ position: "absolute", left: 0, width: 64, top: y, height: rivi, display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "Archivo", fontWeight: 900, fontSize: 48, color: vari }}>{String(d)}</div>
  );
  const nuoli = (ylos: boolean) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={KULTA} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={ylos ? "M6 15 L12 9 L18 15" : "M6 9 L12 15 L18 9"} />
    </svg>
  );
  const keski = (80 - rivi) / 2;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      {nuoli(true)}
      <div style={{ position: "relative", display: "flex", width: 64, height: 80, borderRadius: 11, background: LAATTA, border: `1px solid ${REUNA}`, overflow: "hidden" }}>
        {numero((n + 1) % 10, keski - rivi, "rgba(232,163,32,0.55)")}
        {numero(n, keski, KULTA)}
        {numero((n + 9) % 10, keski + rivi, "rgba(232,163,32,0.55)")}
        <div style={{ position: "absolute", left: 0, top: 0, width: 64, height: 80, display: "flex",
          backgroundImage: "linear-gradient(to bottom, rgba(26,23,18,0.95), rgba(26,23,18,0) 32%, rgba(26,23,18,0) 68%, rgba(26,23,18,0.95))" }} />
      </div>
      {nuoli(false)}
    </div>
  );
}

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const [kuvaUri, vuodet, f] = await Promise.all([kuva(origin), haeVuodet().catch(() => []), haeFontit()]);
  const min = vuodet[0]?.vuosi, max = vuodet[vuodet.length - 1]?.vuosi;
  const vuosi = vuodet.some((v) => v.vuosi === VUOSI) ? VUOSI : max ?? VUOSI;
  const osoite = `${new URL(brand.url).host}${AIKAMATKA_POLKU}`;

  return new ImageResponse(
    (
      <div style={{ position: "relative", width: 1200, height: 630, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 48, background: POHJA, color: KERMA }}>
        {kuvaUri && (
          <div style={{ position: "absolute", left: 0, top: 0, width: 800, height: 630, display: "flex" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={kuvaUri} width={800} height={630} alt="" />
            <div style={{ position: "absolute", left: 0, top: 0, width: 800, height: 630, display: "flex",
              backgroundImage: `linear-gradient(to right, rgba(19,17,9,0) 62%, ${POHJA} 100%)` }} />
          </div>
        )}
        <div style={{ position: "relative", width: 440, display: "flex", flexDirection: "column", gap: 12, padding: 32,
          background: "rgba(19,17,9,0.9)", border: `1px solid ${REUNA}`, borderRadius: 22 }}>
          <div style={{ display: "flex", fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: 22, letterSpacing: 0.9 }}>
            <span style={{ color: KULTA }}>TIETO</span><span>NIEKKA</span>
          </div>
          <div style={{ display: "flex", fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: 64, lineHeight: 0.95, letterSpacing: 0.6 }}>AIKAMATKA</div>
          <div style={{ display: "flex", fontFamily: "Barlow", fontWeight: 700, fontSize: 22, lineHeight: 1.25, color: HEIKKO }}>Kuinka paljon tiedät menneistä vuosista?</div>
          <div style={{ display: "flex", marginTop: 6, fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: 22, color: KULTA }}>Valitse vuosi ja lähde aikamatkalle</div>
          <div style={{ display: "flex", gap: 10 }}>
            {String(vuosi).split("").map((d, i) => <Laatta key={i} n={Number(d)} />)}
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
            {min && max ? (
              <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
                <span style={{ fontFamily: "Barlow", fontWeight: 700, fontSize: 15, color: PIENI }}>Vuodet</span>
                <span style={{ fontFamily: "Archivo", fontWeight: 900, fontSize: 28, color: KULTA }}>{`${min}–${max}`}</span>
              </div>
            ) : <div style={{ display: "flex" }} />}
            <div style={{ display: "flex", fontFamily: "Barlow", fontWeight: 700, fontSize: 18, color: PIENI }}>{osoite}</div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: f, headers: { "Cache-Control": "public, max-age=600, s-maxage=3600" } },
  );
}
