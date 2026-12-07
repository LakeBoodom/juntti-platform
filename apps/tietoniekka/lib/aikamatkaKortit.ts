// AIKAMATKAN VUOSIKORTIT → KYSYMYKSET (Heikki 7.12.2026, CC_BRIEF_AIKAMATKA_VUOSIKORTIT_KAYTTOON).
//
// Vuosille ei ole käsin kirjoitettuja visoja: peli muodostaa kysymykset vuosikorteista (fact_entities kind 'event',
// tagi 'vuosikortti', attribuutit year, month, tunnettuus 1 = tunnetuin … 3). Vain palvelimella (ylläpitoavain).
//
// Näkyvyys: tuotannossa vain julkaistut kortit julkisella avaimella (RLS). Esikatselussa ja paikallisesti myös
// luonnokset ylläpitoavaimella, jotta peliä voi testata ennen laaduntarkastusta. Luonnoksia ei koskaan näytetä
// tuotannossa eikä niitä tallenneta repoon.
//
// Kysymyspohjat:
//   A  "Mikä näistä tapahtui vuonna X?"       oikea vuoden X kortti + 3 harhautinta vuosilta X ± 2–6
//   B  "Kumpi tapahtui vuonna X aiemmin?"      kaksi vuoden X korttia, kuukausissa vähintään 3 kuukauden ero
//   C  "Mikä näistä EI tapahtunut vuonna X?"   kolme vuoden X korttia + yksi toiselta vuodelta (kerran pelissä)
//   D  "<tapahtuma> – minä vuonna?"            vuosikymmenpeli: neljä saman vuosikymmenen vuotta
// Reiluus- ja sävysäännöt:
//   - Arvonta on siemenellinen (vuosi), joten jaettu linkki antaa kaverille saman kierroksen.
//   - Ensimmäinen kysymys tunnettuus 1 eikä onnettomuus; tunnettuus 3 enintään kerran, ei kolmen ensimmäisen joukossa.
//   - Onnettomuus enintään kerran pelissä, ei ensimmäisenä eikä viimeisenä; ei koskaan harhauttimena eikä B-parissa.
//   - Suomi/maailma noin 60/40, kun kortteja riittää.
//   - Harhauttimet ovat tunnettuus 1–2 ja lähivuosilta (2–6 vuoden päästä), jotta vuosikymmen ei paljasta vastausta.
//     Sama kortti on pelissä vain kerran (kysymyksenä tai harhauttimena).
import { cache } from "react";
import { getSupabaseAdmin } from "@juntti/db";
import { getSupabase } from "@/lib/supabase";
import type { GameQuestion } from "@/app/(tn20)/peli/GameClient";
import { type Vuosikortti, VUOSI_MIN_KORTTEJA, vuodenKysymykset as vuosiPuhdas, vuosikymmenenKysymykset as kymmenPuhdas } from "@/lib/aikamatkaKysymykset";

export { KYSYMYKSIA } from "@/lib/aikamatkaKysymykset";
export type { Vuosikortti };

const luonnoksetNakyvissa = () => process.env.VERCEL_ENV !== "production";

type Rivi = {
  id: string; name: string; tags: string[] | null; status: string;
  fact_attributes: Array<{ attr_key: string; num_value: number | null }> | null;
};

/** Kaikki vuosikortit (pyyntökohtainen välimuisti). */
export const haeVuosikortit = cache(async (): Promise<Vuosikortti[]> => {
  const luonnokset = luonnoksetNakyvissa() && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
  const sb = luonnokset ? getSupabaseAdmin() : getSupabase();
  if (!sb) return [];
  const rivit: Rivi[] = [];
  for (let alku = 0; alku < 5000; alku += 1000) {
    const { data, error } = await sb
      .from("fact_entities")
      .select("id, name, tags, status, fact_attributes(attr_key, num_value)")
      .eq("kind", "event")
      .contains("tags", ["vuosikortti"])
      .in("status", luonnokset ? ["published", "draft"] : ["published"])
      .order("id")
      .range(alku, alku + 999);
    if (error || !data) break;
    rivit.push(...(data as unknown as Rivi[]));
    if (data.length < 1000) break;
  }
  return rivit.flatMap((r) => {
    const a = new Map((r.fact_attributes ?? []).map((x) => [x.attr_key, x.num_value == null ? null : Number(x.num_value)]));
    const vuosi = a.get("year");
    if (!vuosi || !Number.isInteger(vuosi)) return [];
    const kk = a.get("month");
    const t = a.get("tunnettuus");
    const tags = r.tags ?? [];
    return [{
      id: r.id,
      nimi: r.name.trim(),
      vuosi,
      kk: kk && kk >= 1 && kk <= 12 ? kk : null,
      tunnettuus: (t === 1 || t === 2 || t === 3 ? t : 2) as 1 | 2 | 3,
      suomi: tags.includes("suomi"),
      onnettomuus: tags.includes("onnettomuus"),
    }];
  });
});

export type AikamatkaVuosi = { vuosi: number; kysymyksia: number };

/** Pelattavat vuodet nousevassa järjestyksessä: vuodet, joille generaattori muodostaa pelin (kysymysmäärä mukana, jotta
 *  hubin luvut tulevat datasta). Generaattori on kevyt, joten se ajetaan jokaiselle vuodelle. */
export const haeVuodet = cache(async (): Promise<AikamatkaVuosi[]> => {
  const kortit = await haeVuosikortit();
  const maarat = new Map<number, number>();
  for (const k of kortit) maarat.set(k.vuosi, (maarat.get(k.vuosi) ?? 0) + 1);
  return [...maarat]
    .filter(([, n]) => n >= VUOSI_MIN_KORTTEJA)
    .flatMap(([vuosi]) => {
      const q = vuosiPuhdas(kortit, vuosi);
      return q ? [{ vuosi, kysymyksia: q.length }] : [];
    })
    .sort((a, b) => a.vuosi - b.vuosi);
});

/** Vuoden peli (6–10 kysymystä) tai null, jos kortteja ei riitä. */
export async function vuodenKysymykset(vuosi: number): Promise<GameQuestion[] | null> {
  return vuosiPuhdas(await haeVuosikortit(), vuosi);
}

/** Vuosikymmenen peli tai null. */
export async function vuosikymmenenKysymykset(alku: number): Promise<GameQuestion[] | null> {
  return kymmenPuhdas(await haeVuosikortit(), alku);
}
