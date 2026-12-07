// AIKAMATKA (Heikki 6.–7.12.2026, CD-paketti kierros 2): pelaaja valitsee vuoden ja pelaa sen vuoden visan.
//
// Vuosivisat ovat tavallisia visoja: slug `takaisin-vuoteen-VVVV`, collection = category = 'aikamatka' (pysyvät poissa
// Historia-kokoelmasta, pelisivun murupolku vie /aikamatka-hubiin). Cowork tekee visat; julkaistujen vuosien lista tulee
// kannasta, ei kovakoodattuna (sama lista hubin valitsimeen, vuosikymmeniin ja Kaikki vuodet -listaan).
//
// Julkaisukytkin: tuotannossa hubi ja vuosisivut ovat 404, kunnes AIKAMATKA_JULKAISTU = true (konsepti §8: julkaisu
// vasta, kun vähintään 1985–2014 on valmis). Esikatselussa ja paikallisesti sivut näkyvät aina.
import { cache } from "react";
import { getSupabase } from "@/lib/supabase";

export const AIKAMATKA_JULKAISTU = false;
export const aikamatkaNakyvissa = () => AIKAMATKA_JULKAISTU || process.env.VERCEL_ENV !== "production";

export const AIKAMATKA_POLKU = "/aikamatka";
export const vuosiSlug = (y: number) => `takaisin-vuoteen-${y}`;
export const vuosiPolku = (y: number) => `${AIKAMATKA_POLKU}/${y}`;
export const vuosikymmenPolku = (alku: number) => `${AIKAMATKA_POLKU}/${alku}-luku`;
export const vuosikymmen = (y: number) => Math.floor(y / 10) * 10;

/** Vuosikymmenten tunnistevärit (CD kierros 2): vain tunnistamiseen, ei toimintoväreiksi. */
export type Vuosikymmen = { alku: number; nimi: string; vari: string; kuvaus: string };
export const VUOSIKYMMENET: Vuosikymmen[] = [
  { alku: 1960, nimi: "60-luku", vari: "#5BB5A2", kuvaus: "Rautalanka, mustavalko-tv ja kuulento" },
  { alku: 1970, nimi: "70-luku", vari: "#E58A3C", kuvaus: "Virénin kullat, diskot ja öljykriisi" },
  { alku: 1980, nimi: "80-luku", vari: "#E26AA6", kuvaus: "Videovuokraamot, korvalappustereot ja Koivisto" },
  { alku: 1990, nimi: "90-luku", vari: "#A08CF2", kuvaus: "Kasetit, lama ja Leijonien kulta" },
  { alku: 2000, nimi: "2000-luku", vari: "#5AAAE8", kuvaus: "Euro, tekstiviestit ja Lordi" },
  { alku: 2010, nimi: "2010-luku", vari: "#EC7466", kuvaus: "Älypuhelimet, Leijonat 2011 ja somevuodet" },
  { alku: 2020, nimi: "2020-luku", vari: "#CDBE8E", kuvaus: "Etäpäivät, kultakevät 2022 ja Nato" },
];
export const vuosikymmenTiedot = (alku: number) => VUOSIKYMMENET.find((v) => v.alku === alku) ?? null;
/** "1990" → "1990-luvulle" (H1 "Takaisin 1990-luvulle"). */
export const vuosikymmenelle = (alku: number) => `${alku}-luvulle`;

export type AikamatkaVuosi = { vuosi: number; slug: string; kysymyksia: number };

/** Pelattavat vuodet kannasta nousevassa järjestyksessä. Tuotannossa vain julkaistut; esikatselussa kaikki, joita
 *  julkinen avain saa lukea (RLS). Kysymysmäärä tietoriviä varten. */
export const haeVuodet = cache(async (): Promise<AikamatkaVuosi[]> => {
  const sb = getSupabase();
  if (!sb) return [];
  let q = sb.from("quizzes").select("id, slug, status").eq("collection", "aikamatka").like("slug", "takaisin-vuoteen-%");
  if (process.env.VERCEL_ENV === "production") q = q.eq("status", "published");
  const { data } = await q;
  const rivit = ((data ?? []) as Array<{ id: string; slug: string }>)
    .map((r) => ({ ...r, vuosi: Number(/^takaisin-vuoteen-(\d{4})$/.exec(r.slug)?.[1]) }))
    .filter((r) => Number.isInteger(r.vuosi) && r.vuosi > 0);
  if (!rivit.length) return [];
  const { data: kys } = await sb.from("questions").select("quiz_id").in("quiz_id", rivit.map((r) => r.id));
  const maarat = new Map<string, number>();
  for (const k of (kys ?? []) as Array<{ quiz_id: string }>) maarat.set(k.quiz_id, (maarat.get(k.quiz_id) ?? 0) + 1);
  return rivit
    .map((r) => ({ vuosi: r.vuosi, slug: r.slug, kysymyksia: maarat.get(r.id) ?? 0 }))
    .filter((r) => r.kysymyksia > 0)
    .sort((a, b) => a.vuosi - b.vuosi);
});
