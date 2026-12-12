// YKSI SIVU HENKILÖÄ KOHDEN (brief "henkilösivun visanosto", Heikki 11.12.2026): henkilövisan pääsivu on henkilösivu.
// /visa/<slug> ilman parametreja ohjataan pysyvästi henkilösivulle (app/(tn20)/visa/[slug]/page.tsx), ja sisäiset
// linkit osoittavat suoraan henkilösivulle, ettei sivusto ohjaa itseään. Pelinäkymä (/visa/<slug>?aloita=1 …) ja
// tulos-, haaste- ja Päivän visa -linkit (?tulos=, ?paivan_visa=1) eivät muutu, koska niissä on parametri.
//
// Kartta visan id → henkilösivun polku. Yksi kevyt kysely (≈ 400 riviä) per pyyntö (React cache); kutsuvat sivut
// ovat ISR-välimuistissa. Jokaisella henkilöllä on henkilösivu (osoite nimestä, lib/henkiloSlug.ts), ja kannassa
// yksi visa kuuluu enintään yhdelle henkilölle (tarkistettu 11.12.2026).
import { cache } from "react";
import { getSupabaseListat } from "./supabase";
import { getSiteId } from "./queries";
import { henkiloHref } from "./henkiloSlug";
import { visaHref, type VisaLinkki } from "./visaHref";

export const haeHenkiloVisat = cache(async (): Promise<Map<string, string>> => {
  const m = new Map<string, string>();
  // Jaettu välimuisti 1 h (lib/supabase.ts getSupabaseListat): sama lista kaikille sivuille.
  const sb = getSupabaseListat();
  const siteId = await getSiteId();
  if (!sb || !siteId) return m;
  const { data } = await sb
    .from("celebrities")
    .select("name, trivia_quiz_id" as never)
    .eq("site_id", siteId)
    .not("trivia_quiz_id" as never, "is", null)
    .limit(2000);
  for (const r of (data ?? []) as unknown as Array<{ name: string; trivia_quiz_id: string | null }>)
    if (r.trivia_quiz_id && r.name) m.set(r.trivia_quiz_id, henkiloHref(r.name));
  return m;
});

/** Visan sisäinen linkki: henkilövisa → henkilösivu, muut visat kuten visaHref. */
export function visaTaiHenkiloHref(q: VisaLinkki, henkilot: Map<string, string>): string {
  return (q.id && henkilot.get(q.id)) || visaHref(q);
}
