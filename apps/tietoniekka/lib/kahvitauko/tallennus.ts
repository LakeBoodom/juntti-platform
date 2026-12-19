// KAHVITAUKO 1.1 — pelaajan tallennus selaimessa (sopimus §5): eteneminen tn_kahvitauko_<pvm>, oma putki
// tn_kahvitauko_putki. EI kirjoita Päivän visa 1.0:n avaimiin (tn_paivan_visa_putki, tn_pv2_<pvm>).
// Tilastot: pelimuoto_pelit (pelimuoto 'paivan_visa', avain 'kahvitauko:<pvm>') ja paivan_visa_vastaukset
// kysymyskohtaisesti, vain julkaistusta painoksesta (ei esikatselusta). Kaikki best-effort.
import { siirraPvm } from "@juntti/kahvitauko";
import { getSupabase } from "@/lib/supabase";
import { istunto, kirjaaPelimuotoPeli } from "@/lib/pelimuotoPelit";
import type { KtEteneminen, Nro } from "./tyypit";

const avain = (pvm: string) => `tn_kahvitauko_${pvm}`;
const PUTKI = "tn_kahvitauko_putki";

export const tyhjaEteneminen = (): KtEteneminen => ({ valinnat: Array(6).fill(null), q7: null, aloitus: null, nyt: null, valmis: false });

const onNro = (x: unknown): x is Nro => typeof x === "number" && Number.isInteger(x) && x >= 1 && x <= 7;

export function lueEteneminen(pvm: string): KtEteneminen | null {
  try {
    const v = JSON.parse(localStorage.getItem(avain(pvm)) ?? "null");
    if (!v || !Array.isArray(v.valinnat) || v.valinnat.length !== 6) return null;
    const q7 = v.q7 && typeof v.q7.ok === "boolean" && Array.isArray(v.q7.valinta)
      ? { ok: v.q7.ok as boolean, valinta: (v.q7.valinta as unknown[]).filter((x): x is number => typeof x === "number") }
      : null;
    return {
      valinnat: v.valinnat.map((x: unknown) => (typeof x === "number" && x >= 0 && x <= 3 ? x : null)),
      q7,
      aloitus: onNro(v.aloitus) ? v.aloitus : null,
      nyt: onNro(v.nyt) ? v.nyt : null,
      valmis: v.valmis === true && !!q7,
      oikein: typeof v.oikein === "number" && v.oikein >= 0 && v.oikein <= 7 ? v.oikein : undefined,
      kirjattu: v.kirjattu === true,
    };
  } catch {
    return null;
  }
}

export function tallennaEteneminen(pvm: string, e: KtEteneminen) {
  try { localStorage.setItem(avain(pvm), JSON.stringify(e)); } catch { /* estetty muisti */ }
}

export type KtPutki = { pituus: number; viimeisin: string | null };

/** Oma putki: peräkkäiset painokset (painoksen päivämäärä, Suomen aikaa). Voimassa, jos viimeisin on tämä tai edellinen painos. */
export function luePutki(viimeisinPainos: string): KtPutki {
  try {
    const v = JSON.parse(localStorage.getItem(PUTKI) ?? "null") as { count?: number; last?: string } | null;
    if (!v?.last || !v.count) return { pituus: 0, viimeisin: null };
    if (v.last === viimeisinPainos || v.last === siirraPvm(viimeisinPainos, -1)) return { pituus: v.count, viimeisin: v.last };
    return { pituus: 0, viimeisin: null };
  } catch {
    return { pituus: 0, viimeisin: null };
  }
}

/** Kasvattaa omaa putkea kerran painosta kohden. Vanhempi painos (arkistolinkki) ei muuta putkea. */
export function paivitaPutki(pvm: string): KtPutki {
  try {
    const v = JSON.parse(localStorage.getItem(PUTKI) ?? "null") as { count?: number; last?: string } | null;
    if (v?.last && v.last >= pvm) return luePutki(v.last);
    const count = v?.last === siirraPvm(pvm, -1) ? (v.count ?? 0) + 1 : 1;
    localStorage.setItem(PUTKI, JSON.stringify({ count, last: pvm }));
    return { pituus: count, viimeisin: pvm };
  } catch {
    return { pituus: 0, viimeisin: null };
  }
}

/** Kysymyskohtainen vastaus (RLS hyväksyy vain julkaistun päivän; yksilöivä indeksi estää tuplat). */
export function kirjaaVastaus(r: { pvm: string; nro: number; versio: number; valinta: number | null; oikein: boolean; esikatselu: boolean }) {
  if (r.esikatselu) return;
  try {
    const sb = getSupabase();
    if (!sb) return;
    void sb.from("paivan_visa_vastaukset").insert({
      pvm: r.pvm, nro: r.nro, versio: r.versio, valinta: r.valinta, oikein: r.oikein, session_id: istunto(),
    }).then(() => undefined, () => undefined);
  } catch { /* best-effort */ }
}

/** Valmistuminen x/7 omalla tilastotunnisteella. Kutsuja merkitsee etenemiseen kirjattu = true ennen kutsua. */
export function kirjaaValmis(pvm: string, oikein: number, esikatselu: boolean) {
  if (esikatselu) return;
  void kirjaaPelimuotoPeli({ pelimuoto: "paivan_visa", avain: `kahvitauko:${pvm}`, oikein, yhteensa: 7 });
}
