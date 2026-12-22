// LUONTO 2.0 — Luonnon megavisa: GET /api/luonto/mega?n=20|50&siemen=… → n eri kysymystä Luonto-kokoelman visoista.
// Nykyinen Mega-moottori (/peli?mega=…) lukee valmiin koosteen mega_questions-taulusta eikä osaa rajata kokoelmaa
// lennossa, joten esiversio kokoaa megan tästä pankista (ks. raportti). Sama visa enintään 3 kertaa 20:ssa, 6 kertaa
// 50:ssä, jotta yksi aihe ei hallitse. Kysymys ei toistu.
import { NextResponse } from "next/server";
import { haeLuontoPankki } from "@/lib/luonto2/data";
import { sekoitaSiemenella, siemen as rngSiemen } from "@/lib/jarjesta/siemen";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const n = Number(p.get("n"));
  const siemen = p.get("siemen") ?? "";
  if ((n !== 20 && n !== 50) || !/^[\w:.-]{1,80}$/.test(siemen)) return NextResponse.json({ virhe: "virheellinen pyyntö" }, { status: 400 });
  const pois = new Set((p.get("pois") ?? "").split(",").filter(Boolean).slice(0, 10));
  const pankki = await haeLuontoPankki();
  const rng = rngSiemen(siemen);
  const kaikki = sekoitaSiemenella(pankki.flatMap((v) => v.kysymykset.filter((k) => !pois.has(k.id)).map((k) => ({ ...k, visa: v.nimi }))), rng);
  const katto = n === 20 ? 3 : 6;
  const laskuri = new Map<string, number>();
  const valitut = kaikki.filter((k) => {
    const c = laskuri.get(k.visa!) ?? 0;
    if (c >= katto) return false;
    laskuri.set(k.visa!, c + 1);
    return true;
  }).slice(0, n);
  if (valitut.length < n) return NextResponse.json({ virhe: "ei dataa" }, { status: 503 });
  return NextResponse.json({ kysymykset: valitut }, { headers: { "Cache-Control": "public, max-age=600, s-maxage=3600", "X-Robots-Tag": "noindex" } });
}
