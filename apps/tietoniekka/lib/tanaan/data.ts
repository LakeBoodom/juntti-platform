// PÄIVÄN VISA (ent. Tänään) — haku palvelimella. Tuotannossa julkinen avain: RLS näyttää vain julkaistut lehdet, joiden päivä on
// tänään tai aiemmin (Suomen aikaa), joten huomisen vastauksia ei voi lukea etukäteen. Esikatselussa (Vercel preview ja
// paikallinen kehitys) service role, jotta luonnoksia ja tulevia päiviä voi testata (?pvm=YYYY-MM-DD).
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@juntti/db";
import type { Juttu, Kansi, Lehti, Pahkina } from "./tyypit";

/** Esikatselu = kaikki paitsi tuotanto. */
export const tanaanEsikatselu = () => process.env.VERCEL_ENV !== "production";

/** salliLuonnos: adminin allekirjoittama kannen esikatselu myös tuotannossa (lib/tanaan/kansiAvain.ts). */
function asiakas(salliLuonnos = false) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const palvelu = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon) return null;
  const avain = (tanaanEsikatselu() || salliLuonnos) && palvelu ? palvelu : anon;
  return createClient<Database>(url, avain, { auth: { persistSession: false } });
}

/** Pelkkä kansi (adminin esikatselu, /paivan-visa/kansi). Ei kysymyksiä eikä vastauksia. */
export async function haeKansi(pvm: string, salliLuonnos: boolean): Promise<{ kansi: Kansi; juhla: string | null; luonnos: boolean } | null> {
  if (!PVM.test(pvm)) return null;
  const sb = asiakas(salliLuonnos);
  if (!sb) return null;
  const { data } = await sb.from("paivan_visa_paivat").select("kansi, juhla, tila").eq("pvm", pvm).maybeSingle();
  if (!data?.kansi) return null;
  return { kansi: data.kansi as Kansi, juhla: data.juhla, luonnos: data.tila !== "julkaistu" };
}

const PVM = /^\d{4}-\d{2}-\d{2}$/;

/** Paikan nimi pelaajalle (kicker). */
export const PAIKAN_NIMI: Record<string, string> = {
  ajankohtaista: "Ajankohtaista",
  paivan_visa: "Päivän visa",
  synttarit: "Synttärit",
  tana_paivana: "Tänä päivänä",
  pelimuoto: "Pelimuoto",
};

// Päivän visa 2.0 (9.12.2026): data tulee tauluista paivan_visa_paivat + paivan_visa_kysymykset (paikat 1–7, 7 =
// pelimuoto). Vaiheen 1 välimalli: vanha lehtinäkymä lukee kysymykset 1–6 juttuina ja paikan 7 pähkinänä. Pelinäkymä
// kirjoitetaan uuteen malliin vaiheessa 2.
export async function haeLehti(pvm: string): Promise<Lehti | null> {
  if (!PVM.test(pvm)) return null;
  const sb = asiakas();
  if (!sb) return null;
  const [{ data: l }, { data: j }] = await Promise.all([
    sb.from("paivan_visa_paivat").select("pvm, tila, juhla, kansi, loppi").eq("pvm", pvm).maybeSingle(),
    sb.from("paivan_visa_kysymykset").select("*").eq("pvm", pvm).order("nro"),
  ]);
  if (!l || !j || j.length !== 7) return null;
  // Luonnos vain esikatselussa (tuotannossa RLS ei edes palauta sitä).
  if (l.tila !== "julkaistu" && !tanaanEsikatselu()) return null;
  const jutut: Juttu[] = [];
  let pahkina: Pahkina | null = null;
  for (const r of j) {
    if (r.paikka === "pelimuoto") {
      const peli = r.peli as { muoto?: string; a?: { teksti: string; arvo: string }; b?: { teksti: string; arvo: string }; oikea?: number; kohteet?: Array<{ teksti: string; arvo: string; sija: number }> } | null;
      if (peli?.muoto === "kumpi" && peli.a && peli.b && (peli.oikea === 0 || peli.oikea === 1)) {
        pahkina = { muoto: "kumpi", kysymys: r.kysymys ?? "", a: peli.a, b: peli.b, oikea: peli.oikea };
      } else if (peli?.muoto === "jarjesta" && peli.kohteet?.length === 4) {
        pahkina = { muoto: "jarjesta", saanto: r.kysymys ?? "", ylin: "", alin: "", kohteet: peli.kohteet };
      }
      continue;
    }
    if (!r.juonto || !r.kysymys || !r.selitys || r.oikea == null || r.vaihtoehdot?.length !== 4) return null;
    jutut.push({
      sivu: r.nro,
      osasto: PAIKAN_NIMI[r.paikka] ?? r.paikka,
      juttu: r.juonto,
      teksti: (r.teksti as Juttu["teksti"]) ?? null,
      kuva: r.kuva,
      kuvaAlt: r.kuva_alt,
      kysymys: r.kysymys,
      vaihtoehdot: r.vaihtoehdot as Juttu["vaihtoehdot"],
      oikea: r.oikea,
      selitys: r.selitys,
      lahde: r.lahde_nimi,
      jatko: (r.jatko as Juttu["jatko"]) ?? null,
    });
  }
  if (!pahkina) return null;
  return {
    pvm: l.pvm,
    juhla: l.juhla,
    jutut,
    pahkina,
    kansi: (l.kansi as Kansi | null) ?? null,
    loppi: l.loppi ?? [],
    luonnos: l.tila !== "julkaistu",
  };
}
