// Epäonnistunut uutisajo OIKEAA paikallista testikantaa vasten (REST, service role). Ohitetaan, jos paikallista kantaa
// ei ole (env: source <scratchpad>/kt/env.sh). Ei koskaan muuta kuin 127.0.0.1/localhost-kantaa.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { FixtureMalli, SupabaseVarasto, TallennettuAineisto, ajaUutisajo, lueAineisto } from "../toimitus";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const AVAIN = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const paikallinen = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(URL_) && !!AVAIN;
const PVM = "2026-12-19";

test("kanta: epäonnistunut uutisajo → ajorivi epaonnistui, päivän rivit ennallaan", { skip: !paikallinen && "paikallista testikantaa ei ole" }, async () => {
  const sb = createClient(URL_, AVAIN, { auth: { persistSession: false } });
  const kuva = async () => JSON.stringify([
    (await sb.from("paivan_visa_paivat").select("*").eq("pvm", PVM)).data,
    (await sb.from("paivan_visa_kysymykset").select("*").eq("pvm", PVM).order("nro")).data,
  ]);
  const ennen = await kuva();
  assert.ok(ennen.length > 100, "testipäivä löytyy");
  // Kytkin päälle vain tämän testin ajaksi (paikallinen testikanta), sitten takaisin entiseen.
  const { data: k } = await sb.from("kahvitauko_kytkimet").select("paalla").eq("avain", "uutisajo").single();
  await sb.from("kahvitauko_kytkimet").update({ paalla: true }).eq("avain", "uutisajo");
  try {
    const a = lueAineisto(join(__dirname, "../../../supabase/kahvitauko/testi/aineisto/2026-12-19_hakuvirhe.json"));
    const r = await ajaUutisajo({
      pvm: PVM, varasto: new SupabaseVarasto(sb), lahde: new TallennettuAineisto(a), malli: new FixtureMalli({}),
      kello: { nyt: () => new Date("2026-12-19T03:05:00Z") },
    });
    assert.equal(r.tila, "epaonnistui");
    const { data: ajo } = await sb.from("kahvitauko_ajot").select("tila, virhe, aineisto, hinta_usd").eq("id", r.ajoId).single();
    assert.equal(ajo!.tila, "epaonnistui");
    assert.match(ajo!.virhe, /Lähdehaku epäonnistui/);
    assert.equal(ajo!.aineisto, "tallennettu");
  } finally {
    await sb.from("kahvitauko_kytkimet").update({ paalla: k?.paalla ?? false }).eq("avain", "uutisajo");
  }
  assert.equal(await kuva(), ennen, "paivan_visa_paivat ja paivan_visa_kysymykset ennallaan");
});
