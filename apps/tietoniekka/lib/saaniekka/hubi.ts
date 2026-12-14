// SÄÄNIEKKA-HUBIN OSIOT (CC-brief 14.12.2026). Osio näkyy vain, kun siinä on vähintään MIN_KORTTEJA korttia
// (Päivän sää, Eilen Suomessa ja Säävuosi ovat poikkeuksia). Tyhjiä "tulossa"-osioita ei tehdä.
import { getSupabase } from "@/lib/supabase";
import type { RiviKortti } from "@/components/tn20/korttirivi/KorttiRivi";

export const MIN_KORTTEJA = 4;

/** Säävuosi-peli: oma brief, data tammikuussa. Täytä rivi, niin kortti tulee Eilen Suomessa -osion alle. */
export const SAAVUOSI: RiviKortti | null = null;

/** Visaosiot: visat slugeina, järjestys on näyttöjärjestys. Rivikuva: public/20/rivi/saa-<slug>.webp (scripts/rivikuvat.py). */
const VISAOSIOT = [
  /* Ennätysvisat (Suomen sää-, pakkas- ja helle-ennätykset) lisätään tähän, kun visat ovat valmiit. */
  { id: "saaennatykset", otsikko: "Sääennätykset", slugit: [] as string[] },
  { id: "saavisat", otsikko: "Säävisat", slugit: ["hurjimmat-myrskyt-suomessa", "maailman-kylmimmat-kolkat", "maailman-kuumimmat-kolkat", "maailman-sateisimmat-kolkat", "saa-ja-ilmakeha-taivaan-pikkuprintti"] },
];

export async function hubinVisaosiot(): Promise<Array<{ id: string; otsikko: string; kortit: RiviKortti[] }>> {
  const sb = getSupabase(), slugit = VISAOSIOT.flatMap((o) => o.slugit);
  if (!sb || !slugit.length) return [];
  /* quiz_cards näyttää vain julkaistut visat. */
  const { data } = await sb.from("quiz_cards" as never).select("slug, title, display_title").in("slug", slugit);
  const visat = new Map(((data ?? []) as unknown as Array<{ slug: string; title: string; display_title: string | null }>).map((v) => [v.slug, v]));
  return VISAOSIOT.map((o) => ({
    id: o.id, otsikko: o.otsikko,
    kortit: o.slugit.flatMap((s) => {
      const v = visat.get(s);
      return v ? [{ href: `/visa/${s}`, kuva: `/20/rivi/saa-${s}.webp`, kuvaton: "Sää", merkki: "Tietovisa", nimi: v.display_title ?? v.title.split(" – ")[0] }] : [];
    }),
  })).filter((o) => o.kortit.length >= MIN_KORTTEJA);
}
