"use client";
// KARTTAPELIEN MITTAUS (Karttapelit 2.4 §10, Heikki 17.12.2026). Taulu karttapelit_tapahtumat (vain kirjoitus),
// tunnusluvut näkymissä karttapelit_vierailut (vähintään kaksi eri karttapeliä samalla vierailulla, eri pelien keskimäärä)
// ja karttapelit_mittarit. Sama vierailu ja testiliikenteen tunnistus kuin suositusten mittauksessa
// (lib/seuraavaksi/siirto.ts). Mittausvirhe ei koskaan riko sivua (kaikki try/catchissa). Ei henkilötietoja.
import { onTestiliikenne, vierailu } from "@/lib/seuraavaksi/siirto";

/** Pelit, jotka taulun rajoite karttapelit_tapahtumat_peli_check sallii. Uusi peli: ensin migraatio, sitten rivi tähän. */
const MITATTAVAT = ["rajanaapurit", "osavaltiot", "kuntaliitos", "junankuljettaja", "mika-maa", "kelikamera", "saaniekka", "kartanlukija", "vaalipiiriketju"] as const;
export type Karttapeli = (typeof MITATTAVAT)[number];
export const onMitattava = (peli: string): peli is Karttapeli => (MITATTAVAT as readonly string[]).includes(peli);
export type KarttaTapahtuma =
  | "nosto_naytto" | "nosto_aloitus" | "kortti_naytto" | "kortti_aloitus" | "suodatin" | "passi_avaus"
  | "valinta" | "aloitus" | "valmis" | "saapuminen" | "jako_avaus" | "jako_kanava" | "jako_vahvistettu";

/** Tuliko pelaaja jaetusta linkistä (?j= jakotunnus tai ?tulos= kaverin tulos)? Muistetaan vierailun ajan. */
export function jaetusta(): boolean {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.has("j") || q.has("tulos")) window.sessionStorage.setItem("tn_kp_jaettu", "1");
    return window.sessionStorage.getItem("tn_kp_jaettu") === "1";
  } catch {
    return false;
  }
}

export function kirjaaKartta(tapahtuma: KarttaTapahtuma, t: {
  peli?: Karttapeli | null; tapa?: string | null; alue?: string | null; tulos?: boolean | null;
  passiMaara?: number | null; passiTavoite?: number | null;
} = {}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return;
  try {
    const v = vierailu();
    void fetch(`${url}/rest/v1/karttapelit_tapahtumat`, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}`, Prefer: "return=minimal" },
      body: JSON.stringify({
        tapahtuma,
        peli: t.peli ?? null,
        tapa: t.tapa ? t.tapa.slice(0, 40) : null,
        alue: t.alue ? t.alue.slice(0, 60) : null,
        tulos: typeof t.tulos === "boolean" ? t.tulos : null,
        passi_maara: typeof t.passiMaara === "number" ? Math.max(0, Math.min(20, t.passiMaara)) : null,
        passi_tavoite: typeof t.passiTavoite === "number" ? Math.max(0, Math.min(20, t.passiTavoite)) : null,
        jaettu: jaetusta(),
        vierailu_id: v?.id ?? null,
        testi: onTestiliikenne(),
      }),
    }).catch(() => {});
  } catch {
    /* mittaus ei saa koskaan rikkoa sivua */
  }
}

/** Pelin tapa osoitteesta: haaste (jaettu tai arvottu haastelinkki), alue, satunnainen tai yhteinen. */
export function pelitapa(o: { yhteinen: boolean; alue: string | null; satunnainen: boolean }): string {
  if (o.yhteinen) return "yhteinen";
  if (o.alue) return "alue";
  return o.satunnainen ? "satunnainen" : "haaste";
}
