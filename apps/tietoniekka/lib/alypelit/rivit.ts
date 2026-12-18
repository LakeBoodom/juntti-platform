// ÄLYPELIT — järjestyspelien sovitin vanhoihin Järjestä-pakkoihin (vain palvelimella).
// Yksi tietolähde: datapakat lib/jarjesta/pooli.ts:n haePool, henkilöpakat celebrities-taulusta samoin rajauksin kuin
// lib/ikajarjestys.ts (suomalaiset, ala, kirjailijoilla laji). Vanhojen pelien kierroksiin, tuloksiin tai osoitteisiin
// ei kosketa. Listat jaettuun välimuistiin tunniksi (Supabase-egress, Heikki 17.–18.12.2026).
import { unstable_cache } from "next/cache";
import { getSupabase } from "../supabase";
import { getSiteId } from "../queries";
import { ryhmaOf } from "../henkiloRyhmat";
import { henkiloKuva } from "../henkilokuvat";
import { haePakka, PAKAT } from "../jarjesta/pakat";
import { haePool } from "../jarjesta/pooli";
import { lyhytId } from "./jako";
import type { RiviAihe } from "./aiheet";
import type { RiviKohde } from "./tyypit";

const vuosiSekunneista = (s: number) => new Date(s * 1000).getUTCFullYear();

async function pakanKohteet(slug: string, tyyppi: RiviAihe["tyyppi"]): Promise<RiviKohde[]> {
  /* Myös kausipakat ja kytkimen takana olevat (Nostalgia, Euroviisut) ovat julkaistua dataa: haetaan PAKAT-listasta. */
  const p = haePakka(slug) ?? PAKAT.find((x) => x.slug === slug && x.julkaistu) ?? null;
  if (!p) return [];
  const pool = await haePool(p);
  return pool.map((k) => {
    /* Päivämääräattribuutit ovat epoch-sekunteja (pres_start, pm_start), vuosiattribuutit vuosia (esc_year). */
    const vuosi = tyyppi === "vuosi" ? (Math.abs(k.value) > 4000 ? vuosiSekunneista(k.value) : Math.round(k.value)) : null;
    const [nimi, kappale] = k.name.split(/:\s+/, 2);
    return {
      id: lyhytId(k.id),
      nimi: kappale ? nimi : k.name,
      tarkenne: kappale ?? null,
      arvo: vuosi ?? k.value,
      teksti: vuosi !== null ? String(vuosi) : k.valueLabel,
      kuva: henkiloKuva(k.image_url),
    };
  });
}

type Celeb = { id: string; name: string; ryhma: string | null; laji: string | null; image_url: string | null; birth_date: string; suomalainen: boolean | null };

async function henkiloKohteet(kategoria: string): Promise<RiviKohde[]> {
  const siteId = await getSiteId();
  const sb = getSupabase();
  if (!siteId || !sb) return [];
  const { data } = await sb
    .from("celebrities")
    .select("id, name, ryhma, laji, image_url, birth_date, suomalainen")
    .eq("site_id", siteId)
    .not("birth_date", "is", null)
    .not("name", "is", null);
  const ala = kategoria.startsWith("suomalaiset:") ? kategoria.slice("suomalaiset:".length) : null;
  return ((data ?? []) as unknown as Celeb[])
    .filter((r) => r.suomalainen && (!ala || (ryhmaOf(r.ryhma, null) === ala && (ala !== "kirjailijat" || r.laji === "kirjallisuus"))))
    /* Rivillä ei siluetteja: vain henkilöt, joilla on oma muotokuvakopio (sama sääntö kuin Järjestän henkilöriveillä). */
    .filter((r) => henkiloKuva(r.image_url))
    .map((r) => {
      const v = Number(r.birth_date.slice(0, 4));
      return { id: lyhytId(r.id), nimi: r.name, arvo: v, teksti: String(v), kuva: henkiloKuva(r.image_url) };
    });
}

async function lataa(avain: string, lahde: string, tyyppi: RiviAihe["tyyppi"]): Promise<RiviKohde[]> {
  void avain;
  return lahde.startsWith("henkilot:") ? henkiloKohteet(lahde.slice("henkilot:".length)) : pakanKohteet(lahde.slice("pakka:".length), tyyppi);
}

const valimuisti = unstable_cache(lataa, ["alypelit-rivikohteet-v2"], { revalidate: 3600 });

/** Aiheen kaikki kohteet (lyhyt pysyvä id, vuosi tai luku). Tyhjä lista, jos kanta ei vastaa. */
export async function aiheenKohteet(a: RiviAihe): Promise<RiviKohde[]> {
  const lahde = "pakka" in a.lahde ? `pakka:${a.lahde.pakka}` : `henkilot:${a.lahde.henkilot}`;
  try {
    return await valimuisti(a.avain, lahde, a.tyyppi);
  } catch {
    return lataa(a.avain, lahde, a.tyyppi);
  }
}
