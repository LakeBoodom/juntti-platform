// VISASIVUN PELIBANNERI — Sääniekan ja Kelikameran uusin kierros (Heikki 24.12.2026). Visasivu voi olla välimuistissa päiviä,
// joten päivittyvä banneri haetaan selaimesta, kun se tulee näkyviin. Vastaus ei ole mukana (sama data kuin etusivulla).
import { NextResponse, type NextRequest } from "next/server";
import { helsinginPaiva } from "@/lib/aika";
import { kelikameraNosto } from "@/lib/kelikamera/data";
import { saaniekkaNosto } from "@/lib/saaniekka/data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const peli = req.nextUrl.searchParams.get("peli");
  if (peli !== "saaniekka" && peli !== "kelikamera") return NextResponse.json({ virhe: "tuntematon peli" }, { status: 400 });
  const nosto = await (peli === "saaniekka" ? saaniekkaNosto() : kelikameraNosto(helsinginPaiva().iso, false, true)).catch(() => null);
  if (!nosto) return NextResponse.json({ virhe: "ei dataa" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json(nosto, { headers: { "Cache-Control": "public, max-age=0, s-maxage=60", "X-Robots-Tag": "noindex" } });
}
