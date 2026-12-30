// KYMPPINIMET ESIKATSELUSSA (30.12.2026) — sekavisat ovat nimeltään kymppejä. Nimet vaihtuvat kannassa vasta julkaisussa
// (supabase/migrations/20261230_kymppinimet.sql), koska esikatselu ja tuotanto lukevat samaa kantaa. Siihen asti esikatselu
// vaihtaa nimet Supabasen vastauksiin, jotta uusi nimi näkyy kaikkialla. Tuotannossa tämä ei tee mitään.
// Poista tiedosto ja sen käyttö (lib/supabase.ts), kun migraatio on ajettu.
const VAIHDOT: [string, string][] = [
  ["Suomen kaupunkien sekavisa", "Kaupunkien kymppi"],
  ["Tv-sarjojen sekavisa", "TV:n kymppi"],
  ["Nostalgiavisa – 80- ja 90-luvun arki", "Nostalgian kymppi – 80- ja 90-luvun arki"],
  ["Eduskuntavaalit – perusasiat haltuun", "Vaalien kymppi – perusasiat haltuun"],
  [" sekavisa – ", " kymppi – "],
];

export function kymppinimet(hae: typeof fetch): typeof fetch {
  if (process.env.NEXT_PUBLIC_VERCEL_ENV === "production") return hae;
  return async (input, init) => {
    const r = await hae(input, init);
    if (!r.ok || (init?.method && init.method !== "GET") || !r.headers.get("content-type")?.includes("json")) return r;
    const teksti = await r.text();
    const headers = new Headers(r.headers);
    headers.delete("content-encoding");
    headers.delete("content-length");
    return new Response(VAIHDOT.reduce((t, [vanha, uusi]) => t.replaceAll(vanha, uusi), teksti), { status: r.status, statusText: r.statusText, headers });
  };
}
