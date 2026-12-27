// SUOSITUSMOOTTORI — pelin tunniste (quiz_aiheet ja quiz_suositukset, laji:slug) → nimi, teksti ja osoite. Moottori laskee
// yöllä, mikä peli sopii visaan; tämä kertoo, miten peli näytetään ja onko se nyt pelattavissa (kausi, julkaisu).
// null = ei näytetä, jolloin listan seuraava peli tulee tilalle.
import { helsinginPaiva } from "@/lib/aika";
import { henkiloHref } from "@/lib/henkiloSlug";
import { KT_NIMI, ktTeema } from "@/lib/kaksitotta/teemat";
import { kaudella } from "@/lib/kausi";
import { haePakka, pakkaHref } from "@/lib/jarjesta/pakat";
import { mikaTahansaTeema, teemaNakyvissa } from "@/lib/kumpi/teemat";
import { KATEGORIAT } from "@/lib/kuvavisat2026";
import { MEGA_GRID } from "@/lib/megavisat";
import { PELIMUODOT } from "@/lib/pelimuodot";
import { paivanKumpi, paivanPakka } from "@/lib/visa3/pelit";
import type { Peli3, Samastapeli3 } from "@/lib/visa3/tyypit";

/** Karttapelin tunniste → pelimuotorekisterin slug. */
const kartta = (slug: string) => PELIMUODOT.find((p) => p.slug === slug && p.tila === "pelattava" && p.julkaistu !== false && kaudella(p.kausi));
const jaa = (tunniste: string) => { const i = tunniste.indexOf(":"); return [tunniste.slice(0, i), tunniste.slice(i + 1)] as const; };

/** Pelimuoto, jolla sama peli tunnistetaan sivun muista osioista. Karttapeleissä jokainen peli on omansa. */
export const pelilaji = (tunniste: string): Peli3 => { const [laji, slug] = jaa(tunniste); return (laji === "kartta" ? slug : laji) as Peli3; };

/** Pysyvä nimi tarkistusnäkymään: ei hae päivän tehtävää eikä katso kautta. */
export function pelinNimi(tunniste: string): string {
  const [laji, slug] = jaa(tunniste);
  if (laji === "kumpi") return `Kumpi? ${mikaTahansaTeema(slug)?.nimi ?? slug}`;
  if (laji === "jarjesta") return `Järjestä: ${haePakka(slug)?.otsikko ?? slug}`;
  if (laji === "mega") return `Megavisa: ${MEGA_GRID.find((m) => m.slug === slug)?.aihe ?? slug}`;
  if (laji === "kuvavisa") return `Kuvavisa: ${KATEGORIAT.find((k) => k.type === slug)?.otsikko ?? slug}`;
  if (laji === "kaksi-totta") return `Kaksi totta, yksi tarua: ${ktTeema(slug)?.nimi ?? slug.replace(/^henkilo-/, "")}`;
  return PELIMUODOT.find((p) => p.slug === slug)?.nimi ?? slug;
}

/** `henkilot` = henkilön osoitteen slug → nimi (Kaksi totta henkilöstä pelataan henkilösivulla). */
export async function pelinKortti(tunniste: string, henkilot: Map<string, string>): Promise<Samastapeli3 | null> {
  const [tyyppi, slug] = jaa(tunniste);
  const p = { id: tunniste, laji: pelilaji(tunniste) };
  switch (tyyppi) {
    case "kumpi": {
      const t = mikaTahansaTeema(slug);
      if (!t || !teemaNakyvissa(t) || !kaudella(t.kausi)) return null;
      const q = await paivanKumpi(slug);
      return q && { ...p, nimi: "Kumpi?", teksti: `${q.kysymys.replace(/\?$/, "")}: ${q.vaihtoehdot[0].nimi} vai ${q.vaihtoehdot[1].nimi}?`, href: q.href };
    }
    case "jarjesta": {
      const pakka = haePakka(slug);
      if (!pakka || !kaudella(pakka.kausi)) return null;
      const j = await paivanPakka(slug);
      return { ...p, nimi: "Järjestä", teksti: pakka.otsikko, href: j?.href ?? pakkaHref(pakka) };
    }
    case "mega": {
      const m = MEGA_GRID.find((x) => x.slug === slug);
      return m ? { ...p, nimi: "Megavisa", teksti: m.desc, href: `/peli?mega=${m.slug}` } : null;
    }
    case "kuvavisa": {
      const k = KATEGORIAT.find((x) => x.type === slug);
      return k ? { ...p, nimi: "Kuvavisa", teksti: k.otsikko, href: `/kuvavisa/${slug}${slug === "elaimet" ? "?alue=suomi" : ""}` } : null;
    }
    case "kaksi-totta": {
      if (slug.startsWith("henkilo-")) {
        const nimi = henkilot.get(slug.slice(8));
        return nimi ? { ...p, nimi: KT_NIMI, teksti: `Kolme väitettä: ${nimi}`, href: henkiloHref(nimi) } : null;
      }
      const t = ktTeema(slug);
      if (!t?.julkaistu || !kaudella(t.kausi, helsinginPaiva().iso)) return null;
      return { ...p, nimi: KT_NIMI, teksti: PELIMUODOT.find((x) => x.slug === t.pelimuoto)?.kuvaus ?? t.nimi, href: `/peli/kaksi-totta/${slug}` };
    }
    case "kartta": {
      const k = kartta(slug);
      return k ? { ...p, nimi: k.nimi, teksti: k.kuvaus, href: k.href } : null;
    }
  }
  return null;
}
