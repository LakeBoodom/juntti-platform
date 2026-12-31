// JÄRJESTÄ — pakkojen kohteet ja rivin arvonta (vain palvelimella). Datapakat haePoolista, henkilöpakat celebrities-taulusta.
// Etsi virhe käyttää samoja kohteita (lib/alypelit/aiheet.ts). Listat jaettuun välimuistiin tunniksi (Supabase-egress).
import { unstable_cache } from "next/cache";
import { getSupabase } from "../supabase";
import { getSiteId } from "../queries";
import { ryhmaOf } from "../henkiloRyhmat";
import { henkiloKuva } from "../henkilokuvat";
import { lyhytId, rakennaRivi } from "../alypelit/jako";
import type { RiviKohde } from "../alypelit/tyypit";
import { haeIkaPakka } from "./hub";
import { loydaIdt } from "./lyhytRivi";
import { haePakka, PAKAT, type Pakka } from "./pakat";
import { haePool } from "./pooli";

const NAYTTONIMI: Record<string, string> = { "Lauri Kristian Relander": "L. K. Relander" };
/** "Sanni (laulaja)" → "Sanni": sulkutarkenne ei kuulu kysymykseen. */
const siisti = (n: string) => NAYTTONIMI[n] ?? n.replace(/\s*\([^)]*\)$/, "");
const vuosiSekunneista = (s: number) => new Date(s * 1000).getUTCFullYear();

/** Ikäpakoissa peräkkäisten korttien ikäero on vähintään viisi vuotta (Heikki 31.12.2026). */
const IKAERO: Pakka["vali"] = { tapa: "absoluuttinen", min: 5 };

/* Myös kausipakat ja kytkimen takana olevat (Nostalgia, Euroviisut) ovat julkaistua dataa. */
const pakka = (slug: string) => haePakka(slug) ?? PAKAT.find((x) => x.slug === slug && x.julkaistu) ?? null;

async function datakohteet(p: Pakka): Promise<RiviKohde[]> {
  const nouseva = p.direction === "asc";
  return (await haePool(p)).map((k) => {
    /* Nousevat pakat ovat vuosia. Päivämääräattribuutit ovat epoch-sekunteja (pres_start, pm_start), vuosiattribuutit vuosia. */
    const vuosi = nouseva ? (Math.abs(k.value) > 4000 ? vuosiSekunneista(k.value) : Math.round(k.value)) : null;
    /* "Esittäjä: Kappale" — vain ensimmäinen ": " erottaa (kappaleen nimessä voi olla kaksoispiste). */
    const i = k.name.indexOf(": ");
    return {
      id: lyhytId(k.id),
      nimi: siisti(i > 0 ? k.name.slice(0, i) : k.name),
      tarkenne: i > 0 ? k.name.slice(i + 2) : p.naytaRooli ? k.role || null : null,
      arvo: vuosi ?? -k.value,
      teksti: vuosi !== null ? String(vuosi) : k.valueLabel,
      kuva: henkiloKuva(k.image_url),
    };
  });
}

type Celeb = { id: string; name: string; ryhma: string | null; laji: string | null; image_url: string | null; birth_date: string; suomalainen: boolean | null };

/** "suomalaiset", "suomalaiset:<ala>" tai "kaikki" (jaetut rivit: myös ulkomaiset ja kuvattomat). */
async function henkilokohteet(kategoria: string): Promise<RiviKohde[]> {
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
    .filter((r) => kategoria === "kaikki" || (r.suomalainen && (!ala || (ryhmaOf(r.ryhma, null) === ala && (ala !== "kirjailijat" || r.laji === "kirjallisuus")))))
    /* Rivillä ei siluetteja: arvontaan vain henkilöt, joilla on oma muotokuvakopio. */
    .filter((r) => kategoria === "kaikki" || henkiloKuva(r.image_url))
    .map((r) => {
      const v = Number(r.birth_date.slice(0, 4));
      return { id: lyhytId(r.id), nimi: siisti(r.name), arvo: v, teksti: String(v), kuva: henkiloKuva(r.image_url), ...(r.suomalainen ? {} : { ulkomainen: true as const }) };
    });
}

async function lataa(lahde: string): Promise<RiviKohde[]> {
  if (lahde === "kaikki") return henkilokohteet(lahde);
  const ika = haeIkaPakka(lahde), p = pakka(lahde);
  return ika ? henkilokohteet(ika.kategoria) : p ? datakohteet(p) : [];
}
/* Tyhjää listaa ei tallenneta: hetken tietokantakatko sulkisi pakan tunniksi. Poikkeus ohittaa välimuistin, ja pakka haetaan suoraan. */
const valimuisti = unstable_cache(async (lahde: string) => {
  const kohteet = await lataa(lahde);
  if (!kohteet.length) throw new Error(`Järjestä: ei kohteita (${lahde})`);
  return kohteet;
}, ["jarjesta-kohteet-v1"], { revalidate: 3600 });

/** Pakan kaikki kohteet. Tyhjä lista, jos kanta ei vastaa. */
export async function pakanKohteet(slug: string): Promise<RiviKohde[]> {
  try {
    return await valimuisti(slug);
  } catch {
    return lataa(slug);
  }
}

/** Kuvat kaikille tai ei kenellekään: yksikin puuttuva → tekstikortit, ei koskaan siluettia. */
export const kuvatKaikille = (rivi: RiviKohde[]) => (rivi.every((k) => k.kuva) ? rivi : rivi.map((k) => ({ ...k, kuva: null })));

/** Kuuden kortin rivi esitysjärjestyksessä. `ohita` = edellisen rivin kortit, jos niitä ilman syntyy täysi rivi. */
export const arvoRivi = async (slug: string, siemen: string, ohita: string[] = []): Promise<RiviKohde[]> => riviKohteista(slug, await pakanKohteet(slug), siemen, ohita);

export function riviKohteista(slug: string, kohteet: RiviKohde[], siemen: string, ohita: string[] = []): RiviKohde[] {
  const vali = haeIkaPakka(slug) ? IKAERO : pakka(slug)?.vali;
  if (!vali) return [];
  /* Tunnisteen mukaan järjestettynä sama siemen antaa saman rivin, vaikka kanta palauttaisi rivit eri järjestyksessä. */
  const kaikki = kohteet.slice().sort((a, b) => (a.id < b.id ? -1 : 1));
  const muut = ohita.length ? kaikki.filter((k) => !ohita.includes(k.id)) : kaikki;
  return kuvatKaikille(rakennaRivi(muut, siemen, vali) ?? rakennaRivi(kaikki, siemen, vali) ?? rakennaRivi(kaikki, siemen) ?? []);
}

/** Päivän rivi promoihin: sama kaikille koko päivän. */
export const haePaivanRivi = (slug: string, iso: string) => arvoRivi(slug, paivanSiemen(slug, iso));
export const paivanSiemen = (slug: string, iso: string) => `${iso}:${slug}`;

/** Jaettu rivi: ?r= (viiden merkin lyhenteet) tai vanha ?kohteet= ja ?henkilot= (tunnisteet). Järjestys säilyy. */
export async function jaettuRivi(slug: string, { lyhenteet, idt }: { lyhenteet?: string[] | null; idt?: string[] }): Promise<RiviKohde[]> {
  if (!lyhenteet && !idt?.length) return [];
  const kohteet = await pakanKohteet(haeIkaPakka(slug) ? "kaikki" : slug);
  const kartta = new Map(kohteet.map((k) => [k.id, k]));
  const valitut = lyhenteet ? loydaIdt(lyhenteet, [...kartta.keys()]) : [...new Set(idt!.filter((x) => /^[0-9a-f-]{36}$/i.test(x)).map(lyhytId))].slice(0, 12);
  const rivi = valitut.flatMap((id) => kartta.get(id) ?? []);
  return rivi.length >= 3 ? kuvatKaikille(rivi) : [];
}
