// KELIKAMERA — palvelimen kierros: päivän rivi (kelikamera_paivat), kohde, tarkistetut vihjeet, vaakuna ja kaupunkisivu.
// RLS näyttää anonille vain kuluvan ja menneet päivät sekä tarkistetut vihjeet, joten huomisen kamera ei vuoda.
// Esikatselussa (?pvm=) luetaan palvelinroolilla, jotta tulevia päiviä voi testata etukäteen.

import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import aineisto from "./kunnat.json";
import { arkistonAlku, KK_ARKISTO, KK_SIVU, kylttipaikat, type KkArkistoPaiva, type KkKierros, type KkKylttikohde, type KkPaikka } from "./kelikamera";

type KuntaRivi = { k: string; n: string; m: string; lat: number; lon: number };
const KUNNAT = (aineisto as { kunnat: KuntaRivi[] }).kunnat;
const kunta = (nimi: string) => KUNNAT.find((x) => x.n === nimi) ?? null;

export const kkEsikatselu = () => process.env.VERCEL_ENV !== "production";

/** Anon-asiakas, tai esikatselussa palvelinrooli (tulevat päivät ja tarkistamattomat vihjeet testattaviksi). */
function asiakas(laaja: boolean) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const palvelu = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon) return null;
  return createClient(url, laaja && kkEsikatselu() && palvelu ? palvelu : anon, { auth: { persistSession: false } });
}

export const kuvaOsoite = (polku: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/kelikamera/${polku}`;

type Kohderivi = { kohde: string; asema: string; ryhma: "A" | "B"; vastaus_kunta: string; hyvaksytyt: string[]; kuvaus: string | null; paikka: string | null; lat: number; lon: number };
type Paivarivi = { pvm: string; kohde: string; teema: string | null; kuva_polku: string | null; kuvattu: string | null; kuvakulma: string | null };

/** Hakulista: kaikki kunnat + kaikkien kohteiden lisänimet, jotka eivät ole itse kuntia. Ahvenanmaa vain Eckerön päivänä. */
function paikat(kohteet: Pick<Kohderivi, "kohde" | "vastaus_kunta" | "hyvaksytyt">[], tamaKohde: string): KkPaikka[] {
  const out: KkPaikka[] = KUNNAT.map((x) => ({ id: x.n, nimi: x.n, taso: "A", kunta: x.n, lat: x.lat, lon: x.lon }));
  const nimet = new Set(out.map((p) => p.nimi));
  for (const k of kohteet) {
    const kk = kunta(k.vastaus_kunta);
    if (!kk) continue;
    for (const h of k.hyvaksytyt) {
      if (nimet.has(h)) continue;
      if (h === "Ahvenanmaa" && k.kohde !== tamaKohde) continue;
      nimet.add(h);
      out.push({ id: h, nimi: h, taso: "A", kunta: kk.n, lat: kk.lat, lon: kk.lon });
    }
  }
  return out.sort((a, b) => a.nimi.localeCompare(b.nimi, "fi"));
}

const TIE: Record<string, string> = { vt: "valtatie", kt: "kantatie", st: "seututie", yt: "yhdystie" };
/** "vt21_Enontekiö_Kilpisjärvi" → "valtatie 21". Kameranimi näytetään vasta tuloksessa. */
export function tieNimesta(nimi: string | null | undefined): string | null {
  const m = nimi?.match(/^(vt|kt|st|yt)(\d+)_/);
  return m ? `${TIE[m[1]]} ${m[2]}` : null;
}

/** Uusin kamera, joka on julkaistu viimeistään päivänä iso ja jolla on kuva (tahti ti ja to, joten muina päivinä edellinen). */
async function lataa(iso: string, laaja: boolean): Promise<KkKierros | null> {
  const sb = asiakas(laaja);
  if (!sb) return null;
  const { data: p, error: e1 } = await sb.from("kelikamera_paivat").select("pvm, kohde, teema, kuva_polku, kuvattu, kuvakulma").lte("pvm", iso).not("kuva_polku", "is", null).order("pvm", { ascending: false }).limit(1).maybeSingle();
  if (e1) throw e1;
  const paiva = p as Paivarivi | null;
  if (!paiva?.kuva_polku) return null;
  const [{ data: kohteet, error: e2 }, { data: vihjeet, error: e3 }] = await Promise.all([
    sb.from("kelikamera_kohteet").select("kohde, asema, ryhma, vastaus_kunta, hyvaksytyt, kuvaus, paikka, lat, lon"),
    sb.from("vihjepeli_vihjeet").select("taso, teksti, otsikko, nappiotsikko").eq("aihe", "kelikamera").eq("kohde", paiva.kohde).lte("taso", 3),
  ]);
  if (e2) throw e2;
  if (e3) throw e3;
  const kaikki = (kohteet ?? []) as Kohderivi[];
  const kohde = kaikki.find((k) => k.kohde === paiva.kohde);
  const kk = kohde && kunta(kohde.vastaus_kunta);
  const v = [1, 2, 3].map((t) => {
    const r = (vihjeet as { taso: number; teksti: string; otsikko: string | null; nappiotsikko: string | null }[] | null)?.find((x) => x.taso === t);
    /* Kelikamera 1.6 (Heikki 17.12.2026): napin otsikko kertoo, millaista tietoa vihje antaa (nappiotsikko, varalla otsikko).
       Tievihjeen oletus on "Tien numero"; nappiotsikko korvaa sen, jos vihje ei kerro tienumeroa (Vekaransalmi: Silta). */
    return r ? { teksti: r.teksti, aihe: t === 1 ? r.nappiotsikko ?? "Tien numero" : r.nappiotsikko ?? r.otsikko } : null;
  });
  if (!kohde || !kk || !v[0] || !v[1] || !v[2]) return null;
  const [{ data: vk }, { data: kp }, asema] = await Promise.all([
    sb.from("kunnat").select("vaakuna_url").eq("name_fi", kk.n).maybeSingle(),
    sb.from("kaupungit").select("slug, elatiivi, kaupunkivisa_quiz_id").eq("nimi", kk.n).eq("julkaistu", true).maybeSingle(),
    asemanNimi(kohde.asema),
  ]);
  const kpr = kp as { slug: string; elatiivi: string | null; kaupunkivisa_quiz_id: string | null } | null;
  /* Kaupunkivisa tulosnäkymän napiksi vain, kun se on julkaistu (Kelikamera 1.6). */
  const { data: kv } = kpr?.kaupunkivisa_quiz_id
    ? await sb.from("quizzes").select("slug").eq("id", kpr.kaupunkivisa_quiz_id).eq("status", "published").maybeSingle()
    : { data: null };
  const [, kuu, pv] = paiva.pvm.split("-").map(Number);
  return {
    iso: paiva.pvm,
    paiva: `${pv}.${kuu}.`,
    kohde: kohde.kohde,
    ryhma: kohde.ryhma,
    teema: paiva.teema,
    oikea: {
      kunta: kk.n,
      paikka: kohde.paikka && kohde.paikka !== kk.n ? kohde.paikka : null,
      maakunta: kk.m,
      lat: Number(kohde.lat),
      lon: Number(kohde.lon),
      kuvaus: kohde.kuvaus && !kohde.kuvaus.startsWith(`${kohde.vastaus_kunta}, `) ? kohde.kuvaus : null,
      vaakuna: (vk as { vaakuna_url: string | null } | null)?.vaakuna_url ?? null,
      kaupunki: kpr ? { href: `/kaupunki/${kpr.slug}`, elatiivi: kpr.elatiivi ?? kk.n } : null,
      kaupunkivisa: (kv as { slug: string } | null)?.slug ? { href: `/visa/${(kv as { slug: string }).slug}`, nimi: kk.n } : null,
      tie: tieNimesta(asema),
    },
    hyvaksytyt: kohde.hyvaksytyt,
    vihjeet: [v[0], v[1], v[2]],
    kuva: { src: kuvaOsoite(paiva.kuva_polku), rivi: kuvaOsoite(paiva.kuva_polku.replace(/\.jpg$/, "-rivi.jpg")), leveys: 1280, korkeus: 673, kuvattu: paiva.kuvattu },
    paikat: paikat(kaikki, kohde.kohde),
  };
}

/** Kameran nimi Digitrafficin asemalistasta (tienumero tulosnäkymään). Virhe ei estä peliä. */
async function asemanNimi(asema: string): Promise<string | null> {
  try {
    const r = await fetch(`https://tie.digitraffic.fi/api/weathercam/v1/stations/${asema}`, {
      headers: { "Digitraffic-User": "Tietoniekka/1.0", "Accept-Encoding": "gzip" },
      next: { revalidate: 86400 },
    });
    if (!r.ok) return null;
    return ((await r.json()) as { properties?: { name?: string } }).properties?.name ?? null;
  } catch {
    return null;
  }
}

const valimuisti = unstable_cache((iso: string) => lataa(iso, false), ["kelikamera-kierros-v6"], { revalidate: 300 });

/** Päivän iso uusin kierros. esikatselu = ?pvm= esikatselussa (palvelinrooli, ei välimuistia). */
export async function kelikameraKierros(iso: string, esikatselu = false): Promise<KkKierros | null> {
  try {
    return esikatselu && kkEsikatselu() ? await lataa(iso, true) : await valimuisti(iso);
  } catch {
    return null;
  }
}

async function lataaArkisto(tanaan: string, laaja: boolean): Promise<KkArkistoPaiva[]> {
  const sb = asiakas(laaja);
  if (!sb) return [];
  const { data: p, error: e1 } = await sb.from("kelikamera_paivat").select("pvm, kohde, kuva_polku")
    .gte("pvm", arkistonAlku(tanaan)).lte("pvm", tanaan).not("kuva_polku", "is", null).order("pvm", { ascending: false });
  if (e1) throw e1;
  const paivat = (p ?? []) as { pvm: string; kohde: string; kuva_polku: string }[];
  const { data: k, error: e2 } = await sb.from("kelikamera_kohteet").select("kohde, vastaus_kunta, paikka").in("kohde", paivat.map((x) => x.kohde));
  if (e2) throw e2;
  const nimet = new Map(((k ?? []) as Pick<Kohderivi, "kohde" | "vastaus_kunta" | "paikka">[]).map((x) => [x.kohde, x.paikka ?? x.vastaus_kunta]));
  const uusin = paivat[0]?.pvm;
  return paivat.flatMap((x) => {
    const nimi = nimet.get(x.kohde);
    if (!nimi) return [];
    const [, kuu, pv] = x.pvm.split("-").map(Number);
    return [{
      iso: x.pvm, paiva: `${pv}.${kuu}.`, uusin: x.pvm === uusin, kohde: x.kohde, nimi,
      href: x.pvm === uusin ? KK_SIVU : `${KK_SIVU}?pvm=${x.pvm}`,
      kuva: kuvaOsoite(x.kuva_polku.replace(/\.jpg$/, "-rivi.jpg")),
    }];
  });
}

const arkistoMuisti = unstable_cache((tanaan: string) => lataaArkisto(tanaan, false), ["kelikamera-arkisto-v2"], { revalidate: 300 });

/** Uusin kamera + kahdeksan edellistä, uusin ensin. Tyhjä ennen 31.12.2026. esikatselu = ?nyt= / ?pvm= (palvelinrooli, tulevat päivät). */
export async function kelikameraArkisto(tanaan: string, esikatselu = false): Promise<KkArkistoPaiva[]> {
  if (tanaan < KK_ARKISTO) return [];
  try {
    if (!(esikatselu && kkEsikatselu())) return await arkistoMuisti(tanaan);
    return (await lataaArkisto(tanaan, true)).map((x) => ({ ...x, href: `${KK_SIVU}?nyt=${tanaan}${x.uusin ? "" : `&pvm=${x.iso}`}` }));
  } catch {
    return [];
  }
}

/** Supabasen kuvamuunnos (leveys px) etusivun nostolle; alkuperäinen 1280 px on 135 kt. */
const muunnettu = (src: string, w: number) =>
  `${src.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/")}?width=${w}&quality=72`;

/** muutPaikat = bannerin kaksi muuta kylttiä; oikea paikka ei ole mukana missään muodossa. */
export type KkNosto = { href: string; src: string; srcSet: string; muutPaikat: [string, string] | null };

async function lataaKyltit(kohde: string, iso: string): Promise<[string, string] | null> {
  const { data, error } = (await asiakas(false)?.from("kelikamera_kohteet").select("kohde, vastaus_kunta, hyvaksytyt").or(`aktiivinen.eq.true,kohde.eq.${kohde}`)) ?? {};
  if (error) throw error;
  const kohteet = (data ?? []) as KkKylttikohde[];
  const oikea = kohteet.find((k) => k.kohde === kohde);
  return oikea ? kylttipaikat(kohteet, oikea, iso) : null;
}
const kylttimuisti = unstable_cache(lataaKyltit, ["kelikamera-kyltit-v1"], { revalidate: 86_400 });

/** Etusivun Päivän pelit -nosto (Heikki 12.12.2026): päivän oikea kamerakuva. Vain julkaisupäivän omalla kuvalla;
 *  null = ei kuvaa → paikalla Mikä maa? (lib/paivanPaikka.ts). uusin = myös kuvattomana päivänä uusin kierros
 *  (tilapäinen joka päivän nosto, kelikameraJokaPaiva). esikatselu = ?kk= esikatselussa (palvelinrooli, tulevat päivät). */
export async function kelikameraNosto(iso: string, esikatselu = false, uusin = false): Promise<KkNosto | null> {
  const k = await kelikameraKierros(iso, esikatselu);
  if (!k || (k.iso !== iso && !uusin)) return null;
  const href = esikatselu && kkEsikatselu() ? `/peli/kelikamera?pvm=${k.iso}` : "/peli/kelikamera";
  const muutPaikat = await kylttimuisti(k.kohde, k.iso).catch(() => null);
  return { href, muutPaikat, src: muunnettu(k.kuva.src, 800), srcSet: `${muunnettu(k.kuva.src, 480)} 480w, ${muunnettu(k.kuva.src, 800)} 800w, ${k.kuva.src} 1280w` };
}
