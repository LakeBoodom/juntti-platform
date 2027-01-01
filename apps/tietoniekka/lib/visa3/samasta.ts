// VISASIVU 3 — Pelaa myös nämä ja sisaraiheen visat. Mitkä visat ja pelit liittyvät visaan, on laskettu yöllä kantaan (suositusmoottori,
// lib/suositukset/lista.ts); tässä niistä tehdään kortit. Ei ehdokkaita → null, jolloin osio jää pois.
// Visojen ja henkilöiden listat tulevat yhteisestä välimuistista (1 h, getSupabaseListat), eivät kävijäkohtaisesti.
import { henkiloSlug } from "@/lib/henkiloSlug";
import { haeHenkiloVisat, visaTaiHenkiloHref } from "@/lib/henkiloVisat";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { siemen, sekoitaSiemenella } from "@/lib/jarjesta/siemen";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { lajiAvaimella, visanLaji } from "@/lib/seuraavaksi/urheilu";
import { haeSuosituslista } from "@/lib/suositukset/lista";
import { pelilaji, pelinKortti } from "@/lib/suositukset/pelit";
import { getSupabaseListat } from "@/lib/supabase";
import { visanKoti } from "@/lib/visanKokoelma";
import type { Samasta3, Samastapeli3, Sisar3, Tulos3, Visakortti3 } from "./tyypit";

const PELEJA = 2;
/** Tuloksen Kokeile heti: kaksi näytetään, loput ovat varalla, kun peli on jo Ajankohtaista nyt -osiossa. */
const PELEJA_VARALLA = 4;
const SEL = "id, slug, custom_slug, title, display_title, collection, category, genre, subcollection, paikkakunnat, section_tags, hero_image, hero_focal_x, hero_focal_y, game_mode, target_age, suosio_90pv";
export type Visarivi = {
  id: string; slug: string | null; custom_slug: string | null; title: string; display_title: string | null;
  collection: string | null; category: string | null; genre: string | null; subcollection: string | null; paikkakunnat: string[] | null;
  section_tags: string[] | null; hero_image: string | null; hero_focal_x: number | null; hero_focal_y: number | null;
  game_mode: string | null; target_age: string | null; suosio_90pv: number | null;
};
type Rivi = Visarivi;
type Hlo = { trivia_quiz_id: string; name: string; image_url: string | null };

export type VisanTiedot = {
  id: string; slug: string | null; title: string; display_title: string | null; collection: string | null; category: string | null;
  genre: string | null; subcollection: string | null; paikkakunnat: string[] | null; section_tags: string[] | null;
  henkilo: { nimi: string; href: string } | null;
  /** Kaupunkivisan kaupunkisivu. */
  kaupunkisivu: { href: string; teksti: string } | null;
};

const LAPSET = new Set(["4-7", "8-12"]);

export async function lataaVisat(): Promise<Rivi[]> {
  const sb = getSupabaseListat();
  if (!sb) return [];
  const sivut = await Promise.all([0, 1].map((n) => sb.from("quiz_cards" as never).select(SEL).order("id").range(n * 1000, n * 1000 + 999)));
  return sivut.flatMap((s) => (s.data ?? []) as unknown as Rivi[]).filter((r) => r.slug && r.game_mode !== "mega" && !LAPSET.has(r.target_age ?? ""));
}
async function lataaHenkilot(): Promise<Map<string, Hlo>> {
  const { data } = (await getSupabaseListat()?.from("celebrities").select("trivia_quiz_id, name, image_url").not("trivia_quiz_id", "is", null).limit(1000)) ?? { data: null };
  return new Map(((data ?? []) as unknown as Hlo[]).map((h) => [h.trivia_quiz_id, h]));
}

/** Pelit, jotka ovat nyt pelattavissa, enintään yksi kortti per pelimuoto kuten kokoelmasivuilla. Päivän tehtävä haetaan vain näytettäviin. */
async function pelikortit(tunnisteet: string[], hlot: Map<string, Hlo>): Promise<Samastapeli3[]> {
  const nimet = new Map([...hlot.values()].map((h) => [henkiloSlug(h.name), h.name]));
  const kortit: Samastapeli3[] = [], lajit = new Set<string>();
  for (const t of tunnisteet) {
    if (kortit.length === PELEJA_VARALLA) break;
    const laji = pelilaji(t);
    if (lajit.has(laji)) continue;
    const k = await pelinKortti(t, nimet).catch(() => null);
    if (k) { kortit.push(k); lajit.add(laji); }
  }
  return kortit;
}

/** Sisaraiheen osion otsikko kokoelmittain (brief 25.12.2026, kohta 3.3). Kokoelma ilman otsikkoa: ei osiota. */
const SISAROTSIKOT: Record<string, string> = {
  urheilu: "Muuta urheilua", kaupungit: "Muita kaupunkeja ja kohteita", musiikki: "Muuta musiikkia", historia: "Muuta historiaa", luonto: "Muuta luonnosta",
  tv: "Muuta televisiosta", elokuvat: "Muita elokuvia", matkakohteet: "Muuta maantietoa", kulttuuri: "Muuta kulttuuria", vaalit: "Muuta politiikkaa",
  tiede: "Muuta tiedettä ja teknologiaa", juhlat: "Muita juhlia", nostalgia: "Muuta nostalgiaa", "tunnetut-henkilot": "Muita tähtiä ja legendoja", yleistieto: "Muuta yleistietoa",
};
const SISARIA = 4;
/** Sisarvisat arvotaan näin monesta suosituimmasta: pysyvästi samat yhdellä visalla, eri visoilla eri neljä. */
const SISAREHDOKKAITA = 16;
const LAJIT = new Set(["urheilu", "jaakiekko", "jalkapallo"]);
type Kotiin = Parameters<typeof visanKoti>[0];
const sisarryhma = (r: Kotiin) => { const { key } = visanKoti(r); return LAJIT.has(key) ? "urheilu" : key; };

function sisarvisat(l: VisanTiedot, rivit: Rivi[], pois: Set<string>): { otsikko: string; visat: Rivi[] } | null {
  const ryhma = sisarryhma(l), otsikko = SISAROTSIKOT[ryhma];
  if (!otsikko) return null;
  const sama = (r: Rivi) => (ryhma === "urheilu" ? visanLaji(r).avain === visanLaji(l).avain : Boolean(l.subcollection) && r.subcollection === l.subcollection);
  const ehdokkaat = rivit.filter((r) => r.id !== l.id && !pois.has(r.id) && sisarryhma(r) === ryhma && !sama(r))
    .sort((a, b) => (b.suosio_90pv ?? 0) - (a.suosio_90pv ?? 0) || a.id.localeCompare(b.id)).slice(0, SISAREHDOKKAITA);
  return { otsikko, visat: sekoitaSiemenella(ehdokkaat, siemen(`sisar:${l.id}`)) };
}

function visanKortti(r: Rivi, hlot: Map<string, Hlo>, hv: Awaited<ReturnType<typeof haeHenkiloVisat>>): Visakortti3 {
  const h = hlot.get(r.id);
  return {
    id: r.id, nimi: r.display_title ?? r.title, href: visaTaiHenkiloHref(r, hv),
    /* Wikimedian osoite → oma kopio, ei hotlinkkiä. */
    ...(h && !r.hero_image?.startsWith("/") ? { kuva: henkiloKuva(r.hero_image ?? h.image_url), kuvaPos: "50% 22%" } : visanKorttikuva(r)),
  };
}

/** Visat kortteina samassa järjestyksessä (pelin jatko, lib/suositukset/aiheenVisat.ts). */
export async function visojenKortit(rivit: Visarivi[]): Promise<Visakortti3[]> {
  const [hlot, hv] = await Promise.all([lataaHenkilot(), haeHenkiloVisat()]);
  return rivit.map((r) => visanKortti(r, hlot, hv));
}

export async function haeSamasta(l: VisanTiedot): Promise<{ samasta: Samasta3 | null; sisar: Sisar3 | null; tulos: Pick<Tulos3, "pelit" | "linkki"> }> {
  const [lista, rivit, hlot, hv] = await Promise.all([haeSuosituslista(l.id), lataaVisat(), lataaHenkilot(), haeHenkiloVisat()]);
  const kaikki = new Map(rivit.map((r) => [r.id, r]));
  const kortti = (r: Rivi) => visanKortti(r, hlot, hv);
  const visat = lista.visat.flatMap((id) => { const r = kaikki.get(id); return r ? [kortti(r)] : []; });
  const sisaret = sisarvisat(l, rivit, new Set(lista.visat));
  const sisarkortit = (sisaret?.visat ?? []).map(kortti).filter((k) => k.kuva).slice(0, SISARIA);
  /* Vajaata riviä ei näytetä. */
  const sisar = sisaret && sisarkortit.length === SISARIA ? { otsikko: sisaret.otsikko, visat: sisarkortit } : null;
  const pelit = await pelikortit(lista.pelit, hlot);
  const koti = visanKoti(l);
  const laji = l.collection === "urheilu" ? visanLaji(l) : null;
  const linkki = l.henkilo ? { href: l.henkilo.href, teksti: l.henkilo.nimi }
    : l.kaupunkisivu ?? (laji ? lajiAvaimella(laji.avain).hub : { href: koti.hub || "/kokoelmat", teksti: koti.hub ? koti.label : "Kokoelmat" });
  return { samasta: visat.length || pelit.length ? { visat, pelit: pelit.slice(0, PELEJA), linkki } : null, sisar, tulos: { pelit, linkki } };
}
