// KUMPI? 2.0 — laatuportin raportti esikatselun datasta (scripts/kumpi-laatu.ts <preview-osoite>). Ajetaan palvelimella
// service role -datalla (luonnospelaajat + kytkemättömät määrittelyt); vastauksessa vain raportti ja 30 kysymyksen otos,
// ei teemojen dataa. Tuotannossa 404.
import { NextResponse } from "next/server";
import { haeKumpiData, kumpiEsikatselu } from "@/lib/kumpi/data";
import { laatuportti } from "@/lib/kumpi/laatu";
import { laatuportti as laatuportti15 } from "@/lib/kumpi15/laatu";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** ?peli=15 = nykyinen peli (scripts/kumpi15-laatu.ts), ilman sitä vanha kierros (Päivän Kumpi?, scripts/kumpi-laatu.ts). */
export async function GET(req: Request) {
  if (!kumpiEsikatselu()) return new NextResponse("Not found", { status: 404 });
  const data = await haeKumpiData();
  if (!data) return NextResponse.json({ virhe: "ei dataa" }, { status: 500 });
  return NextResponse.json(new URL(req.url).searchParams.get("peli") === "15" ? laatuportti15(data) : laatuportti(data), { headers: { "X-Robots-Tag": "noindex" } });
}
