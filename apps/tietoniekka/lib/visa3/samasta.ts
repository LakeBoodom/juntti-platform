// VISASIVU 3 — Samasta aiheesta. Mitkä visat ja pelit liittyvät visaan, on laskettu yöllä kantaan (suositusmoottori,
// lib/suositukset/lista.ts); tässä niistä tehdään kortit. Ei ehdokkaita → null, jolloin osio jää pois.
// Visojen ja henkilöiden listat tulevat yhteisestä välimuistista (1 h, getSupabaseListat), eivät kävijäkohtaisesti.
import { henkiloSlug } from "@/lib/henkiloSlug";
import { haeHenkiloVisat, visaTaiHenkiloHref } from "@/lib/henkiloVisat";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { lajiAvaimella, visanLaji } from "@/lib/seuraavaksi/urheilu";
import { haeSuosituslista } from "@/lib/suositukset/lista";
import { pelilaji, pelinKortti } from "@/lib/suositukset/pelit";
import { getSupabaseListat } from "@/lib/supabase";
import { visanKoti } from "@/lib/visanKokoelma";
import type { Samasta3, Samastapeli3, Visakortti3 } from "./tyypit";

const PELEJA = 2;
const SEL = "id, slug, custom_slug, title, display_title, collection, category, genre, subcollection, paikkakunnat, section_tags, hero_image, hero_focal_x, hero_focal_y, game_mode, target_age";
type Rivi = {
  id: string; slug: string | null; custom_slug: string | null; title: string; display_title: string | null;
  collection: string | null; category: string | null; genre: string | null; subcollection: string | null; paikkakunnat: string[] | null;
  section_tags: string[] | null; hero_image: string | null; hero_focal_x: number | null; hero_focal_y: number | null;
  game_mode: string | null; target_age: string | null;
};
type Hlo = { trivia_quiz_id: string; name: string; image_url: string | null };

export type VisanTiedot = {
  id: string; slug: string | null; title: string; display_title: string | null; collection: string | null; category: string | null;
  genre: string | null; subcollection: string | null; paikkakunnat: string[] | null; section_tags: string[] | null;
  henkilo: { nimi: string; href: string } | null;
  /** Kaupunkivisan kaupunkisivu. */
  kaupunkisivu: { href: string; teksti: string } | null;
};

const LAPSET = new Set(["4-7", "8-12"]);

async function lataaVisat(): Promise<Rivi[]> {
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
    if (kortit.length === PELEJA) break;
    const laji = pelilaji(t);
    if (lajit.has(laji)) continue;
    const k = await pelinKortti(t, nimet).catch(() => null);
    if (k) { kortit.push(k); lajit.add(laji); }
  }
  return kortit;
}

export async function haeSamasta(l: VisanTiedot): Promise<Samasta3 | null> {
  const [lista, rivit, hlot, hv] = await Promise.all([haeSuosituslista(l.id), lataaVisat(), lataaHenkilot(), haeHenkiloVisat()]);
  const kaikki = new Map(rivit.map((r) => [r.id, r]));
  const visat = lista.visat.flatMap((id): Visakortti3[] => {
    const r = kaikki.get(id);
    if (!r) return [];
    const h = hlot.get(id);
    return [{
      id, nimi: r.display_title ?? r.title, href: visaTaiHenkiloHref(r, hv),
      /* Wikimedian osoite → oma kopio, ei hotlinkkiä. */
      ...(h && !r.hero_image?.startsWith("/") ? { kuva: henkiloKuva(r.hero_image ?? h.image_url), kuvaPos: "50% 22%" } : visanKorttikuva(r)),
    }];
  });
  const pelit = await pelikortit(lista.pelit, hlot);
  if (!visat.length && !pelit.length) return null;
  const koti = visanKoti(l);
  const laji = l.collection === "urheilu" ? visanLaji(l) : null;
  const linkki = l.henkilo ? { href: l.henkilo.href, teksti: l.henkilo.nimi }
    : l.kaupunkisivu ?? (laji ? lajiAvaimella(laji.avain).hub : { href: koti.hub || "/kokoelmat", teksti: koti.hub ? koti.label : "Kokoelmat" });
  return { visat, pelit, linkki };
}
