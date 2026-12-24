// LAITA JÄRJESTYKSEEN — pakan pelattava joukko kannasta (julkaistut kohteet, pakan rajaukset).
// Erotettu kierros.ts:stä, jotta testiskripti voi hakea poolin ilman Server Actionia (vaihe B2).
// Vain palvelimella: käyttää anon-avaimen Supabase-asiakasta.

import { getSupabaseAdmin } from "@juntti/db";
import { getSupabase } from "../supabase";
import { vaakunaKuva } from "./vaakunat";
import { puolueNimi } from "../vaalit/puolue";
import type { Pakka } from "./pakat";
import type { Ehdokas } from "./arvonta";
import { maarittelynKindit } from "../vertailu";

type Rivi = {
  num_value: number | string | null;
  display_value: string | null;
  source: string | null;
  metric: string | null;
  volatility: string | null;
  fact_entities: {
    id: string;
    name: string;
    role_label: string | null;
    image_url: string | null;
    prominence: number | null;
    celebrity_id: string | null;
    kind: string;
    tags: string[] | null;
  } | null;
};

/** Vuosiluvut ilman tuhaterotinta, kun kannassa ei ole näyttöarvoa ("1980", ei "1 980"). */
const VUOSI_ATTR = /(?:^|_)year$|_founded$/;

/** "2 858 km²" sellaisenaan; pelkkä luku saa yksikön; tarkenne suluissa pois (pakka kertoo sen jo). */
function arvoTeksti(p: Pakka, r: Rivi, n: number): string {
  let t = (r.display_value ?? "").trim();
  if (p.scope) t = t.replace(new RegExp(`\\s*\\(${p.scope}\\)\\s*$`), "");
  if (!t) t = VUOSI_ATTR.test(p.attrKey) ? String(n) : n.toLocaleString("fi-FI");
  t = t.replace(/\s*\([^)]*\)\s*$/, ""); // "13 798 km² (maa-ala)" → pakan lause kertoo perusteen
  if (/^[\d\s .,]+$/.test(t) && p.yksikko) t = `${t} ${n === 1 && p.yksikkoYksi ? p.yksikkoYksi : p.yksikko}`;
  return t;
}

/** Lähteen verkkotunnus: URL:n host, tai lähdetekstin alussa oleva verkkotunnus
 *  ("avoindata.eduskunta.fi MemberOfParliament …"), tai "Wikipedia". Muuten ei näytetä. */
function lahdeDomain(source: string | null): string | null {
  if (!source) return null;
  const url = source.match(/https?:\/\/([^/\s]+)/);
  if (url) return url[1].replace(/^www\./, "");
  const host = source.match(/\b((?:[a-z0-9-]+\.)+[a-z]{2,})\b/i);
  if (host) return host[1].toLowerCase();
  return /wikipedia/i.test(source) ? "Wikipedia" : null;
}

/** Seuran nimi ilman kannan lajitarkennetta ("Ilves (jalkapallo)" → "Ilves"): pakka kertoo lajin. Sama kuin Kumpi?:ssa. */
const seuranNimi = (nimi: string) => nimi.replace(/\s*\((?:jalkapallo|koripallo|lentopallo|pesäpallo)\)$/, "");

/** Pakan kindit: `kinds` (monen kindin pakka) tai pelkkä `kind`. */
const pakanKindit = (p: Pakka) => maarittelynKindit(p.kind, p.kinds);

/** Pakan kindien toisen attribuutin arvot entiteeteittäin. */
async function attrKartta(sb: NonNullable<ReturnType<typeof getSupabase>>, kinds: string[], attrKey: string) {
  type ArvoRivi = { entity_id: string; num_value: number | string | null; text_value: string | null; display_value: string | null };
  /* Rajapinta palauttaa enintään 1 000 riviä kerralla (tapahtumien tunnettuus ylittää sen 24.12.2026): haetaan sivuittain,
     muuten osa kohteista putoaisi pakasta ilman virhettä. */
  const SIVU = 1000;
  const rivit: ArvoRivi[] = [];
  for (let alku = 0; ; alku += SIVU) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (sb as any)
      .from("fact_attributes")
      .select("entity_id, num_value, text_value, display_value, fact_entities!inner(kind)")
      .eq("attr_key", attrKey)
      .eq("scope", "")
      .in("fact_entities.kind", kinds)
      .order("entity_id")
      .range(alku, alku + SIVU - 1);
    if (error) console.error("attrKartta:", error);
    rivit.push(...((data ?? []) as ArvoRivi[]));
    if ((data ?? []).length < SIVU) break;
  }
  const m = new Map<string, { num: number; text: string | null }>();
  for (const r of rivit)
    /* Lukuarvoisen attribuutin teksti = display_value ("2006"); esc_year-rivin text_value on kappaleen nimi. */
    m.set(r.entity_id, { num: Number(r.num_value), text: r.num_value !== null ? r.display_value ?? r.text_value : r.text_value ?? r.display_value });
  return m;
}

/** Julkaisematon pakka esikatselussa: myös luonnoskohteet (service role), jotta pakkaa voi pelata ennen datan julkaisua
 *  (sama tapa kuin lib/kumpi/data.ts ja lib/aikamatkaKortit.ts). Tuotannossa ja julkaistuilla pakoilla aina vain julkaistut. */
const luonnoksetMukana = (p: Pakka) => !p.julkaistu && process.env.VERCEL_ENV !== "production" && !!process.env.SUPABASE_SERVICE_ROLE_KEY;

/** Pakan koko pelattava joukko (julkaistut kohteet, pakan rajaukset). */
export async function haePool(p: Pakka): Promise<Ehdokas[]> {
  const luonnokset = luonnoksetMukana(p);
  const sb = luonnokset ? getSupabaseAdmin() : getSupabase();
  if (!sb) return [];

  const kinds = pakanKindit(p);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let q = (sb as any)
    .from("fact_attributes")
    .select("num_value, display_value, source, metric, volatility, fact_entities!inner(id, name, role_label, image_url, prominence, celebrity_id, kind, status, group_key, tags)")
    .eq("attr_key", p.attrKey)
    .eq("scope", p.scope)
    .in("fact_entities.status", luonnokset ? ["published", "draft"] : ["published"])
    .not("num_value", "is", null);
  // Yksi kind → eq kuten ennen: sama kyselysuunnitelma ja sama rivijärjestys rajapäivään asti
  // (VAKAA_JARJESTYS_ALKAEN). Sen jälkeen päivän rivi ei riipu järjestyksestä (arvonta.ts järjestää).
  q = kinds.length === 1 ? q.eq("fact_entities.kind", kinds[0]) : q.in("fact_entities.kind", kinds);
  if (p.groupKey) q = q.eq("fact_entities.group_key", p.groupKey);
  if (p.pool?.tagi) q = q.contains("fact_entities.tags", [p.pool.tagi]);
  if (p.pool?.tagit) q = q.overlaps("fact_entities.tags", p.pool.tagit);
  if (p.pool?.vainPysyvat) q = q.eq("volatility", "stable");
  if (p.pool?.arvoValilla) q = q.gte("num_value", p.pool.arvoValilla.min).lte("num_value", p.pool.arvoValilla.max);
  const { data, error } = await q;
  if (error || !data) {
    console.error("haePool:", error);
    return [];
  }

  const enint = p.pool?.attrEnintaan;
  const [syntyneet, ehto, rooli, rajaArvot] = await Promise.all([
    p.pool?.syntynytVahintaan ? attrKartta(sb, kinds, "birth") : null,
    p.pool?.ehto ? attrKartta(sb, kinds, p.pool.ehto.attrKey) : null,
    p.rooliAttr ? attrKartta(sb, kinds, p.rooliAttr) : null,
    enint ? attrKartta(sb, kinds, enint.attrKey) : null,
  ]);
  const minVuosi = p.pool?.syntynytVahintaan;
  const vuosiOk = (id: string) => {
    if (!minVuosi || !syntyneet) return true;
    const b = syntyneet.get(id);
    return !b || new Date(b.num * 1000).getUTCFullYear() >= minVuosi;
  };
  const ehtoOk = (id: string) => !p.pool?.ehto || ehto?.get(id)?.num === p.pool.ehto.num;
  const enintOk = (id: string) => {
    if (!enint) return true;
    const v = rajaArvot?.get(id)?.num;
    if (v === undefined) return !!enint.puuttuvaKelpaa;
    return Number.isFinite(v) && v <= enint.max;
  };
  const vain = p.pool?.vainNimet ? new Set(p.pool.vainNimet) : null;
  const pois = new Set(p.pool?.poisNimet ?? []);
  const poisTagit = p.pool?.poisTagit ?? [];
  const tagitOk = (tagit: string[] | null) => !poisTagit.some((t) => tagit?.includes(t));
  const nimiOk = (nimi: string) => (!vain || vain.has(nimi)) && !pois.has(nimi);

  const maxProm = p.pool?.maxProminence;
  const tunn = p.pool?.tunnettuja;
  return (data as Rivi[])
    .filter((r) => r.fact_entities && (!maxProm || (r.fact_entities.prominence ?? 1) <= maxProm))
    .filter((r) => vuosiOk(r.fact_entities!.id) && ehtoOk(r.fact_entities!.id) && enintOk(r.fact_entities!.id) && nimiOk(r.fact_entities!.name) && tagitOk(r.fact_entities!.tags))
    .map((r) => {
      const e = r.fact_entities!;
      const value = Number(r.num_value);
      const nimi = p.nimiKentta === "role_label" ? e.role_label ?? e.name : p.kind === "party" ? puolueNimi(e.name) ?? e.name : e.kind === "team" ? seuranNimi(e.name) : e.name;
      const roolinArvo = rooli?.get(e.id)?.text ?? null;
      return {
        id: e.id,
        name: nimi,
        role: p.rooliAttr ? puolueNimi(roolinArvo) ?? "" : p.naytaRooli ? (e.role_label ?? "").replace(/^[^·]*·\s*/, "") : "",
        /* Tunnus (maakunnat): vaakunan oma kopio nimen mukaan, kannan image_url on täysikokoinen alkuperäinen. */
        image_url: p.piilotaKuva ? null : p.tunnus ? vaakunaKuva(e.name) : e.image_url,
        hideThumb: p.piilotaKuva || undefined,
        tunnus: p.tunnus || undefined,
        value,
        valueLabel: arvoTeksti(p, r, value),
        lahde: lahdeDomain(r.source),
        tunnettu: !!tunn && (!!e.celebrity_id || value >= tunn.arvoVahintaan),
        mittari: r.metric ?? null,
      };
    })
    .filter((k) => Number.isFinite(k.value));
}
