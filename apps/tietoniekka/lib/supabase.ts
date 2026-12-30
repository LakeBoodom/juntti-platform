// Server-side Supabase client Tietoniekka-frontille.
// Käyttää anon-keytä → respektoi RLS:ää (vain active=true riveihin pääsee).

import { createClient } from "@supabase/supabase-js";
import type { Database } from "@juntti/db";
import { kymppinimet } from "@/lib/kymppinimet";

let _client: ReturnType<typeof createClient<Database>> | null = null;

export function getSupabase() {
  if (_client) return _client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    // Build-aikana tai env puuttuu — palauta null jotta query-funktiot pystyvät
    // hyppäämään yli ilman crashia. Runtime-kutsuilla Vercelillä env on aina paikalla.
    return null;
  }
  _client = createClient<Database>(url, anonKey, {
    auth: { persistSession: false },
    global: { fetch: kymppinimet((input, init) => fetch(input, init)) },
  });
  return _client;
}

/* ── Yhteiset listat jaettuun välimuistiin (Supabase-egress, Heikki 12.12.2026) ──────────────────────────────────────
   Free-paketin 5 Gt:n egress ylittyi, koska samat isot listat (kaikki henkilöt, visakorttilistat) haettiin uudelleen
   jokaisella sivun uudelleenrakennuksella: robotit rakentavat satoja sivuja tunnissa, ja Reactin cache() on vain
   pyyntökohtainen. Tämä asiakas tallentaa GET-vastaukset Next.js:n Data Cacheen (Vercelillä yhteinen kaikille sivuille ja
   funktioille), joten sama lista haetaan Supabasesta enintään kerran tunnissa. Vain koko sivustolle yhteisiin listoihin:
   sivukohtaiset haut ja kirjoitukset kulkevat edelleen getSupabase()-asiakkaalla. Jos tuore rivi puuttuu listasta
   (esim. juuri julkaistu henkilö), kutsuja hakee sen erikseen getSupabase()-asiakkaalla. */
export const LISTAT_REVALIDATE = 3600;

let _listat: ReturnType<typeof createClient<Database>> | null = null;

export function getSupabaseListat() {
  if (_listat) return _listat;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  _listat = createClient<Database>(url, anonKey, {
    auth: { persistSession: false },
    global: {
      fetch: kymppinimet((input, init) =>
        !init?.method || init.method === "GET"
          ? fetch(input, { ...init, next: { revalidate: LISTAT_REVALIDATE, tags: ["supabase-listat"] } })
          : fetch(input, init)),
    },
  });
  return _listat;
}

export const SITE_SLUG = "tietoniekka";
