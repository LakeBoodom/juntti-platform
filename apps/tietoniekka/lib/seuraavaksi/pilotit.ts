// SUOSITUKSET 1.2 — ehdokkaat palvelimella (Heikki 15.12.2026; sääntökirja 1.0 §1–4). Laajennus kaikkiin kokoelmiin
// 16.12.2026: muut kokoelmat yleisillä säännöillä (yleinen(), prioriteetit 1–5 alla), pilotit omillaan.
// Paikat valintajärjestyksessä: pääsuositus (7) → Lisää aiheesta (8) → Toimituksen valinta (9) → Suosittu nyt (10).
// Palvelin palauttaa kunkin paikan järjestetyt ehdokkaat; selain poistaa pelatut ja täyttää paikat yhteisellä
// valintafunktiolla (valinta.ts). Saman näkymän aiemmat paikat rajataan selaimessa, joten sama peli voi olla usean paikan
// listassa (esim. toimituksen valinta, joka on myös suosittu → toimitus voittaa, koska se valitaan ensin).
// Kelpoisuus kaikille paikoille: julkaistu (quiz_cards), ei megaa eikä lasten visaa, ajankohtainen (juhlan kausi,
// quizzes.kausi kesä/talvi). Ei päätelmiä pelaajan kotipaikasta tai osaamisesta: tulos ei vaikuta ehdokkaisiin.
//
// Pilotit (§4):
//   Juhlat ja pyhät – sama juhla ensin, sitten alateema (Joulun historia → vanhat tavat; Lisää aiheesta → joulupöytä).
//   Luonto          – lajiryhmä ennen koko kokoelmaa (Suomen linnut → pöllöt → kuikka tai metso; lintujen kuvavisa).
//   Suomen kaupungit – kaupungin omat visat (kaupungin tunniste paikkakunnat + category kaupungit), lähiseutu
//                     Tilastokeskuksen kuntarajoista (lib/kuntaliitos/kunnat.json), paikalliset erikoisaiheet erikseen
//                     mitattavina (TPS). Pelkkä collection ei riitä, eikä otsikon maininta ("Turun kupeessa") tee
//                     Naantalista Turkua. Kun tarjonta loppuu: "Valitse toinen kaupunki" (ei suoraan Tampereelle).
import type { SupabaseClient } from "@supabase/supabase-js";
import { haeHenkiloVisat, visaTaiHenkiloHref } from "@/lib/henkiloVisat";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { helsinginPaiva } from "@/lib/aika";
import { kaudella } from "@/lib/kausi";
import { JOULUKAUSI } from "@/lib/jouluJulkaisu";
import { JUHLAT, juhlaKalenteri, JUHLAT_YMPARI_VUODEN, pvm } from "@/lib/juhlat";
import { KAUPUNGIT } from "@/lib/kaupungit";
import { PELIMUODOT } from "@/lib/pelimuodot";
import { visanKumpi } from "@/lib/kumpi/visanKumpi";
import kunnat from "@/lib/kuntaliitos/kunnat.json";
import { pelimuodonEhdokas } from "./hae";
import { jatkoLahteelle, viikonValinnat } from "./toimitus";
import { visaHref } from "@/lib/visaHref";
import { visanKoti } from "@/lib/visanKokoelma";
import { getSupabaseListat } from "@/lib/supabase";
import { NAKYMAN_VERSIO, type Ehdokas, type PaaKysymys, type Pilotti12, type Ryhma12, type Seuraavat, type Suositukset } from "./tyypit";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Sb = SupabaseClient<any, any, any>;

const SEL = "id, slug, custom_slug, title, display_title, collection, category, genre, subcollection, paikkakunnat, section_tags, hero_image, hero_focal_x, hero_focal_y, game_mode, target_age, question_count, kausi, suosio_90pv";
type Rivi = {
  id: string; slug: string | null; custom_slug: string | null; title: string; display_title: string | null;
  collection: string | null; category: string | null; genre: string | null; subcollection: string | null; paikkakunnat: string[] | null;
  section_tags: string[] | null; hero_image: string | null; hero_focal_x: number | null; hero_focal_y: number | null;
  game_mode: string | null; target_age: string | null; question_count: number | null; kausi: string | null; suosio_90pv: number | null;
};

export type Lahde12 = {
  id: string; slug: string | null; collection: string | null; category: string | null; subcollection: string | null;
  paikkakunnat: string[] | null; section_tags: string[] | null; target_age?: string | null;
  genre?: string | null;
  /** Kotikokoelma (visanKoti.key) ja sen sivu: mittaus kokoelmittain ja "Valitse toinen aihe". */
  koti: string;
  kotiHub: string;
  /** Urheilun ja henkilöiden nykyiset erityissäännöt (lib/seuraavaksi/hae.ts): p1 lähin sama, p2 toinen pelimuoto, p3 tänään. */
  seuraavat?: Seuraavat | null;
  /** Suositusmoottorin visat järjestyksessä (lib/suositukset/lista.ts). Korvaa pääsuosituksen ehdokkaat, jos niitä on. */
  moottori?: string[];
  /** Vain esikatselu (?sk_pvm=): päivä, jonka mukaan kausi ja toimituksen jono valitaan. */
  testipaiva?: string | null;
};

const LAPSET = new Set(["4-7", "8-12"]);

/** Kuka saa uuden tulosnäkymän (Heikki 16.12.2026): kaikki tavalliset tietovisat; lasten visat eivät (oma näkymä). */
export function suositusRyhma(l: Pick<Lahde12, "collection" | "category" | "slug" | "target_age">): Ryhma12 | null {
  if (l.target_age && LAPSET.has(l.target_age)) return null;
  return pilotti12(l) ?? "yleinen";
}

/** Pilotin rajaus: pilottikokoelmien omat säännöt (sääntöjen optimointi jatkuu näissä). */
export function pilotti12(l: Pick<Lahde12, "collection" | "category" | "slug" | "target_age">): Pilotti12 | null {
  if (l.target_age && LAPSET.has(l.target_age)) return null;
  if (l.collection === "juhlat") return "juhlat";
  if (l.collection === "luonto") return "luonto";
  if (l.category === "kaupungit" || KAUPUNGIT.some((k) => k.quizSlug === l.slug)) return "kaupungit";
  return null;
}

/* ── Kelpoisuus ja ajankohtaisuus ──────────────────────────────────────────────────────────────────────────────── */

const kelpaa = (r: Rivi) => r.game_mode !== "mega" && !LAPSET.has(r.target_age ?? "") && !!r.slug;
/** Juhlavisa on ajankohtainen 45 päivää ennen juhlaa ja juhlan ajan (joulu koko joulukauden 1.12.–10.1.). */
const JUHLAN_IKKUNA = 45;

function ajankohtaisuus(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const tanaan = pvm(y, m, d);
  const kalenteri = juhlaKalenteri(tanaan, new Set(JUHLAT.flatMap((j) => j.visat)));
  const juhlanVisat = new Map<string, string>(JUHLAT.flatMap((j) => j.visat.map((s): [string, string] => [s, j.slug])));
  const ajankohtaiset = new Set<string>();
  for (const o of kalenteri) if ((o.alku - tanaan) / 864e5 <= JUHLAN_IKKUNA) ajankohtaiset.add(o.slug);
  if (kaudella(JOULUKAUSI, iso)) ajankohtaiset.add("joulu");
  return (r: Rivi) => {
    if (r.kausi === "kesa" && !(m >= 5 && m <= 8)) return false;
    if (r.kausi === "talvi" && !(m >= 11 || m <= 3)) return false;
    const juhla = r.slug ? juhlanVisat.get(r.slug) : undefined;
    return !juhla || ajankohtaiset.has(juhla);
  };
}

/* ── Kortit ─────────────────────────────────────────────────────────────────────────────────────────────────────── */

const visanNimi = (r: Rivi) => r.display_title ?? r.title;

/* Henkilövisan kortti vie henkilösivulle (brief 11.12.2026), kuten ristiinnostoissa (Suosittu nyt -paikka). */
function visaKortti(r: Rivi, merkki: string, porras: string, kuvaton: string, hKuvat: Map<string, string>, henkilot: Map<string, string>): Ehdokas {
  const k = visanKorttikuva(r);
  const kuva = k.kuva ?? hKuvat.get(r.id) ?? null;
  return {
    tyyppi: "visa", id: r.id, nimi: visanNimi(r), href: visaTaiHenkiloHref(r, henkilot), kuva, kuvaPos: k.kuva ? k.kuvaPos : "50% 22%",
    merkki, kuvaton, porras: porras.slice(0, 60), pituus: r.question_count ?? undefined, visaPolku: visaHref(r),
  };
}

/** Pelikortti polusta ("/kuvavisa/linnut"): pelimuotorekisterin kortti, avain selaimen pelattu-muistiin. */
function peliKortti(polku: string, merkki: string, porras: string): Ehdokas | null {
  const p = PELIMUODOT.find((x) => x.href === polku && x.tila === "pelattava");
  if (!p) return null;
  const e = pelimuodonEhdokas(p, porras);
  const kuvavisa = polku.match(/^\/kuvavisa\/([a-z-]+)/)?.[1];
  const aanivisa = polku.match(/^\/aanivisa\/([a-z-]+)/)?.[1];
  return {
    ...e, merkki,
    pelattuAvain: kuvavisa ? `kuvavisa:${kuvavisa}` : aanivisa ? `aanivisa:${aanivisa}` : `peli:${p.slug}`,
  };
}

const LAADULLINEN = /\b(kuva(ssa|n|an)?|yllä|alla|tässä visassa|edelli(nen|sessä)|seuraava(ssa)?)\b/i;
/** Itsenäisesti ymmärrettävä tekstikysymys, neljä vaihtoehtoa, yksi oikea, ei ääntä. */
export function paaKysymys(rivit: Array<{ id: string; question_text: string; answers: unknown; audio: unknown }>): PaaKysymys | null {
  for (const q of rivit) {
    const a = Array.isArray(q.answers) ? (q.answers as Array<{ text?: unknown; is_correct?: unknown }>).slice(0, 4) : [];
    if (a.length !== 4 || a.filter((x) => x.is_correct === true).length !== 1) continue;
    if (q.audio != null || !q.question_text || q.question_text.length > 160 || LAADULLINEN.test(q.question_text)) continue;
    const vaihtoehdot = a.map((x) => String(x.text ?? "").trim());
    if (vaihtoehdot.some((v) => !v || v.length > 60) || new Set(vaihtoehdot).size !== 4) continue;
    return { id: q.id, teksti: q.question_text.trim(), vaihtoehdot };
  }
  return null;
}

/* ── Pilottien säännöt ──────────────────────────────────────────────────────────────────────────────────────────── */

/** Joulun alateemat (§4): sama juhla ensin, alateema ennen muuta joulua. */
const JOULUN_ALATEEMAT: string[][] = [
  ["joulun-historia-ja-perinteet-visa", "suomalaisen-joulun-hiljaiset-tavat", "adventista-jouluaattoon-visa", "joulu-maailmalla-visa", "lohjan-joulu-menneen-ajan-joulumarkkinat"],
  ["joulupoydan-antimet-visa"],
  ["joulun-kulttuuri-ikonit-visa", "joulun-oudoimmat-tarinat-visa", "joulupukki-visa"],
];

/** Luonnon lajiryhmät (§4): ryhmä ennen koko kokoelmaa. Muut visat ryhmitellään alakokoelmasta (kasvit-sienet,
 *  maastot-vedet, ilmiot). Pelit = ryhmän kuvavisa ja äänivisa. */
const LUONNON_RYHMAT: Array<{ avain: string; visat: string[]; pelit: string[] }> = [
  { avain: "linnut", visat: ["suomen-linnut-visa", "suomen-pollot-yon-aanettomat-mestarit", "kuikka-visa", "tiedatko-metsosta-kaiken", "merikotka-visa"], pelit: ["/kuvavisa/linnut", "/aanivisa/suomen-linnut"] },
  { avain: "nisakkaat", visat: ["suomen-elaimet-visa", "suomen-suurpedot-visa-tunnetko-huippupedot", "karhu-suomen-metsien-kuningas", "saimaan-norppa", "naali-tunturien-salaperainen-kettu"], pelit: ["/kuvavisa/elaimet?alue=suomi"] },
  { avain: "pikkuelaimet", visat: ["suomen-kalat-visa", "suomen-hyonteiset-pienen-vaen-suuret-temput", "suomen-matelijat-ja-sammakot-selviytyjien-salaisuudet"], pelit: ["/kuvavisa/elaimet?alue=suomi"] },
];
const ALAKOKOELMAN_PELIT: Record<string, string[]> = { "kasvit-sienet": ["/kuvavisa/kasvit"] };

/** Kuntien rajanaapurit nimellä (Tilastokeskus kunta1000k_2026, sama aineisto kuin Kuntaliitos-pelissä). */
function rajanaapurit(nimi: string): Set<string> {
  const d = kunnat as unknown as { kunnat: Array<{ k: string; n: string }>; rajat: Array<[string, string, number, string]> };
  const koodi = d.kunnat.find((k) => k.n === nimi)?.k;
  if (!koodi) return new Set();
  const nimet = new Map(d.kunnat.map((k) => [k.k, k.n]));
  return new Set(d.rajat.filter(([a, b]) => a === koodi || b === koodi).map(([a, b]) => nimet.get(a === koodi ? b : a) ?? ""));
}

type Listat = { paa: Ehdokas[]; lisaa: Ehdokas[]; valinta: { href: string; teksti: string } | null };

export async function haeSuositukset(sb: Sb, l: Lahde12): Promise<Suositukset | null> {
  const pilotti = suositusRyhma(l);
  if (!pilotti) return null;
  const iso = l.testipaiva ?? helsinginPaiva().iso;
  const ajankohtainen = ajankohtaisuus(iso);
  const jatko = jatkoLahteelle(l.slug, iso);
  const viikko = viikonValinnat(iso);

  const kokoelma = pilotti === "kaupungit" ? null : pilotti === "yleinen" ? l.collection : pilotti;
  /* Supabase-egress, kierros 2 (Heikki 18.12.2026): kokoelmien visalistat, viikon valinnat, suosittujen kortit,
     henkilövisojen kuvat ja pääkortin kysymykset ovat samoja kaikille saman kokoelman visoille (12 h:ssa 4 598 hakua,
     32 eri osoitetta). Ne tulevat jaetusta välimuistista (1 h, lib/supabase.ts getSupabaseListat). Pelimäärät
     (suositut_nyt) haetaan edelleen tuoreina. */
  const lista = (getSupabaseListat() ?? sb) as Sb;
  const [{ data: omat }, { data: nost }, { data: kaupunki }, { data: toim }, suosio] = await Promise.all([
    kokoelma ? lista.from("quiz_cards" as never).select(SEL).eq("collection", kokoelma).limit(800) : Promise.resolve({ data: [] }),
    /* Nostalgia on tagikokoelma (useasta kannan kokoelmasta). */
    pilotti === "yleinen" && l.koti === "nostalgia" ? lista.from("quiz_cards" as never).select(SEL).contains("section_tags", ["nostalgia"]).limit(400) : Promise.resolve({ data: [] }),
    pilotti === "kaupungit" ? lista.from("quiz_cards" as never).select(SEL).not("paikkakunnat", "is", null).limit(800) : Promise.resolve({ data: [] }),
    viikko.length ? lista.from("quiz_cards" as never).select(SEL).in("slug", viikko.map((v) => v.slug)) : Promise.resolve({ data: [] }),
    sb.rpc("suositut_nyt" as never, { p_n: 20 } as never),
  ]);
  type S = { quiz_id: string; pelit: number; pelaajat: number; jakso_alku: string; jakso_loppu: string };
  const suositut = (suosio.error ? [] : (suosio.data ?? [])) as S[];
  const [{ data: sRivit }, { data: jRivit }, { data: mRivit }] = await Promise.all([
    suositut.length ? lista.from("quiz_cards" as never).select(SEL).in("id", suositut.map((s) => s.quiz_id)) : Promise.resolve({ data: [] }),
    jatko ? lista.from("quiz_cards" as never).select(SEL).in("slug", [...jatko.paa, ...(jatko.lisaa ?? [])].filter((s) => !s.startsWith("/"))) : Promise.resolve({ data: [] }),
    l.moottori?.length ? lista.from("quiz_cards" as never).select(SEL).in("id", l.moottori) : Promise.resolve({ data: [] }),
  ]);

  const kaikki = new Map<string, Rivi>();
  for (const r of [...(omat ?? []), ...(nost ?? []), ...(kaupunki ?? []), ...(toim ?? []), ...(sRivit ?? []), ...(jRivit ?? []), ...(mRivit ?? [])] as Rivi[]) kaikki.set(r.id, r);
  const ok = (r: Rivi | undefined): r is Rivi => !!r && r.id !== l.id && kelpaa(r) && ajankohtainen(r);
  const slugilla = new Map([...kaikki.values()].map((r) => [r.slug ?? "", r]));

  /* Henkilövisojen kuvat celebrities-riviltä (suosittu-paikassa henkilövisa ilman omaa kuvaa). */
  const ilmanKuvaa = [...kaikki.values()].filter((r) => r.collection === "tunnetut-henkilot" && !visanKorttikuva(r).kuva).map((r) => r.id);
  const { data: hk } = ilmanKuvaa.length ? await lista.from("celebrities").select("trivia_quiz_id, image_url").in("trivia_quiz_id", ilmanKuvaa) : { data: [] };
  const hKuvat = new Map<string, string>();
  for (const h of (hk ?? []) as Array<{ trivia_quiz_id: string; image_url: string | null }>) {
    const k = henkiloKuva(h.image_url);
    if (k) hKuvat.set(h.trivia_quiz_id, k);
  }

  const henkilot = await haeHenkiloVisat().catch(() => new Map<string, string>());
  const kortti = (r: Rivi, merkki: string, porras: string, kuvaton: string) => visaKortti(r, merkki, porras, kuvaton, hKuvat, henkilot);
  const jatkoPaa = (jatko?.paa ?? []).map((s) => slugilla.get(s)).filter(ok);
  const jatkoLisaa = (jatko?.lisaa ?? []).flatMap((s): Ehdokas[] => {
    if (s.startsWith("/")) { const p = peliKortti(s, "Lisää aiheesta", `lisaa.toimitus:${jatko!.syy}`); return p ? [p] : []; }
    const r = slugilla.get(s);
    return ok(r) ? [kortti(r, "Lisää aiheesta", `lisaa.toimitus:${jatko!.syy}`, "Lisää aiheesta")] : [];
  });

  /* Saman aiheen Kumpi? (toinen pelimuoto, §1). Urheilun ja henkilöiden p2 sisältää sen jo. */
  const k0 = l.seuraavat ? null : visanKumpi({ slug: l.slug, collection: l.collection, category: l.category, genre: l.genre ?? null, section_tags: l.section_tags, koti: l.koti, henkilo: null });
  const kumpi: Ehdokas | null = k0 ? { ...k0, merkki: "Lisää aiheesta", pelattuAvain: `kumpi:${k0.id.replace("kumpi-", "")}`, porras: `lisaa.kumpi:${k0.id}`.slice(0, 60) } : null;

  const listat: Listat =
    pilotti === "juhlat" ? juhlat(l, (omat ?? []) as Rivi[], ok, kortti)
    : pilotti === "luonto" ? luonto(l, (omat ?? []) as Rivi[], ok, kortti)
    : pilotti === "kaupungit" ? kaupungit(l, (kaupunki ?? []) as Rivi[], ok, kortti)
    : yleinen(l, [...((omat ?? []) as Rivi[]), ...((nost ?? []) as Rivi[])], ok, kortti, kumpi);

  const moottori = (l.moottori ?? []).flatMap((id): Ehdokas[] => { const r = kaikki.get(id); return r && kelpaa(r) ? [kortti(r, "", "paa.moottori", "")] : []; });
  const paa = moottori.length ? moottori : [...jatkoPaa.map((r) => kortti(r, "", `paa.toimitus:${jatko!.syy}`, "")), ...listat.paa];
  /* Lisää aiheesta -paikan merkki on aina "Lisää aiheesta" (lähiseutu omana). */
  const lisaa = [...jatkoLisaa, ...listat.lisaa].map((e) => (e.merkki === "Lähiseutu" ? e : { ...e, merkki: "Lisää aiheesta" }));
  if (kumpi && pilotti !== "yleinen") lisaa.push(kumpi);

  /* Pääkortin ensimmäinen kysymys ja haaste: enintään 10 ensimmäiselle visaehdokkaalle. */
  const paaVisat = paa.filter((e) => e.tyyppi === "visa").slice(0, 10).map((e) => e.id);
  if (paaVisat.length) {
    const [{ data: qs }, { data: hs }] = await Promise.all([
      lista.from("questions").select("id, quiz_id, sort_order, question_text, answers, audio").in("quiz_id", paaVisat).order("sort_order", { ascending: true }).limit(2000),
      lista.from("quizzes").select("id, haaste").in("id", paaVisat).not("haaste", "is", null),
    ]);
    const haasteet = new Map(((hs ?? []) as Array<{ id: string; haaste: string | null }>).map((h) => [h.id, h.haaste?.trim() || null]));
    const visoittain = new Map<string, Array<{ id: string; quiz_id: string; question_text: string; answers: unknown; audio: unknown }>>();
    for (const q of (qs ?? []) as Array<{ id: string; quiz_id: string; question_text: string; answers: unknown; audio: unknown }>) {
      visoittain.set(q.quiz_id, [...(visoittain.get(q.quiz_id) ?? []), q]);
    }
    for (const e of paa) {
      const k = visoittain.get(e.id);
      const pk = k ? paaKysymys(k) : null;
      if (pk) e.kysymys = pk;
      e.haaste = haasteet.get(e.id) ?? null;
      if (k && !e.pituus) e.pituus = k.length;
    }
  }

  const toimitus = viikko.flatMap((v): Ehdokas[] => {
    const r = slugilla.get(v.slug);
    if (!r || !kelpaa(r) || !ajankohtainen(r)) return [];
    return [{ ...kortti(r, "Toimituksen valinta", `toimitus:${v.syy}`, "Toimituksen valinta"), nimi: v.nimi, teksti: v.teksti }];
  });
  const suosittu = suositut.flatMap((s): Ehdokas[] => {
    const r = kaikki.get(s.quiz_id);
    return r && kelpaa(r) && ajankohtainen(r) && r.id !== l.id ? [kortti(r, "Suosittu nyt", `suosittu:${s.pelit}pk/${s.pelaajat}pl`, "Suosittu nyt")] : [];
  });

  return {
    pilotti,
    kokoelma: l.koti,
    versio: NAKYMAN_VERSIO,
    paa,
    lisaa,
    toimitus,
    suosittu,
    valinta: listat.valinta,
    suosioJakso: suositut[0] ? `${suositut[0].jakso_alku}–${suositut[0].jakso_loppu}` : null,
    lahde: l.slug ?? l.id,
  };
}

type Kortti = (r: Rivi, merkki: string, porras: string, kuvaton: string) => Ehdokas;
type Ok = (r: Rivi | undefined) => r is Rivi;

function juhlat(l: Lahde12, rivit: Rivi[], ok: Ok, kortti: Kortti): Listat {
  const s = new Map(rivit.map((r) => [r.slug ?? "", r]));
  const juhla = JUHLAT.find((j) => j.visat.includes(l.slug ?? "")) ?? null;
  const valinta = { href: "/kokoelma/juhlat", teksti: "Valitse toinen juhla" };
  if (!juhla) {
    /* Ympäri vuoden -visa (juhlakahvipöytä, maailman juhlat): toinen ympäri vuoden -visa, sitten ajankohtaiset juhlat. */
    const muut = JUHLAT_YMPARI_VUODEN.map((x) => s.get(x)).filter(ok);
    const ajank = JUHLAT.flatMap((j) => j.visat).map((x) => s.get(x)).filter(ok);
    return { paa: muut.map((r) => kortti(r, "", "paa.ympari-vuoden", "Juhlat")), lisaa: ajank.map((r) => kortti(r, "Lisää aiheesta", "lisaa.ajankohtainen-juhla", "Juhlat")), valinta };
  }
  const alateema = juhla.slug === "joulu" ? JOULUN_ALATEEMAT.find((a) => a.includes(l.slug ?? "")) ?? [] : [];
  const samaAla = alateema.map((x) => s.get(x)).filter(ok);
  const muuJuhla = juhla.visat.filter((x) => !alateema.includes(x)).map((x) => s.get(x)).filter(ok);
  /* Muut ajankohtaiset juhlat kalenterijärjestyksessä (Lisää aiheesta -paikan loppuun). */
  const muutJuhlat = JUHLAT.filter((j) => j.slug !== juhla.slug).flatMap((j) => j.visat).map((x) => s.get(x)).filter(ok);
  return {
    paa: [
      ...samaAla.map((r) => kortti(r, "", `paa.sama-alateema:${juhla.slug}`, juhla.nimi)),
      ...muuJuhla.map((r) => kortti(r, "", `paa.sama-juhla:${juhla.slug}`, juhla.nimi)),
    ],
    lisaa: [
      ...muuJuhla.map((r) => kortti(r, "Lisää aiheesta", `lisaa.sama-juhla:${juhla.slug}`, juhla.nimi)),
      ...muutJuhlat.map((r) => kortti(r, "Lisää aiheesta", "lisaa.ajankohtainen-juhla", "Juhlat")),
    ],
    valinta,
  };
}

function luonto(l: Lahde12, rivit: Rivi[], ok: Ok, kortti: Kortti): Listat {
  const s = new Map(rivit.map((r) => [r.slug ?? "", r]));
  const ryhma = LUONNON_RYHMAT.find((g) => g.visat.includes(l.slug ?? ""));
  const ala = l.subcollection;
  const ryhmanVisat = ryhma ? ryhma.visat.map((x) => s.get(x)).filter(ok)
    : rivit.filter((r) => ala && r.subcollection === ala).filter(ok).sort((a, b) => (b.suosio_90pv ?? 0) - (a.suosio_90pv ?? 0));
  const avain = ryhma?.avain ?? ala ?? "luonto";
  const pelit = (ryhma?.pelit ?? (ala ? ALAKOKOELMAN_PELIT[ala] ?? [] : []))
    .map((p) => peliKortti(p, "Lisää aiheesta", `lisaa.lajiryhman-peli:${avain}`)).filter((e): e is Ehdokas => !!e);
  const samaAla = rivit.filter((r) => ala && r.subcollection === ala && !ryhmanVisat.includes(r)).filter(ok)
    .sort((a, b) => (b.suosio_90pv ?? 0) - (a.suosio_90pv ?? 0));
  const muuLuonto = rivit.filter((r) => r.subcollection !== ala).filter(ok).sort((a, b) => (b.suosio_90pv ?? 0) - (a.suosio_90pv ?? 0));
  return {
    paa: ryhmanVisat.map((r) => kortti(r, "", `paa.lajiryhma:${avain}`, "Luonto")),
    lisaa: [
      ...pelit,
      ...samaAla.map((r) => kortti(r, "Lisää aiheesta", `lisaa.alakokoelma:${ala}`, "Luonto")),
      ...muuLuonto.map((r) => kortti(r, "Lisää aiheesta", "lisaa.luonto", "Luonto")),
    ],
    valinta: { href: "/kokoelma/luonto", teksti: "Valitse toinen luontoaihe" },
  };
}

function kaupungit(l: Lahde12, rivit: Rivi[], ok: Ok, kortti: Kortti): Listat {
  const valinta = { href: "/kokoelma/kaupungit", teksti: "Valitse toinen kaupunki" };
  const kaupunki = KAUPUNGIT.find((k) => k.quizSlug === l.slug) ?? KAUPUNGIT.find((k) => (l.paikkakunnat ?? []).length === 1 && l.paikkakunnat![0] === k.id);
  if (!kaupunki) return { paa: [], lisaa: [], valinta };
  const id = kaupunki.id;
  const omaYleis = (r: Rivi) => r.category === "kaupungit" && (r.paikkakunnat ?? []).includes(id);
  /* Kaupungin omat visat: yleisvisa (KAUPUNGIT.quizSlug) ja muut kaupunkivisat, joiden paikkakunta on tämä kaupunki. */
  const omat = rivit.filter(omaYleis).filter(ok).sort((a, b) => Number(b.slug === kaupunki.quizSlug) - Number(a.slug === kaupunki.quizSlug));
  /* Paikalliset erikoisaiheet (TPS, TUTO, Ruisrock …): vain tämän kaupungin visat, mitataan omana sääntönään. */
  const erikois = rivit.filter((r) => !omaYleis(r) && (r.paikkakunnat ?? []).length === 1 && r.paikkakunnat![0] === id).filter(ok);
  /* Lähiseutu: rajanaapurikaupungin yleisvisa (Naantali Turun naapurina), nimettynä lähiseuduksi. */
  const naapurit = rajanaapurit(kaupunki.name);
  const lahi = KAUPUNGIT.filter((k) => naapurit.has(k.name)).map((k) => rivit.find((r) => r.slug === k.quizSlug)).filter(ok);
  return {
    paa: omat.map((r) => kortti(r, "", `paa.kaupunki:${id}`, kaupunki.name)),
    lisaa: [
      ...lahi.map((r) => kortti(r, "Lähiseutu", `lisaa.lahiseutu:${id}`, "Lähiseutu")),
      ...erikois.map((r) => kortti(r, "Lisää aiheesta", `lisaa.paikallinen-erikoisaihe:${r.slug}`, kaupunki.name)),
    ],
    valinta,
  };
}

/* ── Yleiset säännöt kaikille muille kokoelmille (Heikki 16.12.2026) ────────────────────────────────────────────────
   Prioriteetti: 1 sama aihe ja sama pelimuoto → 2 lähin aihe samasta kokoelmasta ja pelimuodosta → 3 sama aihe toisessa
   pelimuodossa → 4 muu relevantti pelaamaton sisältö (Toimituksen valinta, Suosittu nyt; ne voivat tulla kokoelman ulkopuolelta)
   → 5 ohjaus kokoelman muihin vaihtoehtoihin ("Valitse toinen aihe").
   Aihe = yhteiset osiotagit (suomipop, komedia, valioliigan-seurat …), genre, alakokoelma ja paikkakunta. Urheilun ja
   henkilöiden nykyiset erityissäännöt (hae.ts: saman seuran, lajin tai alan sisältö ensin) ovat prioriteettien 1 ja 3 alku.
   Pääkortti: visa (kysymyksellä, jos sopiva löytyy); jos visaa ei ole, saman aiheen peli; viimeisenä kokoelman valinta. */
const YLEISET_TAGIT = new Set(["nostalgia", "ympari-vuoden", "historian-teemat"]);

function aihepisteet(l: Lahde12, r: Rivi): number {
  const tagit = new Set((l.section_tags ?? []).filter((t) => !YLEISET_TAGIT.has(t) && t !== l.koti));
  let p = 0;
  for (const t of r.section_tags ?? []) if (tagit.has(t)) p += 3;
  if (l.genre && r.genre === l.genre) p += 3;
  if (l.subcollection && r.subcollection === l.subcollection) p += 2;
  if ((l.paikkakunnat ?? []).some((k) => (r.paikkakunnat ?? []).includes(k))) p += 2;
  if (l.category && r.category === l.category && l.category !== l.collection) p += 1;
  return p;
}

function yleinen(l: Lahde12, rivit: Rivi[], ok: Ok, kortti: Kortti, kumpi: Ehdokas | null): Listat {
  const sk = l.seuraavat ?? null;
  const samaKoti = [...new Map(rivit.map((r) => [r.id, r])).values()]
    .filter((r) => visanKoti(r).key === l.koti).filter(ok)
    .map((r) => ({ r, p: aihepisteet(l, r) }))
    .sort((a, b) => b.p - a.p || (b.r.suosio_90pv ?? 0) - (a.r.suosio_90pv ?? 0));
  const samaAihe = samaKoti.filter((x) => x.p >= 3).map((x) => kortti(x.r, "", `paa.sama-aihe:${x.p}`, ""));
  const lahin = samaKoti.filter((x) => x.p < 3).map((x) => kortti(x.r, "", `paa.lahin-aihe:${x.p}`, ""));
  /* 3: sama aihe toisessa pelimuodossa (urheilu ja henkilöt: p2 = lajin tai alan peli + Kumpi?; muut: Kumpi? ja kokoelman pelit). */
  const pelit = PELIMUODOT.filter((p) => p.tila === "pelattava" && p.serves.includes(l.koti) && !p.href.startsWith("/visa/"))
    .map((p) => peliKortti(p.href, "Lisää aiheesta", `lisaa.kokoelman-peli:${p.slug}`)).filter((e): e is Ehdokas => !!e);
  /* Saman aiheen toinen pelimuoto (3) ennen saman aiheen visoja; kokoelman yleiset pelit (esim. Kumpi? Harry Potter
     elokuvissa) vasta niiden jälkeen (4–5), koska ne eivät ole samaa aihetta. */
  const toinenMuoto = [...(sk?.p2 ?? []), ...(kumpi ? [kumpi] : [])];
  const p1 = (sk?.p1 ?? []).filter((e) => e.tyyppi === "visa");
  return {
    paa: [...p1, ...samaAihe, ...lahin, ...toinenMuoto.filter((e) => e.tyyppi === "peli"), ...pelit],
    lisaa: [...toinenMuoto, ...(sk?.p1 ?? []).filter((e) => e.tyyppi === "peli"), ...samaAihe, ...pelit, ...(sk?.p3 ?? []), ...lahin],
    valinta: { href: sk?.lajiLinkki.href ?? l.kotiHub, teksti: "Valitse toinen aihe" },
  };
}
