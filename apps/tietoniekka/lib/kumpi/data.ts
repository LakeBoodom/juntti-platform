// KUMPI? 2.0 — datakerros (brief 20.11.2026, A1). Lukee fact_entities-, fact_attributes-, fact_attribute_defs- ja
// fact_relationships-taulut sekä entity_facts (legendat) ja duel_pair_blocks (hylätyt parit; taulun nimi on yhä vanha).
// VAIN PALVELIMELLA: esikatselussa (VERCEL_ENV ≠ production) luetaan service role -avaimella myös luonnospelaajat ja
// kytkemättömät määrittelyt, jotta peliä voi kokeilla ennen vaihetta C. Tuotannossa anon-avain: vain julkaistut
// entiteetit ja enabled = true -määrittelyt. Mitään ei palauteta selaimeen: sivut lähettävät vain arvotut kysymykset.
// Haku muistetaan prosessissa tunnin (data on ~2 Mt, liian iso Vercelin datavälimuistiin).

import { JOULUN_KYSYMYKSET } from "./joulukysymykset";
import { createClient } from "@supabase/supabase-js";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { helsinginPaiva } from "@/lib/aika";
import type { KDef, KEnt, KumpiData } from "./tyypit";
import { SM_SARJAT } from "./teemat";

/** Seurojen group_keyt, jotka ladataan (Liiga + Kumpi?-teeman SM-sarjat). */
const SEURARYHMAT = new Set(["liiga", ...SM_SARJAT]);
/** Kannan nimissä lajitarkenne erottaa saman nimiset seurat ("KTP (koripallo)"). Kysymys kertoo lajin, joten tarkenne pois. */
const LAJITARKENNE = /\s*\((koripallo|jalkapallo|lentopallo|pesäpallo)\)$/;
const KINDIT = ["player", "person", "team", "city", "region", "lake", "river", "park", "lighthouse", "fell", "country", "mountain", "event", "species", "song", "artist", "eurovision_entry", "tv_series", "film",
  // Yritykset, keksinnöt ja kirjat (Cowork 6.12.2026, Heikki 10.12.2026: Talous-, Tiede- ja Kirjat-teemat).
  "company", "invention", "book",
  // Kumpi?:n vaihtelu (Heikki 2.1.2027): Historian, Kulttuurin, Tieteen, Matkakohteiden ja Juhlien uudet kohteet.
  "war", "painting", "element", "celestial_body", "attraction", "holiday",
  // Kaupunkien toistuvat tapahtumat (located_in).
  "recurring_event"];
/** Julkaistujen kohteiden uudet luvut ovat kannassa scope = "luonnos", kunnes Cowork siirtää ne live-arvoiksi. Esikatselu
 *  lukee nämä attribuutit luonnoksesta, tuotanto ei koskaan. */
const ESIKATSELUN_LUONNOSARVOT = new Set([
  "reign_years", "reign_start_year", "person_birth_year", "book_languages", "gestation_days", "litter_size", "birth_weight_kg",
  "spring_arrival_doy", "shoreline_km", "esc_country_entries", "esc_country_wins", "film_viewers_fi", "tv_run_years", "fb_wc_appearances",
]);
const SIVU = 1000;
const TTL_MS = 60 * 60 * 1000;

/** Esikatselu = kaikki paitsi tuotanto (Vercel preview ja paikallinen kehitys). */
export const kumpiEsikatselu = () => process.env.VERCEL_ENV !== "production";

function asiakas() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const palvelu = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon) return null;
  const avain = kumpiEsikatselu() && palvelu ? palvelu : anon;
  return { sb: createClient(url, avain, { auth: { persistSession: false } }), laaja: avain === palvelu };
}

/* eslint-disable @typescript-eslint/no-explicit-any */
async function kaikki(kysely: (alku: number, loppu: number) => PromiseLike<{ data: any[] | null; error: any }>): Promise<any[]> {
  const out: any[] = [];
  for (let alku = 0; ; alku += SIVU) {
    const { data, error } = await kysely(alku, alku + SIVU - 1);
    if (error) throw new Error(error.message ?? String(error));
    out.push(...(data ?? []));
    if (!data || data.length < SIVU) break;
  }
  return out;
}

/** Kantarivit → KumpiData. Puhdas funktio: myös laatuportti (scripts/kumpi-laatu.ts) käyttää tätä. */
export function rakennaKumpiData(r: {
  entities: any[];
  defs: any[];
  blocks: any[];
  relaatiot: any[];
  legendat: string[];
  suomalaiset: string[];
  tanaan: string;
  visat?: any[];
  /** kumpi_faktakysymykset: käsin tehdyt kysymykset. */
  faktakysymykset?: any[];
  kaupungit?: any[];
  /** Esikatselu: ESIKATSELUN_LUONNOSARVOT luetaan myös scopesta "luonnos". */
  luonnosarvot?: boolean;
}): KumpiData {
  const legendat = new Set(r.legendat);
  const suomalaiset = new Set(r.suomalaiset);
  const nimiIdlla = new Map<string, string>(r.entities.map((e) => [e.id, e.name]));
  const kindIdlla = new Map<string, string>(r.entities.map((e) => [e.id, e.kind]));
  const kuvaIdlla = new Map<string, string | null>(r.entities.map((e) => [e.id, henkiloKuva(e.image_url)]));

  // same_as: pelaaja → henkilö. Molemmat saavat saman ihmistunnisteen (henkilön id), pelaaja henkilön kuvan.
  const henkiloksi = new Map<string, string>();
  const seurat = new Map<string, string[]>();
  const syntymat = new Map<string, { kaupunki: string; tarkka: boolean }>();
  const sijainnit = new Map<string, string>();
  for (const rel of r.relaatiot) {
    if (rel.rel_type === "born_in") {
      // Useampi syntymäpaikka = epävarma: ei käytetä (Cowork teki vain yksiselitteiset).
      if (syntymat.has(rel.from_entity)) syntymat.set(rel.from_entity, { kaupunki: "", tarkka: false });
      else syntymat.set(rel.from_entity, { kaupunki: rel.to_entity, tarkka: !rel.detail });
      continue;
    }
    if (rel.rel_type === "located_in") {
      if (!["attraction", "recurring_event"].includes(kindIdlla.get(rel.from_entity) ?? "") || kindIdlla.get(rel.to_entity) !== "city") continue;
      // Useampi kaupunki: sijaintia ei käytetä kummallakaan puolella.
      const ennen = sijainnit.get(rel.from_entity);
      sijainnit.set(rel.from_entity, ennen !== undefined && ennen !== rel.to_entity ? "" : rel.to_entity);
      continue;
    }
    if (rel.rel_type === "same_as") {
      const [p, h] = kindIdlla.get(rel.from_entity) === "player" ? [rel.from_entity, rel.to_entity] : [rel.to_entity, rel.from_entity];
      henkiloksi.set(p, h);
    } else if (rel.rel_type === "played_for" && kindIdlla.get(rel.to_entity) === "team") {
      const nimi = nimiIdlla.get(rel.to_entity);
      if (!nimi) continue;
      const xs = seurat.get(rel.from_entity) ?? [];
      if (!xs.includes(nimi)) xs.push(nimi);
      seurat.set(rel.from_entity, xs);
    }
  }

  const inessiivit: Record<string, string> = {};
  const entities: KEnt[] = [];
  const aikamatkaTapahtumat: KEnt[] = [];
  for (const x of r.entities) {
    /* Aikamatkan omat vuosikortit (tagi aikamatka-vain, julkaistu 8.12.2026) eivät kuulu Kumpi?:n Historia-pooliin:
       Heikin päätös, jotta Kumpi? pysyy ennallaan. Ennen sitä julkaistut 92 vuosikorttia jäävät pooliin. */
    const vainAikamatka = Array.isArray(x.tags) && x.tags.includes("aikamatka-vain");
    // Poikkeus (Heikki 2.1.2027): tapahtumat, joilla on pariryhmä, pääsevät uuden pelin Historiaan. Omana listanaan, jotta
    // vanha Päivän Kumpi? pysyy ennallaan.
    if (vainAikamatka && !x.tags.some((tagi: string) => tagi.startsWith("pari:tapahtuma-"))) continue;
    const v: Record<string, number> = {};
    const d: Record<string, string> = {};
    const t: Record<string, string> = {};
    const s: Record<string, Record<string, number>> = {};
    const m: Record<string, string> = {};
    let paikka: KEnt["paikka"] = null;
    const liveAttr = new Set((x.fact_attributes ?? []).filter((a: any) => !a.scope).map((a: any) => a.attr_key));
    for (const a of x.fact_attributes ?? []) {
      // Kausiluonteinen arvo, jonka tarkistuspäivä on mennyt, ei kelpaa (A2 erityisrajat).
      if (a.volatility === "seasonal" && a.next_review_at && a.next_review_at < r.tanaan) continue;
      // Muuttuvat luvut pois (Heikki 20.11.2026: ei nykypelaajia, joiden luvut vaihtuvat): volatile aina, ja
      // urheilijoilla ja kansanedustajilla (player, person) myös seasonal = aktiiviuran luku, joka muuttuu kesken kauden.
      // Vuositilastot (asukasluvut, käyntimäärät) ovat seasonal ja jäävät, koska ne päivitetään kerran vuodessa.
      if (a.volatility === "volatile") continue;
      if (a.volatility === "seasonal" && (x.kind === "player" || x.kind === "person")) continue;
      if (a.attr_key === "position") {
        const p = String(a.text_value ?? a.display_value ?? "");
        paikka = p === "maalivahti" ? "mv" : p ? "kp" : null;
        continue;
      }
      if (a.attr_key === "inessive" && x.kind === "team") {
        inessiivit[x.name] = a.display_value ?? a.text_value;
        continue;
      }
      const luonnosarvo = !!r.luonnosarvot && a.scope === "luonnos" && ESIKATSELUN_LUONNOSARVOT.has(a.attr_key) && !liveAttr.has(a.attr_key);
      if (a.scope && !luonnosarvo) {
        if (a.num_value !== null && a.num_value !== undefined) (s[a.scope] ??= {})[a.attr_key] = Number(a.num_value);
        continue;
      }
      if (a.text_value) t[a.attr_key] = a.text_value;
      if (a.display_value) d[a.attr_key] = a.display_value;
      if (a.metric) m[a.attr_key] = a.metric;
      if (a.num_value !== null && a.num_value !== undefined) v[a.attr_key] = Number(a.num_value);
    }
    // Seuroista vertailuihin nykyiset 17 Liiga-seuraa (group_key liiga) ja SM-sarjojen seurat (Heikki 23.11.2026:
    // koris, lentis, pesis, jalkapallo); muut seurat ja lakanneet pois.
    if (x.kind === "team" && !SEURARYHMAT.has(x.group_key ?? "")) continue;
    // Pelaajien ikä: tarkka syntymäaika (birth, epoch-sekunnit) tai pelkkä vuosi (birth_year → 1.7.). Ero on aina
    // vähintään vuoden (min_gap), joten puolen vuoden epätarkkuus ei voi kääntää järjestystä.
    if (v.birth === undefined && v.birth_year !== undefined) v.birth = Date.UTC(v.birth_year, 6, 1) / 1000;
    const ihminen = henkiloksi.get(x.id) ?? x.id;
    const kuva = x.kind === "person" ? kuvaIdlla.get(x.id) ?? null : x.kind === "player" && henkiloksi.has(x.id) ? kuvaIdlla.get(ihminen) ?? null : null;
    const legenda = legendat.has(x.id);
    const paino =
      x.kind === "player"
        ? 1 + Math.min(4, (v.liiga_games ?? 0) / 250) + (v.nhl_games ? 1 : 0) + (legenda ? 2 : 0)
        // Euroviisukappaleet (Heikki 28.11.2026): tunnettuus 1 = laajasti muistettu, 3 = arkistotieto → tunnetut useammin.
        : x.kind === "eurovision_entry" && v.tunnettuus !== undefined
          ? ({ 1: 2, 2: 1.5 } as Record<number, number>)[v.tunnettuus] ?? 1
          : 1;
    (vainAikamatka ? aikamatkaTapahtumat : entities).push({
      id: x.id, nimi: x.kind === "team" ? x.name.replace(LAJITARKENNE, "") : x.name, kind: x.kind, kuva, v, d, t, s, m,
      seurat: seurat.get(x.id) ?? [], paikka, ihminen, legenda,
      // Pelaajan syntymäpaikka omasta tietueesta tai saman ihmisen henkilötietueesta.
      syntyma: syntymat.get(x.id) ?? syntymat.get(ihminen) ?? null,
      sijainti: sijainnit.get(x.id) || null,
      suomalainen: !!x.celebrity_id && suomalaiset.has(x.celebrity_id),
      paino,
      lat: x.lat == null ? null : Number(x.lat), lon: x.lon == null ? null : Number(x.lon),
      partitiivi: x.name_partitive ?? null,
      ryhma: x.group_key ?? null,
      tags: Array.isArray(x.tags) ? x.tags : [],
      // Henkilön ala (fact_entities.domain: musiikki, urheilu, politiikka …): syntymävuosiparit saman alan sisältä.
      ala: x.domain ?? null,
    });
  }

  const defs: Record<string, KDef> = {};
  for (const x of r.defs) {
    if (!x.kumpi_kysymys) continue;
    defs[x.attr_key] = {
      key: x.attr_key,
      mode: x.compare_mode ?? "numeric",
      winner: x.winner === "low" ? "low" : "high",
      easyGap: x.easy_gap == null ? null : Number(x.easy_gap),
      midGap: x.mid_gap == null ? null : Number(x.mid_gap),
      minGap: x.min_gap == null ? null : Number(x.min_gap),
      maxGap: x.max_gap == null ? null : Number(x.max_gap),
      gapMode: x.gap_mode === "absolute" ? "absolute" : "relative",
      gapDivisor: x.gap_divisor == null ? 1 : Number(x.gap_divisor),
      kysymys: x.kumpi_kysymys,
      kaanteinen: x.kumpi_kysymys_kaanteinen ?? null,
      factTemplate: x.fact_template ?? null,
      taivutukset: x.kumpi_taivutukset ?? null,
      enabled: !!x.enabled,
    };
  }

  const blocks = r.blocks.map((b) => `${b.attr_key}|${[b.entity_a, b.entity_b].sort().join("|")}`);
  // Visakysymykset: vain julkaistujen visojen kysymykset (lähdevisa voidaan piilottaa myöhemmin).
  const visaksi = (v: any) => ({
    id: v.id, teemat: v.teemat ?? [], kysymys: v.kysymys, oikea: v.oikea, vaara: v.vaara,
    oikeaFakta: v.oikea_fakta ?? null, vaaraFakta: v.vaara_fakta ?? null, vaikeus: v.vaikeus,
  });
  const visat = (r.visat ?? []).filter((v) => v.questions?.quizzes?.status === "published").map(visaksi).concat(JOULUN_KYSYMYKSET);
  const kasinVisat = (r.faktakysymykset ?? []).map((v) => ({ ...visaksi(v), avain: v.avain as string }));
  const kaupunkiNimet = Object.fromEntries(r.entities.filter((e) => e.kind === "city").map((e) => [e.id, e.name as string]));
  const kaupunkiInessiivit: Record<string, string> = {};
  for (const k of r.kaupungit ?? []) if (k.entity_id && k.inessiivi) kaupunkiInessiivit[k.entity_id] = k.inessiivi;
  return { entities, aikamatkaTapahtumat, defs, blocks, inessiivit, kaupunkiInessiivit, kaupunkiNimet, visat, kasinVisat };
}

export async function lataaKumpiData(): Promise<KumpiData | null> {
  const a = asiakas();
  if (!a) return null;
  const { sb, laaja } = a;
  const tilat = laaja ? ["published", "draft"] : ["published"];
  const [entities, defs, blocks, relaatiot, faktat, julkkikset, visat, faktakysymykset, kaupungit] = await Promise.all([
    kaikki((alku, loppu) =>
      sb.from("fact_entities")
        .select("id, name, kind, group_key, domain, tags, image_url, celebrity_id, lat, lon, name_partitive, fact_attributes(attr_key, scope, num_value, display_value, text_value, metric, volatility, next_review_at)")
        .in("kind", KINDIT).in("status", tilat).order("id").range(alku, loppu)),
    (async () => {
      let q = sb.from("fact_attribute_defs").select("*").not("kumpi_kysymys", "is", null);
      if (!laaja) q = q.eq("enabled", true);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return data ?? [];
    })(),
    kaikki((alku, loppu) => sb.from("duel_pair_blocks").select("attr_key, entity_a, entity_b").range(alku, loppu)),
    kaikki((alku, loppu) => sb.from("fact_relationships").select("from_entity, to_entity, rel_type, detail").in("rel_type", ["same_as", "played_for", "born_in", "located_in"]).order("id").range(alku, loppu)),
    kaikki((alku, loppu) => sb.from("entity_facts").select("entity_id").order("id").range(alku, loppu)),
    kaikki((alku, loppu) => sb.from("celebrities").select("id").eq("suomalainen", true).order("id").range(alku, loppu)),
    kaikki((alku, loppu) =>
      sb.from("kumpi_visakysymykset")
        .select("id, teemat, kysymys, oikea, vaara, oikea_fakta, vaara_fakta, vaikeus, questions!inner(quizzes!inner(status))")
        .in("status", tilat).order("id").range(alku, loppu)),
    kaikki((alku, loppu) =>
      sb.from("kumpi_faktakysymykset")
        .select("id, teemat, kysymys, oikea, vaara, oikea_fakta, vaara_fakta, vaikeus, avain")
        .in("status", tilat).order("id").range(alku, loppu)),
    kaikki((alku, loppu) => sb.from("kaupungit").select("entity_id, inessiivi").order("slug").range(alku, loppu)),
  ]);
  return rakennaKumpiData({
    entities, defs, blocks, relaatiot,
    legendat: [...new Set(faktat.map((f: any) => f.entity_id as string))],
    suomalaiset: julkkikset.map((c: any) => c.id as string),
    tanaan: helsinginPaiva().iso,
    visat,
    faktakysymykset,
    kaupungit,
    luonnosarvot: laaja,
  });
}
/* eslint-enable @typescript-eslint/no-explicit-any */

let muisti: { aika: number; lupaus: Promise<KumpiData | null> } | null = null;

/** Kumpi?-data, muistettu prosessissa tunnin. Virhe ei jää muistiin. */
export function haeKumpiData(): Promise<KumpiData | null> {
  if (muisti && Date.now() - muisti.aika < TTL_MS) return muisti.lupaus;
  const lupaus = lataaKumpiData().catch((e) => {
    console.error("haeKumpiData:", e);
    muisti = null;
    return null;
  });
  muisti = { aika: Date.now(), lupaus };
  return lupaus;
}
