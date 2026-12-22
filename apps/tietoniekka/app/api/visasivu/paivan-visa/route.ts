// VISASIVU 2.0 — tämän päivän Päivän visa. Visasivun välimuistiversio voi olla eiliseltä (harvoin avattu sivu), joten kortti
// hakee tuoreen, jos sivun päivä ei ole enää tämä päivä.
import { NextResponse } from "next/server";
import { haePaivanVisaHeti } from "@/lib/visa2/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const kortti = await haePaivanVisaHeti().catch(() => null);
  if (!kortti) return NextResponse.json({ virhe: "ei dataa" }, { status: 503 });
  return NextResponse.json(kortti, { headers: { "Cache-Control": "public, max-age=0, s-maxage=60", "X-Robots-Tag": "noindex" } });
}
