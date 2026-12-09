// PÄIVÄN VISA 2.0 — haku palvelimella (toteutusbrief 9.12.2026, vaihe 2). Tuotannossa julkinen avain: RLS näyttää vain
// julkaistut päivät, joiden pvm on tänään tai aiemmin (Suomen aikaa), joten huomisen vastauksia ei voi lukea etukäteen.
// Esikatselussa (Vercel preview ja paikallinen kehitys) service role, jotta luonnoksia ja tulevia päiviä voi testata (?pvm=).
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@juntti/db";
import type { Kansi, Kysymys, Paiva, Seitsemas } from "./tyypit";

/** Esikatselu = kaikki paitsi tuotanto. */
export const tanaanEsikatselu = () => process.env.VERCEL_ENV !== "production";

const PVM = /^\d{4}-\d{2}-\d{2}$/;

/** salliLuonnos: adminin allekirjoittama kannen esikatselu myös tuotannossa (lib/tanaan/kansiAvain.ts). */
function asiakas(salliLuonnos = false) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const palvelu = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon) return null;
  const avain = (tanaanEsikatselu() || salliLuonnos) && palvelu ? palvelu : anon;
  return createClient<Database>(url, avain, { auth: { persistSession: false } });
}

/** Paikan nimi pelaajalle (kicker). */
export const PAIKAN_NIMI: Record<string, string> = {
  ajankohtaista: "Ajankohtaista",
  paivan_visa: "Päivän visa",
  synttarit: "Synttärit",
  tana_paivana: "Tänä päivänä",
};

/** Pelkkä kansi (adminin esikatselu, /esikatselu/paivan-visa-kansi). Ei kysymyksiä eikä vastauksia. */
export async function haeKansi(pvm: string, salliLuonnos: boolean): Promise<{ kansi: Kansi; juhla: string | null; luonnos: boolean } | null> {
  if (!PVM.test(pvm)) return null;
  const sb = asiakas(salliLuonnos);
  if (!sb) return null;
  const { data } = await sb.from("paivan_visa_paivat").select("kansi, juhla, tila").eq("pvm", pvm).maybeSingle();
  if (!data?.kansi) return null;
  return { kansi: data.kansi as Kansi, juhla: data.juhla, luonnos: data.tila !== "julkaistu" };
}

type Jatko = { teksti?: string; quiz_id?: string | null; url?: string | null } | null;
type PeliJson = {
  muoto?: string;
  a?: { teksti: string; arvo: string }; b?: { teksti: string; arvo: string }; oikea?: number;
  kohteet?: Array<{ teksti: string; arvo: string; sija: number }>;
} | null;

/** Päivä peliin. null = ei julkaistua (tai esikatselussa ei kokonaista) päivää → sivu näyttää nykyisen Päivän visan. */
export async function haePaiva(pvm: string): Promise<Paiva | null> {
  if (!PVM.test(pvm)) return null;
  const sb = asiakas();
  if (!sb) return null;
  const [{ data: d }, { data: rivit }] = await Promise.all([
    sb.from("paivan_visa_paivat").select("pvm, tila, juhla, kansi, loppi").eq("pvm", pvm).maybeSingle(),
    sb.from("paivan_visa_kysymykset").select("*").eq("pvm", pvm).order("nro"),
  ]);
  if (!d || !rivit || rivit.length !== 7) return null;
  // Luonnos vain esikatselussa (tuotannossa RLS ei edes palauta sitä).
  if (d.tila !== "julkaistu" && !tanaanEsikatselu()) return null;

  // Jatkovisojen osoitteet: quiz_id → /visa/<slug>.
  const visaIdt = rivit.map((r) => (r.jatko as Jatko)?.quiz_id).filter((x): x is string => !!x);
  const slugit = new Map<string, string>();
  if (visaIdt.length) {
    const { data: visat } = await sb.from("quizzes").select("id, slug").in("id", visaIdt);
    for (const v of visat ?? []) if (v.slug) slugit.set(v.id, v.slug);
  }

  const kysymykset: Kysymys[] = [];
  let seitsemas: Seitsemas | null = null;
  for (const r of rivit) {
    if (r.paikka === "pelimuoto") {
      const p = r.peli as PeliJson;
      if (p?.muoto === "kumpi" && p.a && p.b && (p.oikea === 0 || p.oikea === 1)) {
        seitsemas = { nro: 7, kicker: "Kumpi?", juonto: r.juonto ?? "", versio: r.versio, peli: { muoto: "kumpi", kysymys: r.kysymys ?? "", a: p.a, b: p.b, oikea: p.oikea } };
      } else if (p?.muoto === "jarjesta" && p.kohteet?.length === 4) {
        seitsemas = { nro: 7, kicker: "Järjestä", juonto: r.juonto ?? "", versio: r.versio, peli: { muoto: "jarjesta", saanto: r.kysymys ?? "", kohteet: p.kohteet } };
      }
      continue;
    }
    if (!r.juonto || !r.kysymys || !r.selitys || r.oikea == null || r.vaihtoehdot?.length !== 4) return null;
    const j = r.jatko as Jatko;
    const url = j?.quiz_id ? (slugit.has(j.quiz_id) ? `/visa/${slugit.get(j.quiz_id)}` : null) : j?.url ?? null;
    kysymykset.push({
      nro: r.nro,
      kicker: PAIKAN_NIMI[r.paikka] ?? r.paikka,
      juonto: r.juonto,
      kysymys: r.kysymys,
      vaihtoehdot: r.vaihtoehdot as Kysymys["vaihtoehdot"],
      oikea: r.oikea,
      selitys: r.selitys,
      lahde: r.lahde_nimi,
      jatko: j?.teksti && url ? { teksti: j.teksti, url } : null,
      kuva: r.kuva,
      kuvaAlt: r.kuva_alt,
      versio: r.versio,
    });
  }
  if (!seitsemas || kysymykset.length !== 6) return null;
  return {
    pvm: d.pvm,
    juhla: d.juhla,
    kysymykset,
    seitsemas,
    kansi: (d.kansi as Kansi | null) ?? null,
    loppi: d.loppi ?? [],
    luonnos: d.tila !== "julkaistu",
  };
}
