// KAHVITAUKO 1.1 — ajoskripti PAIKALLISEEN testikantaan (tallennettu aineisto + tallennetut mallivastaukset).
//
//   source <scratchpad>/kt/env.sh
//   npx tsx packages/kahvitauko/toimitus/aja.ts --pvm 2026-12-19 --aineisto supabase/kahvitauko/testi/aineisto/2026-12-19_perus.json
//   npx tsx packages/kahvitauko/toimitus/aja.ts --varmistus [--nyt 2026-12-18T18:00:00Z]
//
// Valinnaiset: --nyt <ISO-aika> (simuloitu kello: myöhäinen ajo), --pilotin-alku <pvm>.
// Suojaus: skripti kieltäytyy ajamasta muuta kuin paikallista kantaa (127.0.0.1 / localhost). Oikeaa mallia ei kutsuta:
// mallina on aina FixtureMalli. Pg_cron-ajastusta ei luoda.
import { createClient } from "@supabase/supabase-js";
import { ajaUutisajo, iltavarmistus } from "./ajo";
import { lueAineisto, TallennettuAineisto } from "./lahteet";
import { FixtureMalli } from "./malli";
import { SupabaseVarasto } from "./varasto";
import type { Kello } from "./tyypit";

function arg(nimi: string): string | undefined {
  const i = process.argv.indexOf(`--${nimi}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const avain = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !avain) throw new Error("NEXT_PUBLIC_SUPABASE_URL ja SUPABASE_SERVICE_ROLE_KEY puuttuvat (source env.sh)");
  const host = new URL(url).hostname;
  if (host !== "127.0.0.1" && host !== "localhost") throw new Error(`Kieltäydyn: ${host} ei ole paikallinen testikanta`);

  const sb = createClient(url, avain, { auth: { persistSession: false, autoRefreshToken: false } });
  const varasto = new SupabaseVarasto(sb);
  const nyt = arg("nyt");
  const kello: Kello | undefined = nyt ? { nyt: () => new Date(nyt) } : undefined;

  if (process.argv.includes("--varmistus")) {
    const r = await iltavarmistus({ varasto, kello });
    console.log(JSON.stringify(r, null, 2));
    return;
  }

  const pvm = arg("pvm");
  const polku = arg("aineisto");
  if (!pvm || !polku) throw new Error("Käyttö: --pvm YYYY-MM-DD --aineisto <tiedosto.json>");
  const aineisto = lueAineisto(polku);
  const r = await ajaUutisajo({
    pvm, varasto, kello,
    lahde: new TallennettuAineisto(aineisto, `tallennettu: ${polku.split("/").pop()}`),
    malli: new FixtureMalli(aineisto.mallivastaukset, aineisto.tarkistukset ?? {}),
    pilotinAlku: arg("pilotin-alku"),
    hakujaElavana: aineisto.hakuja_elavana,
  });
  console.log(JSON.stringify(r, null, 2));
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
