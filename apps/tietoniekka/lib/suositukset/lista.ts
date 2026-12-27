// SUOSITUSMOOTTORI — visan valmis ehdotuslista (Heikki 25.12.2026). laske_suositukset() laskee listat kantaan kerran
// vuorokaudessa (pg_cron visojen-suositukset); sivu vain lukee ne rakennusvaiheessa. Ei laskentaa eikä kävijäkohtaisia hakuja.
import { cache } from "react";
import { getSupabaseListat } from "@/lib/supabase";

export type Suosituslista = { /** quizzes.id järjestyksessä, enintään 12. */ visat: string[]; /** Pelien tunnisteet, enintään 4. */ pelit: string[] };

export const haeSuosituslista = cache(async (quizId: string): Promise<Suosituslista> => {
  const { data } = (await getSupabaseListat()
    ?.from("quiz_suositukset" as never)
    .select("ehdotettu_tyyppi, ehdotettu_id, sija")
    .eq("quiz_id" as never, quizId as never)
    .not("sija" as never, "is", null)
    .order("sija" as never)) ?? { data: null };
  const rivit = (data ?? []) as unknown as Array<{ ehdotettu_tyyppi: "visa" | "peli"; ehdotettu_id: string }>;
  const lista = (tyyppi: "visa" | "peli") => rivit.filter((r) => r.ehdotettu_tyyppi === tyyppi).map((r) => r.ehdotettu_id);
  return { visat: lista("visa"), pelit: lista("peli") };
});
