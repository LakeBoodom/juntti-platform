"use server";

// Fanitasojen hyväksyntäjono: kytkin, ehdotusten hyväksyntä ja hylkäys.
// Visaan (quizzes.fanitasot) kirjoittaa vain hyväksyntä.

import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@juntti/db";
import { getCurrentSite } from "@/lib/sites";
import { asetaTekoaly, ehdotaFanitasot, hylkaaEhdotus, hyvaksyFanitasot } from "@/lib/fanitasot";

type Tulos = { ok: true } | { ok: false; virhe: string };

const paivita = () => { revalidatePath("/fanitasot"); revalidatePath("/instagram"); };

export async function asetaKytkin(paalla: boolean): Promise<Tulos> {
  const site = await getCurrentSite();
  const virhe = await asetaTekoaly(site.id, paalla);
  if (virhe) return { ok: false, virhe };
  paivita();
  return { ok: true };
}

export async function hyvaksy(quizId: string, tasot: string[]): Promise<Tulos> {
  const virhe = await hyvaksyFanitasot(quizId, tasot);
  if (virhe) return { ok: false, virhe };
  paivita();
  return { ok: true };
}

export async function hylkaa(quizId: string): Promise<Tulos> {
  const virhe = await hylkaaEhdotus(quizId);
  if (virhe) return { ok: false, virhe };
  paivita();
  return { ok: true };
}

/** Ehdotukset enintään kolmelle julkaistulle visalle, joilta tasot puuttuvat (uusin ensin). */
export async function ehdotaPuuttuville(): Promise<{ ok: true; luotu: number; virheet: string[] } | { ok: false; virhe: string }> {
  const site = await getCurrentSite();
  const sb = getSupabaseAdmin();
  const [{ data: puuttuvat }, { data: odottavat }] = await Promise.all([
    sb.from("quizzes").select("id").eq("site_id", site.id).eq("status", "published")
      .is("fanitasot" as never, null).order("published_at", { ascending: false }).limit(20),
    sb.from("fanitaso_ehdotukset" as never).select("quiz_id").eq("site_id", site.id),
  ]);
  const jonossa = new Set(((odottavat ?? []) as unknown as Array<{ quiz_id: string }>).map((r) => r.quiz_id));
  const ehdokkaat = ((puuttuvat ?? []) as unknown as Array<{ id: string }>).filter((r) => !jonossa.has(r.id)).slice(0, 3);
  let luotu = 0;
  const virheet: string[] = [];
  for (const r of ehdokkaat) {
    const t = await ehdotaFanitasot(r.id);
    if (t.ok) luotu++;
    else { virheet.push(t.virhe); if (/pois päältä|raja/.test(t.virhe)) break; }
  }
  paivita();
  return { ok: true, luotu, virheet: [...new Set(virheet)] };
}
