// JUNANKULJETTAJA — jakokuva 1200 × 630 (Karttapelit 2.4 §8, Heikki 17.12.2026).
//   /og/junankuljettaja?reitti=<siemen>   jaettu vuoro
//   /og/junankuljettaja                   päivän vuoro keskitasolla (sivun oma jakokuva)
// Hubin punainen junakuvitus koko alalle, alareunassa lähtö- ja määränpääasema katkoviivalla ja junamerkillä, pieni
// Tietoniekka-merkki. Ei karttaa, väliasemia eikä niiden määrää: ratkaistu reitti pilaisi pelin kaverilta. Aiempi tumma
// tekstikortti: git f112bf5. Kuva: public/20/karttapelit/juna-1200.webp (krediitit lib/kuvalahteet.ts).

import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { helsinginPaiva } from "@/lib/aika";
import { JK_OLETUSTASO } from "@/lib/junankuljettaja";
import { paivanValinta, valintaSiemenesta, vuoronNimet } from "@/lib/junankuljettaja/vuoro";
import { Merkki } from "../karttamerkki";

export const runtime = "nodejs";

const POHJA = "#131109", KERMA = "#F5F0E6", KULTA = "#E8A320";

/* CD:n junamerkki: kulta pohja, tumma kuvio (sama kuin pelin kartalla). */
const JUNA = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-15 -15 30 30"><circle r="15" fill="${KULTA}"/>`
  + `<path d="M-6 -4.5a3.5 3.5 0 0 1 3.5-3.5h5a3.5 3.5 0 0 1 3.5 3.5V3a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1-6 3Z" fill="${POHJA}"/>`
  + `<rect x="-4" y="-6.2" width="8" height="4.6" rx="1.2" fill="${KULTA}"/><circle cx="-3" cy="2.3" r="1.1" fill="${KULTA}"/><circle cx="3" cy="2.3" r="1.1" fill="${KULTA}"/>`
  + `<path d="M-3.6 6l-1.9 2.8M3.6 6l1.9 2.8" stroke="${POHJA}" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>`,
).toString("base64")}`;

let fontit: { name: string; data: Buffer; weight: 800 | 900; style: "normal" }[] | null = null;
async function haeFontit() {
  if (fontit) return fontit;
  const lue = (f: string) => readFile(join(process.cwd(), "assets/og", f));
  const [ac, b8, bc8] = await Promise.all([lue("archivo-condensed-900.ttf"), lue("barlow-800.woff"), lue("barlow-condensed-800.woff")]);
  fontit = [
    { name: "Archivo Condensed", data: ac, weight: 900, style: "normal" },
    { name: "Barlow", data: b8, weight: 800, style: "normal" },
    { name: "Barlow Condensed", data: bc8, weight: 800, style: "normal" },
  ];
  return fontit;
}

let tausta: string | null = null;
async function haeTausta() {
  if (tausta) return tausta;
  const b = await sharp(join(process.cwd(), "public/20/karttapelit/juna-1200.webp")).resize(1200, 630, { fit: "cover", position: "centre" }).jpeg({ quality: 88 }).toBuffer();
  return (tausta = `data:image/jpeg;base64,${b.toString("base64")}`);
}

export async function GET(req: Request) {
  const siemen = new URL(req.url).searchParams.get("reitti");
  const v = siemen && /^[a-z0-9-]{3,40}$/.test(siemen) ? valintaSiemenesta(siemen, JK_OLETUSTASO) : paivanValinta(helsinginPaiva().iso, JK_OLETUSTASO);
  const n = vuoronNimet(v);
  const pisin = Math.max(n.lahto.length, n.maaranpaa.length);
  const koko = pisin > 11 ? Math.floor(46 * 11 / pisin) : 46;
  const pilleri = (nimi: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16, height: 80, padding: "0 30px 0 24px", borderRadius: 999, background: "rgba(19,17,9,0.88)",
      border: `3px solid ${KERMA}`, fontFamily: "Barlow Condensed", fontWeight: 800, fontSize: koko, letterSpacing: 1, color: KERMA, textTransform: "uppercase", whiteSpace: "nowrap" }}>
      <div style={{ width: 22, height: 22, borderRadius: 999, background: KULTA }} />
      {nimi}
    </div>
  );
  const katko = <div style={{ flex: 1, minWidth: 40, height: 7, backgroundImage: `linear-gradient(90deg, ${KULTA} 0 22px, transparent 22px 42px)`, backgroundSize: "42px 7px", backgroundRepeat: "repeat-x" }} />;
  const img = new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", position: "relative", background: POHJA }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={await haeTausta()} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630 }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 230, display: "flex", backgroundImage: "linear-gradient(180deg, rgba(19,17,9,0) 0%, rgba(19,17,9,0.78) 100%)" }} />
        <Merkki peli="Junankuljettaja" />
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 40, display: "flex", alignItems: "center", gap: 18 }}>
          {pilleri(n.lahto)}
          {katko}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={JUNA} width={92} height={92} alt="" />
          {katko}
          {pilleri(n.maaranpaa)}
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await haeFontit() },
  );
  const jpg = await sharp(Buffer.from(await img.arrayBuffer())).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=600, s-maxage=3600" } });
}
