// PÄIVÄN VISA 2.0 — pelaajan eteneminen, putki ja vastausten kirjaus selaimessa (vaihe 2, 9.12.2026).
// Eteneminen: oma localStorage-avain per päivä, ei kirjautumista. Putki: sama tn_paivan_visa_putki {count, last} kuin
// ylätunnisteen Putki-nappi ja visapeli (brief: "luetaan samasta lähteestä kuin nykyinen Putki"). Vastaukset kirjataan
// kysymyskohtaisesti (paivan_visa_vastaukset) ja tulos x/7 pelimuoto_pelit-tauluun. Kaikki best-effort.
import { getSupabase } from "@/lib/supabase";
import { istunto, kirjaaPelimuotoPeli } from "@/lib/pelimuotoPelit";
import type { Eteneminen } from "./tyypit";

const avain = (pvm: string) => `tn_pv2_${pvm}`;
const PUTKI = "tn_paivan_visa_putki";
const PARAS = "tn_paivan_visa_putki_paras";

export function lueEteneminen(pvm: string): Eteneminen | null {
  try {
    const v = JSON.parse(localStorage.getItem(avain(pvm)) ?? "null");
    if (!v || !Array.isArray(v.valinnat) || v.valinnat.length !== 6 || typeof v.sivu !== "number") return null;
    const q7 = v.q7 && typeof v.q7.ok === "boolean" && Array.isArray(v.q7.valinta)
      ? { ok: v.q7.ok as boolean, valinta: (v.q7.valinta as unknown[]).filter((x): x is number => typeof x === "number") }
      : null;
    return {
      valinnat: v.valinnat.map((x: unknown) => (typeof x === "number" && x >= 0 && x <= 3 ? x : null)),
      q7,
      sivu: Math.max(0, Math.min(7, v.sivu)),
      valmis: v.valmis === true && !!q7,
      oikein: typeof v.oikein === "number" && v.oikein >= 0 && v.oikein <= 7 ? v.oikein : undefined,
    };
  } catch {
    return null;
  }
}

export function tallennaEteneminen(pvm: string, e: Eteneminen) {
  try { localStorage.setItem(avain(pvm), JSON.stringify(e)); } catch { /* estetty storage */ }
}

/** Paikallinen päivä YYYY-MM-DD (sama laskenta kuin StreakButton ja visapeli). */
function paikallinen(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export type Putki = { pituus: number; viimeisin: string | null; tanaan: string };

/** Putki samasta lähteestä kuin ylätunnisteen Putki-nappi: voimassa, jos viimeisin pelipäivä on tänään tai eilen. */
export function luePutki(): Putki {
  const nyt = new Date();
  const tanaan = paikallinen(nyt);
  try {
    const eilinen = new Date(nyt); eilinen.setDate(nyt.getDate() - 1);
    const v = JSON.parse(localStorage.getItem(PUTKI) ?? "null") as { count?: number; last?: string } | null;
    if (!v?.last || !v.count) return { pituus: 0, viimeisin: null, tanaan };
    if (v.last === tanaan || v.last === paikallinen(eilinen)) return { pituus: v.count, viimeisin: v.last, tanaan };
    return { pituus: 0, viimeisin: null, tanaan };
  } catch {
    return { pituus: 0, viimeisin: null, tanaan };
  }
}

/** Kasvattaa yhteistä putkea (kerran päivässä), kuten visapelin updateDailyStreak. */
export function paivitaPutki(): Putki {
  try {
    const nyt = new Date();
    const tanaan = paikallinen(nyt);
    const eilinen = new Date(nyt); eilinen.setDate(nyt.getDate() - 1);
    const v = JSON.parse(localStorage.getItem(PUTKI) ?? "null") as { count?: number; last?: string } | null;
    let count = 1;
    if (v?.last === tanaan) count = v.count ?? 1;
    else if (v?.last === paikallinen(eilinen)) count = (v.count ?? 0) + 1;
    localStorage.setItem(PUTKI, JSON.stringify({ count, last: tanaan }));
    const paras = Number(localStorage.getItem(PARAS) ?? "0") || 0;
    if (count > paras) localStorage.setItem(PARAS, String(count));
    return { pituus: count, viimeisin: tanaan, tanaan };
  } catch {
    return luePutki();
  }
}

/** Yksi vastaus kysymyskohtaiseen tilastoon (oikein-% vaikeustason ohjaukseen). RLS hyväksyy vain julkaistun päivän. */
export function kirjaaVastaus(r: { pvm: string; nro: number; versio: number; valinta: number | null; oikein: boolean; luonnos: boolean }) {
  if (r.luonnos) return;
  try {
    const sb = getSupabase();
    if (!sb) return;
    void sb.from("paivan_visa_vastaukset").insert({
      pvm: r.pvm, nro: r.nro, versio: r.versio, valinta: r.valinta, oikein: r.oikein, session_id: istunto(),
    }).then(() => undefined, () => undefined);
  } catch { /* best-effort */ }
}

/** Tulos x/7 samaan tauluun kuin muiden päiväpelien tulokset. */
export function kirjaaTulos(pvm: string, oikein: number, luonnos: boolean) {
  if (luonnos) return;
  void kirjaaPelimuotoPeli({ pelimuoto: "paivan_visa", avain: pvm, oikein, yhteensa: 7 });
}

/** Vanhan Mikä maa? -pähkinän paluulinkki (sessionStorage). 2.0:ssa ei käytössä; Mikä maa? lukee sen yhä. */
export const TANAAN_PALUU = "tn_tanaan_paluu";
