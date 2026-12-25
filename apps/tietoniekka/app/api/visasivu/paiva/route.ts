// VISASIVU 3 — päivän tieto jaettuun lohkoon. Sama vastaus kaikille: reuna pitää sen 10 minuuttia (Sääniekka vaihtuu
// klo 5.30 ja 18.30), taustahaut ovat vuorokauden välimuistissa. ?pv= erottaa vain vuorokaudet toisistaan.
import { NextResponse } from "next/server";
import { haePaiva3 } from "@/lib/visa3/paiva";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await haePaiva3(), { headers: { "Cache-Control": "public, max-age=60, s-maxage=600", "X-Robots-Tag": "noindex" } });
  } catch {
    return NextResponse.json({ virhe: "ei dataa" }, { status: 503 });
  }
}
