"use client";
// ÄLYPELIEN MITTAUS (Älypelit 1.0 / 04-MITTAUS, Heikki 18.12.2026). Taulu alypelit_tapahtumat (vain kirjoitus,
// migraatio supabase/migrations/20261221_alypelit_tapahtumat.sql, ajettu tuotantoon 18.12.2026).
// Sama vierailu ja testiliikenteen tunnistus kuin Karttapelien ja suositusten mittauksessa (lib/seuraavaksi/siirto.ts).
// Yritys = yksi kierros yhdellä tehtävällä (yritys_id, selaimen luoma). Tuplakirjauksen esto: kannan yksilöivä indeksi
// (yritys_id, tapahtuma) kertaluonteisille tapahtumille + istuntomuisti, joten sivun päivitys tai paluu ei kirjaa uudelleen.
// Mittausvirhe ei koskaan riko sivua. Ei henkilötietoja.
import { onTestiliikenne, uusiTunnus, vierailu } from "@/lib/seuraavaksi/siirto";
import { kirjaaAloitus as kirjaaPeliAloitus, kirjaaValmis as kirjaaPeliValmis } from "@/lib/pelimittaus";
import { PASSIN_KATTO } from "./pelit";
import type { AlyPeli } from "./tyypit";

export type AlyTapahtuma =
  | "nosto_naytto" | "nosto_avaus" | "kortti_avaus" | "aloitus" | "valmis" | "luovutus" | "keskeytys"
  | "uusi_kierros" | "aihe_vaihto" | "passi_avaus" | "jako_avaus" | "jako_kanava" | "jako_vahvistettu" | "saapuminen"
  /** Passi täyttyi (7/7), kerran päivässä per selain. */
  | "passi_taysi"
  /** Etusivun banneri: nappi ja näkyvissä ollut kuva. */
  | "banneri_klikkaus";

/** Kertaluonteiset tapahtumat (yksi per yritys). */
const KERRAN: AlyTapahtuma[] = ["aloitus", "valmis", "luovutus", "keskeytys"];

export type AlyLahde = "hubi" | "nosto" | "kokoelma" | "jako" | "suora" | "tulos" | "banneri";

export type AlyYritys = {
  id: string;
  peli: AlyPeli;
  tehtava: string;
  versio: number;
  aihe: string | null;
  taso: string | null;
  lahde: AlyLahde;
  kokoelma: string | null;
  /** Päivän haasteen päivä tai null (vapaa peli). */
  paiva: string | null;
};

/** Pelin lähde osoitteesta (?l=hubi|nosto|banneri|tulos|kokoelma:<slug>, ?j= jaettu). */
export function lahdeOsoitteesta(): { lahde: AlyLahde; kokoelma: string | null } {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.has("j")) return { lahde: "jako", kokoelma: null };
    const l = q.get("l") ?? "";
    if (l.startsWith("kokoelma:")) return { lahde: "kokoelma", kokoelma: l.slice(9, 60) };
    if (l === "hubi" || l === "nosto" || l === "tulos" || l === "banneri") return { lahde: l, kokoelma: null };
  } catch {
    /* ei selainta */
  }
  return { lahde: "suora", kokoelma: null };
}

export function uusiYritys(o: Omit<AlyYritys, "id" | "lahde" | "kokoelma"> & Partial<Pick<AlyYritys, "lahde" | "kokoelma">>): AlyYritys {
  const l = lahdeOsoitteesta();
  return { id: uusiTunnus(), lahde: o.lahde ?? l.lahde, kokoelma: o.kokoelma ?? l.kokoelma, ...o };
}

const kirjattu = (k: string) => {
  try {
    if (sessionStorage.getItem(k)) return true;
    sessionStorage.setItem(k, "1");
  } catch {
    /* ei istuntomuistia: kanta estää tuplat */
  }
  return false;
};

export function kirjaaAly(tapahtuma: AlyTapahtuma, t: {
  peli?: AlyPeli | null; yritys?: AlyYritys | null; aihe?: string | null; taso?: string | null; lahde?: string | null;
  pisteet?: number | null; max?: number | null; kanava?: string | null; tulosMukana?: boolean | null; passi?: number | null;
  /** Kerrostalokyttääjä: käytetyt vihjeet ja aktiivinen peliaika sekunteina. */
  vihjeet?: number | null; kesto?: number | null;
  nappi?: "ala-rakentaa" | "kaikki-alypelit" | "muut-alypelit"; kuva?: "mikko" | "laura";
} = {}) {
  // NEXT_PUBLIC_ALYPELIT_MITTAUS_URL: erillinen testikanta mittauksen testaukseen (ei asetettu Vercelissä → Supabase).
  const url = process.env.NEXT_PUBLIC_ALYPELIT_MITTAUS_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return;
  try {
    const y = t.yritys ?? null;
    if (y && KERRAN.includes(tapahtuma) && kirjattu(`tn_aly_${y.id}_${tapahtuma}`)) return;
    // Yhtenäinen pelimittaus (lib/pelimittaus.ts): Älypelien aloitus ja valmis myös peli_tapahtumat-tauluun.
    const alyPeli = t.peli ?? y?.peli;
    if (alyPeli && tapahtuma === "aloitus") kirjaaPeliAloitus(`alypeli_${alyPeli}`, y?.aihe ?? null);
    if (alyPeli && tapahtuma === "valmis") kirjaaPeliValmis(`alypeli_${alyPeli}`, y?.aihe ?? null, { oikein: t.pisteet ?? null, yhteensa: t.max ?? null });
    const v = vierailu();
    const s = (x: string | null | undefined, n: number) => (x ? x.slice(0, n) : null);
    void fetch(`${url}/rest/v1/alypelit_tapahtumat`, {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        tapahtuma,
        peli: t.peli ?? y?.peli ?? null,
        yritys_id: y?.id ?? null,
        tehtava: s(y?.tehtava, 200),
        versio: y?.versio ?? null,
        aihe: s(t.aihe ?? y?.aihe, 60),
        taso: s(t.taso ?? y?.taso, 20),
        lahde: s(t.lahde ?? y?.lahde, 20),
        kokoelma: s(y?.kokoelma, 60),
        haaste_paiva: y?.paiva ?? null,
        pisteet: typeof t.pisteet === "number" ? t.pisteet : null,
        max: typeof t.max === "number" ? t.max : null,
        kanava: s(t.kanava, 20),
        tulos_mukana: typeof t.tulosMukana === "boolean" ? t.tulosMukana : null,
        passi: typeof t.passi === "number" ? Math.max(0, Math.min(PASSIN_KATTO, t.passi)) : null,
        vierailu_id: v?.id ?? null,
        testi: onTestiliikenne(),
        /* Vain kun arvo on (migraatio 20261223_kerrostalokyttaaja_mittaus.sql): muiden pelien rivit eivät riipu sarakkeista. */
        ...(typeof t.vihjeet === "number" ? { vihjeet: Math.min(200, t.vihjeet) } : {}),
        ...(typeof t.kesto === "number" ? { kesto_s: Math.min(86400, Math.round(t.kesto)) } : {}),
        ...(t.nappi ? { nappi: t.nappi } : {}),
        ...(t.kuva ? { kuva: t.kuva } : {}),
      }),
    }).catch(() => {});
  } catch {
    /* mittaus ei saa koskaan rikkoa sivua */
  }
}
