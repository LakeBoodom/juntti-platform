// SEURAAVA PELI — mitä pelin tuloksessa on auki (brief 4.2–4.3), vain palvelimella. Jokainen peli = yksi rivi RYHMAT-listassa. Tehtävät
// lasketaan kerran tunnissa aihetta kohti ja jaetaan kaikille kävijöille; päivän maan kaltaiset uudet kierrokset arvotaan ilman
// kantakyselyä sivun omasta aineistosta.
import { unstable_cache } from "next/cache";
import { helsinginPaiva } from "@/lib/aika";
import { jaa, type JatkoPeli } from "@/lib/suositukset/pelienJatko";
import { MAAT } from "@/lib/vihjepeli/aiheet/maa";
import { mikaMaaRyhma, euroviisuRyhma } from "./karttapelit";
import { jarjestaRyhma, kumpiRyhma, yhdistaRyhma, type Hetki, type Muisti } from "./tietopelit";
import type { Ehdokas, Ryhma, SeuraavaData } from "./tyypit";

/** Vaihda, kun tehtävän muoto muuttuu. */
const VERSIO = "seuraava-1";
const TUNTI_S = 3600;

/** Juuri pelatun kierroksen asetukset: uusi kierros samoilla, sama tehtävä ei toistu. */
export type Kierros = { maanosa?: string | null; ei?: string | null };

const leima = () => { const d = new Date(); return d.toISOString().slice(0, 13).replace(/\D/g, ""); };

/** Tyhjää tai virhettä ei jätetä välimuistiin: aihe jää tältä kerralta pois. */
const muisti = (h: Hetki): Muisti => async (avain, hae) => {
  try {
    return await unstable_cache(async () => { const e = await hae(); if (!e) throw new Error(`tyhjä ${avain}`); return e as Ehdokas; }, [VERSIO, avain, h.leima], { revalidate: TUNTI_S })();
  } catch {
    return null;
  }
};

async function ryhmat(peli: JatkoPeli, k: Kierros, h: Hetki): Promise<Ryhma[]> {
  const [laji, slug] = jaa(peli), m = muisti(h);
  switch (laji) {
    case "kumpi": return [await kumpiRyhma(slug, h, m)];
    case "yhdista": return [await yhdistaRyhma(slug, h, m)];
    case "jarjesta": return [await jarjestaRyhma(slug, h, m)];
  }
  switch (peli) {
    case "muu:paivan-kumpi": return [await kumpiRyhma("paivan", h, m)];
    case "muu:jarjesta-oma": return [await jarjestaRyhma(null, h, m)];
    case "kartta:mika-maa": return [await mikaMaaRyhma(h.iso, k)];
    case "kartta:mika-maa-euroviisut": return [euroviisuRyhma(h.iso, k)];
  }
  return [];
}

export async function haeSeuraavat(peli: JatkoPeli, k: Kierros = {}): Promise<SeuraavaData | null> {
  const h = { iso: helsinginPaiva().iso, leima: leima() };
  const l = (await ryhmat(peli, k, h).catch((e) => { console.error(`Seuraava peli (${peli}):`, e); return []; })).filter((r) => r.ehdokkaat.length);
  const maat = l.some((r) => r.muoto === "mika-maa");
  return l.length ? { peli, ryhmat: l, ...(maat && { nimet: MAAT.map(({ id, nimi, syn, taso }) => ({ id, nimi, syn, taso })) }) } : null;
}
