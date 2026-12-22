// LUONTO 2.0 — kuvapelin kierros: GET /api/luonto/kuvat?laji=linnut|elaimet|kasvit&siemen=…&n=10&pois=Susi,Ilves
// Sama siemen → sama kierros (kortin ensimmäinen kuva on palvelimella arvottu ja pysyy kierroksen ensimmäisenä).
import { NextResponse } from "next/server";
import { kuvaKierros } from "@/lib/luonto2/data";
import type { KuvaLaji } from "@/lib/luonto2/tyypit";

export const dynamic = "force-dynamic";
const LAJIT = new Set<KuvaLaji>(["linnut", "elaimet", "kasvit", "liput"]);

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const laji = p.get("laji") as KuvaLaji;
  const siemen = p.get("siemen") ?? "";
  const n = Number(p.get("n") ?? 10);
  const pois = (p.get("pois") ?? "").split(",").filter(Boolean).slice(0, 20);
  if (!LAJIT.has(laji) || !/^[\w:.-]{1,80}$/.test(siemen) || !Number.isInteger(n) || n < 1 || n > 20) {
    return NextResponse.json({ virhe: "virheellinen pyyntö" }, { status: 400 });
  }
  const kuvat = await kuvaKierros(laji, siemen, n, pois);
  if (!kuvat.length) return NextResponse.json({ virhe: "ei dataa" }, { status: 503 });
  return NextResponse.json({ kuvat }, { headers: { "Cache-Control": "public, max-age=600, s-maxage=3600", "X-Robots-Tag": "noindex" } });
}
