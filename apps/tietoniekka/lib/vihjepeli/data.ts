// MIKÄ MAA? — palvelimen kierros: päivän maa tai harjoitusmaa + tarkistetut vihjeet 1–3 (vihjepeli_vihjeet).
// RLS näyttää anonille vain tarkistettu = true -rivit, joten tarkistamaton vihje ei koskaan päädy peliin.
// Harjoitusmaa arvotaan vain maista, joilla on kaikki kolme tarkistettua vihjettä. Päivän maan arvonta ei
// riipu vihjeistä (toistosuojan historia pysyy samana). Ennen julkaisua puuttuvan päivän maan tilalle tulee valmis maa;
// julkaisun jälkeen kaikilla 99 arvottavalla maalla pitää olla vihjeet, muuten sivu näyttää virheen.

import { unstable_cache } from "next/cache";
import { getSupabase } from "../supabase";
import { harjoitusKohde, paivanKohde } from "./arvonta";
import { MAA_AIHE, MAA_JULKAISU, MAAT, maaTaysi } from "./aiheet/maa";
import { MM_MAANOSAT, type MaaKierros } from "./mikamaa";
import { EV_AIHE, EV_KOHTEET, EV_VIHJEET } from "./aiheet/euroviisut";
import { maaHaasteesta } from "../reittipeli/haaste";

type Rivi = { kohde: string; taso: number; teksti: string };

/** Vain paikallinen kehitys: MM_TESTIVIHJEET = polku tarkistamattomaan eräjsoniin ([{k, vihjeet:[{taso, teksti}]}]),
 *  jotta näkymää voi kokeilla ennen kuin vihjeet on hyväksytty. Tuotannossa ei koskaan käytössä. */
async function testivihjeet(): Promise<Record<string, [string, string, string]> | null> {
  const polku = process.env.NODE_ENV === "development" ? process.env.MM_TESTIVIHJEET : undefined;
  if (!polku) return null;
  const { readFile } = await import("node:fs/promises");
  const era = JSON.parse(await readFile(polku, "utf8")) as Array<{ k: string; vihjeet: Array<{ taso: number; teksti: string }> }>;
  return Object.fromEntries(era.map((m) => [m.k, [1, 2, 3].map((t) => m.vihjeet.find((h) => h.taso === t)?.teksti ?? "") as [string, string, string]]));
}

async function lataaVihjeet(): Promise<Record<string, [string, string, string]>> {
  const testi = await testivihjeet();
  if (testi) return testi;
  const sb = getSupabase();
  if (!sb) return {};
  const { data, error } = await sb
    .from("vihjepeli_vihjeet" as never)
    .select("kohde, taso, teksti")
    .eq("aihe", "maa")
    .lte("taso", 3);
  if (error) throw error;
  const kaikki: Record<string, string[]> = {};
  for (const r of (data ?? []) as Rivi[]) (kaikki[r.kohde] ??= [])[r.taso - 1] = r.teksti;
  const valmiit: Record<string, [string, string, string]> = {};
  for (const [k, v] of Object.entries(kaikki)) if (v[0] && v[1] && v[2]) valmiit[k] = [v[0], v[1], v[2]];
  return valmiit;
}

/** Kaikki tarkistetut vihjeet kerralla (≈ 300 riviä), välimuistissa 10 min. */
const vihjeet = unstable_cache(lataaVihjeet, ["vihjepeli-maa-vihjeet-v1"], { revalidate: 600 });

/** maanosa = vapaan pelin maanosa (vain harjoitusmaalle), ei = edellinen maa, jota ei arvota heti uudelleen (Karttapelit 2.4).
 *  Haastetunniste (?kohde=m1…, lib/reittipeli/haaste.ts) kertoo maan suoraan: sama maa, vaikka arvonta muuttuisi. Jos se on
 *  tämän päivän maa, pelataan päivän maata. pvm = jaetun päivän maan päivä (vain otsikkoon). */
export async function maaKierros(iso: string, siemen: string | null, valinta: { maanosa?: string | null; ei?: string | null; pvm?: string | null } = {}): Promise<MaaKierros | null> {
  let v: Awaited<ReturnType<typeof lataaVihjeet>>;
  try {
    v = await vihjeet();
  } catch {
    return null;
  }
  const kaikkiValmiit = MAAT.filter((m) => v[m.id]);
  const paivan = paivanKohde(MAA_AIHE, iso);
  const [, kk, pv] = iso.split("-").map(Number);
  const haaste = siemen ? maaHaasteesta(siemen) : null;
  if (haaste && v[haaste] && maaTaysi(haaste)) {
    const tanaan = haaste === paivan.id && (v[paivan.id] || iso >= MAA_JULKAISU);
    const pvm = valinta.pvm && /^\d{4}-\d{2}-\d{2}$/.test(valinta.pvm) && valinta.pvm < iso ? valinta.pvm.split("-").map(Number) : null;
    return {
      iso, paiva: `${pv}.${kk}.`, harjoitus: tanaan ? null : siemen, maanosa: tanaan ? null : MM_MAANOSAT.find((m) => m.tunnus === valinta.maanosa)?.tunnus ?? null, oikea: maaTaysi(haaste)!, vihjeet: v[haaste], kohteet: MAAT,
      haasteenPaiva: !tanaan && pvm ? `${pvm[2]}.${pvm[1]}.` : null,
    };
  }
  /* Vapaa peli maanosasta: vain sen maat; tyhjästä valikoimasta (tai jos vain edellinen maa jäisi) koko maailma. */
  const osa = siemen ? MM_MAANOSAT.find((m) => m.tunnus === valinta.maanosa) ?? null : null;
  const alueelta = (lista: typeof kaikkiValmiit) => (osa ? lista.filter((m) => osa.m.includes(maaTaysi(m.id)?.maanosa ?? "")) : lista);
  const ilmanEdellista = (lista: typeof kaikkiValmiit) => lista.filter((m) => m.id !== valinta.ei && m.id !== paivan.id);
  const osanValmiit = ilmanEdellista(alueelta(kaikkiValmiit));
  const valmiit = osanValmiit.length ? osanValmiit : ilmanEdellista(kaikkiValmiit).length ? ilmanEdellista(kaikkiValmiit) : kaikkiValmiit;
  const maanosa = osa && osanValmiit.length ? osa.tunnus : null;
  const harjoitusMaa = (s: string) => (valmiit.length ? harjoitusKohde({ ...MAA_AIHE, kohteet: valmiit }, iso, s, paivan.id) : null);
  // Ennen julkaisua (esikatselu) vihjeitä on vasta osalla maista: päivän maaksi käy silloin valmis maa päivän siemenellä.
  const kohde = siemen ? harjoitusMaa(siemen) : !v[paivan.id] && iso < MAA_JULKAISU ? harjoitusMaa(`esikatselu-${iso}`) : paivan;
  const oikea = kohde && maaTaysi(kohde.id);
  if (!oikea || !v[oikea.id]) return null;
  return { iso, paiva: `${pv}.${kk}.`, harjoitus: siemen, maanosa, oikea, vihjeet: v[oikea.id], kohteet: MAAT };
}

/** MIKÄ MAA? EUROVIISUT: päivän tai arvottu maa Euroviisu-vihjeillä (vihjeet tiedostossa, ks. aiheet/euroviisut.ts).
 *  Kohteet = Euroviisuihin osallistuneet maat (täydennyslista ja etäisyydet). */
export function euroviisuKierros(iso: string, siemen: string | null): MaaKierros | null {
  if (!Object.keys(EV_VIHJEET).length) return null;
  const paivan = paivanKohde(EV_AIHE, iso);
  const kohde = siemen ? harjoitusKohde(EV_AIHE, iso, siemen, paivan.id) : paivan;
  const oikea = kohde && maaTaysi(kohde.id);
  if (!oikea || !EV_VIHJEET[oikea.id]) return null;
  const [, kk, pv] = iso.split("-").map(Number);
  return { iso, paiva: `${pv}.${kk}.`, harjoitus: siemen, maanosa: null, oikea, vihjeet: EV_VIHJEET[oikea.id], kohteet: EV_KOHTEET };
}
