// TUPLA TAI KUITTI — sarjan haku kannasta (24.12.2026, irrotettu pelisivulta). Sama siemen antaa saman sarjan sekä
// pelisivulla että kokoelmasivun pelikortissa, joten kortin kysymys on se, josta peli alkaa.
import { getSupabase } from "@/lib/supabase";
import { arvoSarja, type KysymysRivi, type TuplaKysymys, type TuplaTeema } from "@/lib/tuplaTaiKuitti";

export const paivanSarjaSiemen = (t: TuplaTeema, iso: string) => `${t.slug}-${iso}`;

/** null = ei tietokantayhteyttä. */
export async function haeTuplaSarja(t: TuplaTeema, siemen: string, paiva: string): Promise<TuplaKysymys[] | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const haku = sb.from("quizzes").select("id, title, display_title").eq("status", "published");
  const { data: visat } = await (Array.isArray(t.visat) ? haku.in("slug", t.visat) : haku.filter("collection", "eq", t.visat.kokoelma) /* collection puuttuu generoiduista tyypeistä */);
  // display_title puuttuu generoiduista tyypeistä (packages/db/types.ts) → paikallinen tyyppi.
  const rivit = (visat ?? []) as unknown as Array<{ id: string; title: string; display_title: string | null }>;
  const nimet = new Map(rivit.map((v) => [v.id, (v.display_title || v.title).trim()]));
  const { data } = await sb
    .from("questions")
    .select("id, quiz_id, question_text, explanation, answers, taso")
    .in("quiz_id", [...nimet.keys()])
    .is("image_url", null)
    .not("taso", "is", null);
  return arvoSarja((data ?? []) as unknown as KysymysRivi[], nimet, siemen, paiva);
}
