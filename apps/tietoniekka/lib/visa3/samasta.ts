// VISASIVU 3 — Samasta aiheesta (brief 25.12.2026 §6.1). Vain vahva yhteys, tässä järjestyksessä:
//   1. sama seura, henkilö, kaupunki, juhla tai alakokoelma
//   2. sama laji tai sama henkilöryhmä
//   3. sama kokoelma
// Maininta visan sisällössä ei riitä. Ei ehdokkaita → null, jolloin osio jää pois.
// Listat tulevat yhteisestä välimuistista (1 h, getSupabaseListat), eivät kävijäkohtaisesti.
import { haeHenkiloVisat, visaTaiHenkiloHref } from "@/lib/henkiloVisat";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { ryhmaOf } from "@/lib/henkiloRyhmat";
import { JUHLAT } from "@/lib/juhlat";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { visanKumpi } from "@/lib/kumpi/visanKumpi";
import { lajiAvaimella, visanAiheet, visanLaji } from "@/lib/seuraavaksi/urheilu";
import { getSupabaseListat } from "@/lib/supabase";
import { visanKoti } from "@/lib/visanKokoelma";
import { paivanKumpi, paivanPakka } from "./pelit";
import type { Samasta3, Visakortti3 } from "./tyypit";

const EHDOKKAITA = 8;
const SEL = "id, slug, custom_slug, title, display_title, collection, category, genre, subcollection, paikkakunnat, section_tags, hero_image, hero_focal_x, hero_focal_y, game_mode, target_age, kausi, suosio_90pv";
type Rivi = {
  id: string; slug: string | null; custom_slug: string | null; title: string; display_title: string | null;
  collection: string | null; category: string | null; genre: string | null; subcollection: string | null; paikkakunnat: string[] | null;
  section_tags: string[] | null; hero_image: string | null; hero_focal_x: number | null; hero_focal_y: number | null;
  game_mode: string | null; target_age: string | null; kausi: string | null; suosio_90pv: number | null;
};
type Hlo = { trivia_quiz_id: string; name: string; laji: string | null; ryhma: string | null; image_url: string | null; birth_date: string | null };

export type VisanTiedot = {
  id: string; slug: string | null; title: string; display_title: string | null; collection: string | null; category: string | null;
  genre: string | null; subcollection: string | null; paikkakunnat: string[] | null; section_tags: string[] | null;
  henkilo: { nimi: string; href: string; laji: string | null; ryhma: string | null; role?: string | null; suomalainen?: boolean | null } | null;
  /** Kaupunkivisan kaupunkisivu. */
  kaupunkisivu: { href: string; teksti: string } | null;
};

/* Tagit, jotka eivät kerro aiheesta. */
const YLEISET = new Set(["nostalgia", "suomi", "maailma", "uusi", "suosittu", "helppo", "vaikea", "liigaseurat"]);
const LAPSET = new Set(["4-7", "8-12"]);

async function lataaVisat(): Promise<Rivi[]> {
  const sb = getSupabaseListat();
  if (!sb) return [];
  const sivut = await Promise.all([0, 1].map((n) => sb.from("quiz_cards" as never).select(SEL).order("id").range(n * 1000, n * 1000 + 999)));
  return sivut.flatMap((s) => (s.data ?? []) as unknown as Rivi[]).filter((r) => r.slug && r.game_mode !== "mega" && !LAPSET.has(r.target_age ?? ""));
}
async function lataaHenkilot(): Promise<Map<string, Hlo>> {
  const { data } = (await getSupabaseListat()?.from("celebrities").select("trivia_quiz_id, name, laji, ryhma, image_url, birth_date").not("trivia_quiz_id", "is", null).limit(1000)) ?? { data: null };
  return new Map(((data ?? []) as unknown as Hlo[]).map((h) => [h.trivia_quiz_id, h]));
}

const kuukausi = () => new Date().getMonth() + 1;
const kaudella = (r: Rivi) => {
  const m = kuukausi();
  return r.kausi === "kesa" ? m >= 5 && m <= 8 : r.kausi === "talvi" ? m >= 11 || m <= 3 : true;
};
const vuosi = (h?: Hlo) => (h?.birth_date ? Number(h.birth_date.slice(0, 4)) : null);

/** Yhteyden vahvuus: 0 = ei yhteyttä. Tuhannet = porras, loput = järjestys portaan sisällä. */
function vahvuus(l: VisanTiedot, r: Rivi, hlot: Map<string, Hlo>): number {
  const oma = hlot.get(l.id), h = hlot.get(r.id);
  const suosio = Math.min(99, Math.log2(1 + (r.suosio_90pv ?? 0)) * 10);

  if (l.henkilo) {
    const suku = l.henkilo.nimi.toLowerCase();
    if (!h) return `${r.title} ${r.display_title ?? ""}`.toLowerCase().includes(suku) ? 3000 + suosio : 0;
    const ikaero = vuosi(oma) && vuosi(h) ? Math.min(60, Math.abs(vuosi(oma)! - vuosi(h)!)) : 60;
    if (l.henkilo.laji && h.laji === l.henkilo.laji) return 2000 + (60 - ikaero) * 10 + suosio;
    return ryhmaOf(h.ryhma, h.laji) === ryhmaOf(l.henkilo.ryhma, l.henkilo.laji) ? 1000 + (60 - ikaero) * 10 + suosio : 0;
  }

  if (l.collection === "urheilu") {
    const laji = visanLaji(l);
    if (h) return laji.avain !== "urheilu" && h.laji === laji.avain ? 2000 + suosio : 0;
    if (r.collection !== "urheilu") return 0;
    const rLaji = visanLaji(r);
    if (laji.avain === "urheilu" || rLaji.avain !== laji.avain) return 1000 + suosio;
    const omat = new Map(visanAiheet(laji, l).map((a) => [a.avain, a]));
    const yhteiset = visanAiheet(rLaji, r).flatMap((a) => omat.get(a.avain) ?? []);
    return (yhteiset.some((a) => !a.laaja) ? 3000 : yhteiset.length ? 2500 : 2000) + suosio;
  }

  if (h) return 0;
  const samaKaupunki = (l.paikkakunnat ?? []).some((p) => (r.paikkakunnat ?? []).includes(p));
  if (l.category === "kaupungit") return samaKaupunki ? 3000 + suosio : r.category === "kaupungit" ? 1000 + suosio : 0;

  const juhla = JUHLAT.find((j) => j.visat.includes(l.slug ?? ""));
  if (juhla) return juhla.visat.includes(r.slug ?? "") ? 3000 + suosio : 0;
  /* Muu juhlan aika: juhannusvisaa ei ehdoteta joulun perään. */
  if (JUHLAT.some((j) => j.visat.includes(r.slug ?? ""))) return 0;

  const koti = visanKoti(l).key;
  if (koti === "yleistieto" || visanKoti(r).key !== koti) return 0;
  const tagit = new Set((l.section_tags ?? []).filter((t) => !YLEISET.has(t) && t !== koti));
  const yhteisia = (r.section_tags ?? []).filter((t) => tagit.has(t)).length;
  if (yhteisia || (l.subcollection && l.subcollection === r.subcollection)) return 3000 + Math.min(4, yhteisia) * 100 + suosio;
  if (l.genre && l.genre === r.genre) return 2000 + suosio;
  return 1000 + suosio;
}

async function toinenPeli(l: VisanTiedot, koti: string): Promise<Samasta3["peli"]> {
  const kumpi = visanKumpi({ ...l, koti, henkilo: l.henkilo ? { name: l.henkilo.nimi, role: l.henkilo.role, laji: l.henkilo.laji, ryhma: l.henkilo.ryhma, suomalainen: l.henkilo.suomalainen } : null });
  if (kumpi) {
    const teema = kumpi.href.startsWith("/kumpi/seura/") ? `seura-${kumpi.href.split("/").pop()}` : kumpi.href.split("/").pop()!;
    const q = await paivanKumpi(teema);
    if (q) return { laji: "kumpi", nimi: "Kumpi?", teksti: `${q.kysymys.replace(/\?$/, "")}: ${q.vaihtoehdot[0].nimi} vai ${q.vaihtoehdot[1].nimi}?`, href: q.href };
  }
  const tagit = `${l.slug ?? ""} ${(l.section_tags ?? []).join(" ")} ${l.genre ?? ""}`;
  if (l.collection === "juhlat" && /joulu/.test(tagit)) return { laji: "kaksi-totta", nimi: "Kaksi totta ja yksi tarua", teksti: "Kolme väitettä joulusta. Mikä niistä on tarua?", href: "/peli/kaksi-totta/joulu" };
  const pakka = /koripal/i.test(tagit) ? "koripallomestaruudet" : /pesapal|pesäpal/i.test(tagit) ? "pesapallomestaruudet" : /formula|\bf1\b/i.test(tagit) ? "f1-voitot" : null;
  const j = pakka ? await paivanPakka(pakka) : null;
  return j ? { laji: "jarjesta", nimi: "Järjestä", teksti: j.otsikko, href: j.href } : null;
}

export async function haeSamasta(l: VisanTiedot): Promise<Samasta3 | null> {
  const [visat, hlot, hv] = await Promise.all([lataaVisat(), lataaHenkilot(), haeHenkiloVisat()]);
  const koti = visanKoti(l);
  const lista = visat
    .filter((r) => r.id !== l.id && kaudella(r))
    .map((r) => ({ r, p: vahvuus(l, r, hlot) }))
    .filter((x) => x.p > 0)
    .sort((a, b) => b.p - a.p)
    .slice(0, EHDOKKAITA)
    .map(({ r }): Visakortti3 => {
      const h = hlot.get(r.id);
      return {
        id: r.id, nimi: r.display_title ?? r.title, href: visaTaiHenkiloHref(r, hv),
        ...(h && !r.hero_image ? { kuva: henkiloKuva(h.image_url), kuvaPos: "50% 22%" } : visanKorttikuva(r)),
      };
    });
  const peli = await toinenPeli(l, koti.key).catch(() => null);
  if (!lista.length && !peli) return null;
  const laji = l.collection === "urheilu" ? visanLaji(l) : null;
  const linkki = l.henkilo ? { href: l.henkilo.href, teksti: l.henkilo.nimi }
    : l.kaupunkisivu ?? (laji ? lajiAvaimella(laji.avain).hub : { href: koti.hub || "/kokoelmat", teksti: koti.hub ? koti.label : "Kokoelmat" });
  return { visat: lista, peli, linkki };
}
