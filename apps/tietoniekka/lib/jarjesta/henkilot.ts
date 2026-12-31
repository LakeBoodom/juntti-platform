// OMA JÄRJESTYS: lyhyen linkin henkilöt, vain palvelimella.
import { getSiteId } from "@/lib/queries";
import { getSupabase } from "@/lib/supabase";
import { idVali, loydaIdt } from "./lyhytRivi";

/** Vanhoissa jaetuissa riveissä on kahdeksan korttia. */
const KORTTEJA_MAX = 8;

/** Lyhyen jakolinkin (?r=) lyhenteet → henkilöiden tunnisteet, järjestys säilyy. */
export async function haeHenkiloIdt(lyhenteet: string[]): Promise<string[]> {
  const siteId = await getSiteId();
  const sb = getSupabase();
  if (!siteId || !sb || !lyhenteet.length) return [];
  const valit = lyhenteet.slice(0, KORTTEJA_MAX).map((l) => { const [a, b] = idVali(l); return `and(id.gte.${a},id.lte.${b})`; });
  const { data, error } = await sb.from("celebrities").select("id").eq("site_id", siteId).or(valit.join(","));
  if (error || !data) return [];
  return loydaIdt(lyhenteet, (data as Array<{ id: string }>).map((r) => r.id));
}
