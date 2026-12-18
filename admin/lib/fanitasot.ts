// Fanitasot: visan viisi aihekohtaista tulostasoa (quizzes.fanitasot).
//
// Tekoäly ei koskaan kirjoita quizzes-tauluun. Se tekee vain ehdotuksen
// (fanitaso_ehdotukset), ja vasta ylläpitäjän hyväksyntä adminissa kopioi tasot
// visaan. Tekoälyehdotukset ovat oletuksena pois (fanitaso_asetukset), jokainen
// mallikutsu kirjataan (tekoaly_kutsut) ja kutsumäärä on rajattu.
//
// Historia: 18.12.2026 asti Instagram-ajastin täytti puuttuvat tasot suoraan
// julkaistuihin visoihin ilman tarkistusta. Se on poistettu.

import { getAnthropic, MODEL } from "@juntti/ai";
import { getSupabaseAdmin } from "@juntti/db";

export const KAYTTOTARKOITUS = "fanitasot";
/** Mallikutsuja yhtä ehdotusta kohti (toinen vain, jos ensimmäinen ei kelpaa). */
const YRITYKSIA_PER_EHDOTUS = 2;
/** Mallikutsuja vuorokaudessa koko sivustolle. */
export const KUTSUJA_PAIVASSA = 40;

export type Ehdotus = { quizId: string; tasot: string[]; malli: string; luotu: string };
export type Kutsu = {
  quizId: string | null; malli: string; inputTokens: number | null; outputTokens: number | null;
  ok: boolean; virhe: string | null; luotu: string;
};

/** Tulosruudun otsikko (.tng-restitle) on mitoitettu sanalle "Harjoiteltavaa"
    (14 merkkiä): sama raja jokaiselle sanalle ja tavuviivan osalle. Vain suomen
    aakkoset, numerot ja tavalliset välimerkit (ei esim. kyrillisiä kirjaimia). */
export function fanitasotKelpaavat(x: unknown): x is string[] {
  return (
    Array.isArray(x) &&
    x.length === 5 &&
    x.every(
      (t) =>
        typeof t === "string" &&
        t.trim().length >= 3 &&
        t.trim().length <= 28 &&
        /^[A-Za-z0-9ÅÄÖåäöÉéÜü \-'’.!?]+$/.test(t.trim()) &&
        t.trim().split(/[\s-]+/).every((o) => o.length <= 14),
    ) &&
    new Set(x.map((t) => (t as string).trim().toLowerCase())).size === 5
  );
}

/* ── Kytkin ──────────────────────────────────────────────────────────── */

export async function tekoalyPaalla(siteId: string): Promise<boolean> {
  const { data } = await getSupabaseAdmin()
    .from("fanitaso_asetukset" as never)
    .select("tekoaly_paalla")
    .eq("site_id", siteId)
    .maybeSingle();
  return (data as unknown as { tekoaly_paalla: boolean } | null)?.tekoaly_paalla === true;
}

export async function asetaTekoaly(siteId: string, paalla: boolean): Promise<string | null> {
  const { error } = await getSupabaseAdmin()
    .from("fanitaso_asetukset" as never)
    .upsert({ site_id: siteId, tekoaly_paalla: paalla, updated_at: new Date().toISOString() } as never);
  return error?.message ?? null;
}

/* ── Loki ────────────────────────────────────────────────────────────── */

async function kirjaa(siteId: string, quizId: string, k: { inputTokens?: number; outputTokens?: number; ok: boolean; virhe?: string }) {
  const { error } = await getSupabaseAdmin()
    .from("tekoaly_kutsut" as never)
    .insert({
      site_id: siteId,
      kayttotarkoitus: KAYTTOTARKOITUS,
      quiz_id: quizId,
      malli: MODEL,
      input_tokens: k.inputTokens ?? null,
      output_tokens: k.outputTokens ?? null,
      ok: k.ok,
      virhe: k.virhe?.slice(0, 500) ?? null,
    } as never);
  if (error) console.error("tekoaly_kutsut", error.message);
}

export async function kutsujaTanaan(siteId: string): Promise<number> {
  const raja = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await getSupabaseAdmin()
    .from("tekoaly_kutsut" as never)
    .select("id", { count: "exact", head: true })
    .eq("site_id", siteId)
    .eq("kayttotarkoitus", KAYTTOTARKOITUS)
    .gte("created_at", raja);
  return count ?? 0;
}

export async function viimeisetKutsut(siteId: string, n = 20): Promise<Kutsu[]> {
  const { data } = await getSupabaseAdmin()
    .from("tekoaly_kutsut" as never)
    .select("quiz_id, malli, input_tokens, output_tokens, ok, virhe, created_at")
    .eq("site_id", siteId)
    .eq("kayttotarkoitus", KAYTTOTARKOITUS)
    .order("created_at", { ascending: false })
    .limit(n);
  return ((data ?? []) as unknown as Array<{
    quiz_id: string | null; malli: string; input_tokens: number | null; output_tokens: number | null;
    ok: boolean; virhe: string | null; created_at: string;
  }>).map((r) => ({
    quizId: r.quiz_id, malli: r.malli, inputTokens: r.input_tokens, outputTokens: r.output_tokens,
    ok: r.ok, virhe: r.virhe, luotu: r.created_at,
  }));
}

/* ── Ehdotukset ──────────────────────────────────────────────────────── */

export async function haeEhdotus(quizId: string): Promise<Ehdotus | null> {
  const { data } = await getSupabaseAdmin()
    .from("fanitaso_ehdotukset" as never)
    .select("quiz_id, tasot, malli, created_at")
    .eq("quiz_id", quizId)
    .maybeSingle();
  const r = data as unknown as { quiz_id: string; tasot: unknown; malli: string; created_at: string } | null;
  return r && Array.isArray(r.tasot) ? { quizId: r.quiz_id, tasot: r.tasot as string[], malli: r.malli, luotu: r.created_at } : null;
}

export async function haeEhdotukset(siteId: string): Promise<Ehdotus[]> {
  const { data } = await getSupabaseAdmin()
    .from("fanitaso_ehdotukset" as never)
    .select("quiz_id, tasot, malli, created_at")
    .eq("site_id", siteId)
    .order("created_at", { ascending: false })
    .limit(200);
  return ((data ?? []) as unknown as Array<{ quiz_id: string; tasot: unknown; malli: string; created_at: string }>)
    .filter((r) => Array.isArray(r.tasot))
    .map((r) => ({ quizId: r.quiz_id, tasot: r.tasot as string[], malli: r.malli, luotu: r.created_at }));
}

function lueJson(teksti: string): Record<string, unknown> | null {
  const m = teksti.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]) as Record<string, unknown>; } catch { return null; }
}

/** Pyytää tekoälyltä ehdotuksen ja tallentaa sen hyväksyntää odottamaan.
    Ei koske quizzes-tauluun. Kytkimen on oltava päällä. */
export async function ehdotaFanitasot(quizId: string): Promise<{ ok: true; tasot: string[] } | { ok: false; virhe: string }> {
  const sb = getSupabaseAdmin();
  const [{ data: q }, { data: kys }] = await Promise.all([
    sb.from("quizzes").select("site_id, title, display_title, collection, category").eq("id", quizId).maybeSingle(),
    sb.from("questions").select("question_text").eq("quiz_id", quizId).order("sort_order").limit(4),
  ]);
  const visa = q as unknown as { site_id: string; title: string; display_title: string | null; collection: string | null; category: string | null } | null;
  if (!visa) return { ok: false, virhe: "Visaa ei löytynyt." };
  if (!(await tekoalyPaalla(visa.site_id))) return { ok: false, virhe: "Tekoälyn fanitasoehdotukset ovat pois päältä (Fanitasot-sivu)." };
  if ((await kutsujaTanaan(visa.site_id)) >= KUTSUJA_PAIVASSA) {
    return { ok: false, virhe: `Vuorokauden raja (${KUTSUJA_PAIVASSA} kutsua) täynnä. Kirjoita tasot itse tai yritä huomenna.` };
  }

  const esimerkit = ((kys ?? []) as unknown as Array<{ question_text: string }>).map((r) => `- ${r.question_text}`).join("\n");
  const ohje = `Keksi Tietoniekka.fi:n visalle viisi aihekohtaista TULOSTASOA suomeksi, heikoimmasta parhaaseen. Pelaaja näkee tasonsa visan lopussa ("Visa kertoo, mille tasolle yllät").

Esimerkki Helsingin Jokerit -visalle: ["Sohvakatsoja", "Satunnainen fani", "Katsomon kanta", "Jokeri-tietäjä", "Jokeri-ekspertti"]

Säännöt:
- Jokainen taso 1–3 sanaa, leikkisä mutta ei koskaan loukkaava — heikoinkin taso on myönteinen.
- Tasot ovat henkilöitä (kuka pelaaja on), eivät paikkoja tai esineitä. Oikeaa yleiskieltä, ei keksittyjä sanoja.
- Tasot liittyvät visan aiheeseen (laji, sarja, paikka, ilmiö…). Nousujohteinen järjestys.
- Yksikään sana (tai yhdysmerkin osa) ei saa olla yli 14 merkkiä pitkä.
- Ei emojeja.

Visa: ${visa.display_title ?? visa.title} (kokoelma: ${visa.collection ?? visa.category ?? "-"})
${esimerkit ? `Kysymyksiä visasta:\n${esimerkit}` : ""}

Vastaa pelkkänä JSON-oliona: {"tasot": ["…", "…", "…", "…", "…"]}`;

  for (let yritys = 0; yritys < YRITYKSIA_PER_EHDOTUS; yritys++) {
    let teksti = "";
    try {
      const r = await getAnthropic().messages.create({ model: MODEL, max_tokens: 200, messages: [{ role: "user", content: ohje }] });
      teksti = r.content.filter((c) => c.type === "text").map((c) => (c as { text: string }).text).join("").trim();
      const j = lueJson(teksti);
      const tasot = Array.isArray(j?.tasot) ? (j!.tasot as unknown[]).map((x) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim() : x)) : null;
      const kelpaa = fanitasotKelpaavat(tasot);
      await kirjaa(visa.site_id, quizId, {
        inputTokens: r.usage?.input_tokens, outputTokens: r.usage?.output_tokens, ok: kelpaa,
        virhe: kelpaa ? undefined : `ei kelpaa: ${teksti.slice(0, 200)}`,
      });
      if (kelpaa) {
        const { error } = await sb
          .from("fanitaso_ehdotukset" as never)
          .upsert({ quiz_id: quizId, site_id: visa.site_id, tasot, malli: MODEL, created_at: new Date().toISOString() } as never);
        if (error) return { ok: false, virhe: error.message };
        return { ok: true, tasot: tasot as string[] };
      }
    } catch (e) {
      await kirjaa(visa.site_id, quizId, { ok: false, virhe: e instanceof Error ? e.message : String(e) });
      return { ok: false, virhe: "Tekoäly ei vastannut — kirjoita tasot itse." };
    }
  }
  return { ok: false, virhe: "Tekoäly ei tuottanut kelpaavia tasoja — kirjoita ne itse." };
}

/** Ylläpitäjän hyväksyntä: ainoa tie quizzes.fanitasot-kenttään. Poistaa odottavan ehdotuksen. */
export async function hyvaksyFanitasot(quizId: string, tasot: string[]): Promise<string | null> {
  const siistit = tasot.map((x) => x.replace(/\s+/g, " ").trim());
  if (!fanitasotKelpaavat(siistit)) {
    return "Viisi eri tasoa, kukin 3–28 merkkiä, yksikään sana yli 14 merkkiä, vain suomen aakkoset.";
  }
  const sb = getSupabaseAdmin();
  const { error } = await sb.from("quizzes").update({ fanitasot: siistit } as never).eq("id", quizId);
  if (error) return error.message;
  await sb.from("fanitaso_ehdotukset" as never).delete().eq("quiz_id", quizId);
  return null;
}

export async function hylkaaEhdotus(quizId: string): Promise<string | null> {
  const { error } = await getSupabaseAdmin().from("fanitaso_ehdotukset" as never).delete().eq("quiz_id", quizId);
  return error?.message ?? null;
}
