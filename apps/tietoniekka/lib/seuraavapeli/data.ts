// SEURAAVA PELI — mitä pelin tuloksessa on auki (brief 4.2–4.3), vain palvelimella. Jokainen peli = yksi rivi RYHMAT-listassa. Tehtävät
// lasketaan kerran tunnissa aihetta kohti ja jaetaan kaikille kävijöille; päivän maan kaltaiset uudet kierrokset arvotaan ilman
// kantakyselyä sivun omasta aineistosta.
import { unstable_cache } from "next/cache";
import { helsinginPaiva } from "@/lib/aika";
import { kelikameraKierros } from "@/lib/kelikamera/data";
import { jaa, type JatkoPeli } from "@/lib/suositukset/pelienJatko";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import type { ReittipeliAvain } from "@/lib/reittipeli/kuvat";
import { MAAT } from "@/lib/vihjepeli/aiheet/maa";
import { euroviisuRyhma, junaRyhma, kameraRyhma, karttaperhe, lukijaRyhma, mikaMaaRyhma, reittiRyhma, saaRyhma, vaaliRyhma } from "./karttapelit";
import { alyRyhmat } from "./alypelit";
import { haasteRyhmat } from "./henkilohaaste";
import { aikamatkaRyhma, kuvaRyhma, megaRyhma } from "./kysymyspelit";
import { jarjestaRyhma, kaksiTottaRyhma, kumpiRyhma, tuplaRyhma, yhdistaRyhma, type Hetki, type Muisti } from "./tietopelit";
import type { Ehdokas, Ryhma, SeuraavaData } from "./tyypit";

/** Vaihda, kun tehtävän muoto muuttuu. */
const VERSIO = "seuraava-1";
const TUNTI_S = 3600;

/** Juuri pelatun kierroksen asetukset: uusi kierros samoilla, sama tehtävä ei toistu. */
export type Kierros = { maanosa?: string | null; ei?: string | null; /** Reittipelin alue tai taso. */ alue?: string | null; /** Päivän kierroksen tunnus: Kartanlukijan ja Kelikameran päivä, Sääniekan vuoro. */ kierros?: string | null; /** Henkilöhaasteen henkilö, jonka peli juuri pelattiin. */ henkilo?: string | null };

const leima = () => { const d = new Date(); return d.toISOString().slice(0, 13).replace(/\D/g, ""); };

/** Tyhjää tai virhettä ei jätetä välimuistiin: aihe jää tältä kerralta pois. */
export const muisti = (h: Hetki): Muisti => async (avain, hae) => {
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
    case "kaksi-totta": return [await kaksiTottaRyhma(slug, h)];
    case "tupla": return [await tuplaRyhma(slug, h, m)];
    case "kuvavisa": return [await kuvaRyhma(slug === "vaakuna" ? "vaakunat" : slug, k.maanosa ?? null, h, m)];
    case "aanivisa": return [await kuvaRyhma(null, null, h, m, "linnut")];
    case "mega": return [await megaRyhma(slug, m)];
    case "jarjesta": return [await jarjestaRyhma(slug, h, m)];
  }
  switch (peli) {
    case "muu:paivan-kumpi": return [await kumpiRyhma("paivan", h, m)];
    case "muu:kahvisudoku": case "muu:kerrostalokyttaaja": case "muu:etsi-virhe": case "muu:loyda-yhteys": case "muu:joukko": case "muu:leffailta": case "muu:sanasokkelo": case "muu:sanaetsiva":
      return alyRyhmat(slug as AlyPeli, h, m, k.ei ?? null);
    case "muu:aikamatka": return [await aikamatkaRyhma(k.kierros ?? "")];
    case "muu:jarjesta-oma": return [...(k.henkilo ? await haasteRyhmat(k.henkilo) : []), await jarjestaRyhma(null, h, m)];
    case "kartta:mika-maa": return [await mikaMaaRyhma(h.iso, k)];
    case "kartta:mika-maa-euroviisut": return [euroviisuRyhma(h.iso, k)];
    case "kartta:kuntaliitos": case "kartta:rajanaapurit": case "kartta:osavaltiot": return [reittiRyhma(slug as ReittipeliAvain, k.alue ?? null)];
    case "kartta:junankuljettaja": return [junaRyhma(k.alue ?? null)];
    case "kartta:vaalipiiriketju": return [await vaaliRyhma(h.iso)];
    case "kartta:kartanlukija": return [lukijaRyhma(h.iso, k.kierros ?? null), ...await karttaperhe(slug, h.iso, m)];
    case "kartta:kelikamera": return [await kameraRyhma(h.iso, k.kierros ?? null), ...await karttaperhe(slug, h.iso, m)];
    case "kartta:saaniekka": return [await saaRyhma(k.kierros ?? null), ...await karttaperhe(slug, h.iso, m)];
  }
  return [];
}

export async function haeSeuraavat(peli: JatkoPeli, k: Kierros = {}): Promise<SeuraavaData | null> {
  const h = { iso: helsinginPaiva().iso, leima: leima() };
  const l = (await ryhmat(peli, k, h).catch((e) => { console.error(`Seuraava peli (${peli}):`, e); return []; })).filter((r) => r.ehdokkaat.length);
  if (!l.length) return null;
  const listat = new Set(l.flatMap((r) => r.ehdokkaat.flatMap(({ tehtava: t }) => t.laji === "arvaus" && t.lista ? t.lista : [])));
  const nimet: SeuraavaData["nimet"] = {
    ...(listat.has("maat") && { maat: MAAT.map(({ id, nimi, syn, taso }) => ({ id, nimi, syn, taso })) }),
    ...(listat.has("paikat") && { paikat: ((await kelikameraKierros(h.iso))?.paikat ?? []).map(({ id, nimi, taso }) => ({ id, nimi, taso })) }),
  };
  return { peli, ryhmat: l, nimet };
}
