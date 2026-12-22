// LUONTO 2.0 — kortissa pelattavan visan loput kysymykset: GET /api/luonto/visa?slug=… → visan kysymykset järjestyksessä.
// Vain julkaistut aikuisten visat (tietoniekka/both). Lista tulee jaetusta välimuistista (lib/luonto2/data.ts), joten
// kutsu ei kuormita kantaa; selain välimuistittaa vastauksen 10 minuutiksi.
import { NextResponse } from "next/server";
import { haeVisa } from "@/lib/luonto2/data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  const v = await haeVisa(slug);
  if (!v) return NextResponse.json({ virhe: "ei visaa" }, { status: 404 });
  return NextResponse.json(
    { id: v.id, slug: v.slug, nimi: v.nimi, kysymykset: v.kysymykset },
    { headers: { "Cache-Control": "public, max-age=600, s-maxage=3600", "X-Robots-Tag": "noindex" } },
  );
}
