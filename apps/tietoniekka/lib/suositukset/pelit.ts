// SUOSITUSMOOTTORI — pelin tunniste (quiz_aiheet ja quiz_suositukset, laji:slug) → pelipromo. Moottori laskee
// yöllä, mikä peli sopii visaan; tämä kertoo, miten peli näytetään ja onko se nyt pelattavissa (kausi, julkaisu).
// null = ei näytetä, jolloin listan seuraava peli tulee tilalle.
import { helsinginPaiva } from "@/lib/aika";
import { henkiloHref } from "@/lib/henkiloSlug";
import { KT_NIMI, ktTeema } from "@/lib/kaksitotta/teemat";
import { kaudella } from "@/lib/kausi";
import { haePakka } from "@/lib/jarjesta/pakat";
import { mikaTahansaTeema, teemaNakyvissa } from "@/lib/kumpi/teemat";
import { KATEGORIAT } from "@/lib/kuvavisat2026";
import { MEGA_GRID } from "@/lib/megavisat";
import { PELIMUODOT } from "@/lib/pelimuodot";
import { kelikameraNosto } from "@/lib/kelikamera/data";
import { haeMegavisa } from "@/lib/kokoelmat/runko3/data";
import { sopivat } from "@/lib/kokoelmat/runko3/promot";
import { kaksiTotta } from "@/lib/luontopelit";
import { haastePromo, henkilonKaksiTottaPromo, karttapeliPromo, KETJUT, kuvavisaPromo, megavisaPromo, mikaMaaPromo, omaPromo, type Karttapeli, type KuvavisaAvain } from "@/lib/promo/data";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { jouluKortit } from "@/lib/visa2/data";
import { paivanKumpi, paivanPakka } from "@/lib/visa3/pelit";
import type { Peli3, Samastapeli3 } from "@/lib/visa3/tyypit";

/** Kuvavisat, joilla on pelipromo (lib/promo/tekstit.ts). Muut (liput, vaakunat, henkilöt) väistyvät listan seuraavan pelin tieltä. */
const KUVAVISAT = new Set(["linnut", "elaimet", "kasvit", "maalaukset", "rakennukset"]);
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
  const promo = await pelinPromo(tunniste, henkilot);
  return promo && { id: tunniste, laji: pelilaji(tunniste), promo };
}

async function pelinPromo(tunniste: string, henkilot: Map<string, string>): Promise<Pelipromo | null> {
  const [tyyppi, slug] = jaa(tunniste);
  const { iso } = helsinginPaiva();
  switch (tyyppi) {
    case "kumpi": {
      const t = mikaTahansaTeema(slug);
      return t && teemaNakyvissa(t) && kaudella(t.kausi) ? paivanKumpi(slug) : null;
    }
    case "jarjesta": {
      const pakka = haePakka(slug);
      return pakka && kaudella(pakka.kausi) ? paivanPakka(slug) : null;
    }
    case "mega": {
      const m = await haeMegavisa(slug, iso);
      return m && megavisaPromo(m);
    }
    case "kuvavisa": return KUVAVISAT.has(slug) ? kuvavisaPromo(`kuvavisa-${slug}` as KuvavisaAvain) : null;
    case "kaksi-totta": {
      if (slug.startsWith("henkilo-")) {
        const h = slug.slice(8), nimi = henkilot.get(h);
        return nimi ? henkilonKaksiTottaPromo(h, nimi, henkiloHref(nimi), iso) : null;
      }
      const t = ktTeema(slug);
      if (!t?.julkaistu || !kaudella(t.kausi, iso)) return null;
      const kortti = slug === "joulu" ? (await jouluKortit(iso)).kaksiTotta : slug === "luonto" || slug === "euroviisut" ? await kaksiTotta(paivaIndeksi(iso), slug) : null;
      return kortti && haastePromo(kortti);
    }
    case "kartta": {
      if (!kartta(slug)) return null;
      if (slug in KETJUT) return karttapeliPromo(slug as Karttapeli);
      if (slug === "mika-maa" || slug === "mika-maa-euroviisut") return mikaMaaPromo(iso, slug !== "mika-maa");
      const [oma] = slug === "saaniekka" || slug === "kelikamera" ? sopivat({ promot: [slug], pelit: { otsikko: "" } }) : [];
      return oma ? omaPromo(oma, { saaniekka: slug === "saaniekka" ? await saaniekkaNosto() : null, kelikamera: slug === "kelikamera" ? await kelikameraNosto(iso, false, true) : null }, iso) : null;
    }
  }
  return null;
}
