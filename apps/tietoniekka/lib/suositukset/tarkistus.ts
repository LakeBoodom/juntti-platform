// SUOSITUSMOOTTORIN TARKISTUS (/kirjasto/suositukset): yhden visan lista syineen ja luettelo visoista, joilla on alle neljä
// ehdotusta. Visojen nimet ja luettelo tulevat yhteisestä välimuistista (1 h); vain haetun visan rivit haetaan erikseen.
import { henkiloSlug } from "@/lib/henkiloSlug";
import { getSupabase, getSupabaseListat } from "@/lib/supabase";
import { pelinNimi } from "./pelit";

export type TarkistusVisa = { id: string; slug: string; nimi: string; henkilo: string | null };
export type Syy = { t: string; a: string; n: string; p: number };
export type TarkistusRivi = {
  id: string; tyyppi: "visa" | "peli"; nimi: string; slug: string | null;
  /** Sija pistejärjestyksessä ennen vaihtelusääntöä. */
  pistesija: number;
  /** Sija lopullisella listalla; null = vaihtelusääntö tai pituus jätti pois. */
  sija: number | null;
  pisteet: number; laatu: "normaali" | "tayte" | "eri-laji" | "kiinnitetty"; syyt: Syy[];
};

/** Tätä vähemmän omia ehdotuksia = käsin täydennettävä. */
export const VAHINTAAN = 4;
const LAPSET = new Set(["4-7", "8-12"]);

export async function haeTarkistusvisat(): Promise<TarkistusVisa[]> {
  const sb = getSupabaseListat();
  if (!sb) return [];
  const [henkilot, ...sivut] = await Promise.all([
    sb.from("celebrities").select("name, trivia_quiz_id").not("trivia_quiz_id", "is", null).limit(1000),
    ...[0, 1].map((n) => sb.from("quiz_cards" as never).select("id, slug, title, display_title, game_mode, target_age").order("id").range(n * 1000, n * 1000 + 999)),
  ]);
  const hlo = new Map(((henkilot.data ?? []) as unknown as Array<{ name: string; trivia_quiz_id: string }>).map((h) => [h.trivia_quiz_id, h.name]));
  type R = { id: string; slug: string | null; title: string; display_title: string | null; game_mode: string | null; target_age: string | null };
  return sivut.flatMap((s) => (s.data ?? []) as unknown as R[])
    .filter((r) => r.slug && r.game_mode !== "mega" && !LAPSET.has(r.target_age ?? ""))
    .map((r) => ({ id: r.id, slug: r.slug!, nimi: r.display_title ?? r.title, henkilo: hlo.get(r.id) ?? null }))
    .sort((a, b) => a.nimi.localeCompare(b.nimi, "fi"));
}

/** Nimen osa, visan osoite tai henkilösivun osoite. Osoitteesta haetaan täsmällinen visa. */
export function etsiVisat(visat: TarkistusVisa[], haku: string): TarkistusVisa[] {
  const h = haku.trim().toLowerCase();
  if (!h) return [];
  const slug = h.replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop() ?? "";
  const tarkka = visat.filter((v) => v.slug === slug || (h.includes("/henkilo/") && v.henkilo && henkiloSlug(v.henkilo) === slug));
  return tarkka.length ? tarkka : visat.filter((v) => `${v.nimi} ${v.henkilo ?? ""} ${v.slug}`.toLowerCase().includes(h));
}

export async function haeTarkistusrivit(quizId: string, visat: TarkistusVisa[]): Promise<{ rivit: TarkistusRivi[]; laskettu: string | null }> {
  const { data } = (await getSupabase()?.from("quiz_suositukset" as never).select("*").eq("quiz_id" as never, quizId as never).order("pistesija" as never)) ?? { data: null };
  const nimet = new Map(visat.map((v) => [v.id, v]));
  type K = { ehdotettu_tyyppi: "visa" | "peli"; ehdotettu_id: string; pistesija: number; sija: number | null; pisteet: number | string; laatu: TarkistusRivi["laatu"]; syyt: Syy[] | null; laskettu: string };
  const raaka = (data ?? []) as unknown as K[];
  return {
    laskettu: raaka[0]?.laskettu ?? null,
    rivit: raaka.map((r) => {
      const v = r.ehdotettu_tyyppi === "visa" ? nimet.get(r.ehdotettu_id) : null;
      return {
        id: r.ehdotettu_id, tyyppi: r.ehdotettu_tyyppi, slug: v?.slug ?? null, nimi: v?.nimi ?? (r.ehdotettu_tyyppi === "peli" ? pelinNimi(r.ehdotettu_id) : r.ehdotettu_id),
        pistesija: r.pistesija, sija: r.sija, pisteet: Number(r.pisteet), laatu: r.laatu, syyt: r.syyt ?? [],
      };
    }),
  };
}

/** Visat, joilla on alle neljä omaa ehdotusta (täyte ei ole oma). Vähiten ensin. */
export async function haeHeikot(visat: TarkistusVisa[]): Promise<Array<TarkistusVisa & { omia: number }>> {
  const sb = getSupabaseListat();
  if (!sb) return [];
  const sijat = await Promise.all(Array.from({ length: VAHINTAAN }, (_, i) =>
    sb.from("quiz_suositukset" as never).select("quiz_id").eq("ehdotettu_tyyppi" as never, "visa" as never).eq("sija" as never, (i + 1) as never).in("laatu" as never, ["normaali", "kiinnitetty"] as never).limit(1000)));
  if (sijat.some((s) => s.error)) return [];
  const omia = new Map<string, number>();
  for (const s of sijat) for (const r of (s.data ?? []) as unknown as Array<{ quiz_id: string }>) omia.set(r.quiz_id, (omia.get(r.quiz_id) ?? 0) + 1);
  return visat.map((v) => ({ ...v, omia: omia.get(v.id) ?? 0 })).filter((v) => v.omia < VAHINTAAN).sort((a, b) => a.omia - b.omia);
}
