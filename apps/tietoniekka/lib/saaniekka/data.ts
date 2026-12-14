// SÄÄNIEKKA — palvelin: havaintojen haku Ilmatieteen laitokselta (avoin WFS, CC BY 4.0), kierroksen muodostus ja tallennus.
//
// Kierros on muuttumaton, kun se on kerran tallennettu (saaniekka_kierrokset): kaikki pelaavat samat kysymykset samoilla
// lukemilla. Vercel cron (app/api/saaniekka/kierros) tekee kierroksen 20 minuuttia havainnosta, julkaisu klo 5.30 ja 18.30.
// Jos ajo on jäänyt väliin, sivu tekee puuttuvan kierroksen itse. Jos havaintoja ei saada, näytetään edellinen kierros.
// Ilman taulua (esikatselu ennen migraatiota) kierros lasketaan havainnoista ja pidetään Next-välimuistissa.

import { unstable_cache } from "next/cache";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  edellinen, havaintohetki, helsinginPvm, historiaksi, jarjestys, julkaisuhetki, lueHavainnot, lukema, muodosta, siirra, SN_SIVU, tunnus, uusinPvm,
  type Havainnot, type Historia, type Kierros, type Slotti,
} from "./saa";

export const snEsikatselu = () => process.env.VERCEL_ENV !== "production";
const VERSIO = 1;
const TAULU = "saaniekka_kierrokset";
/** Toiston estoon luettavat edelliset kierrokset (pisin jäähy saa.ts:ssä on 6). */
const HISTORIA = 6;

export function palveluAsiakas(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, avain = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && avain ? createClient(url, avain, { auth: { persistSession: false } }) : null;
}
function anonAsiakas(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, avain = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && avain ? createClient(url, avain, { auth: { persistSession: false } }) : null;
}

const aika = (ms: number) => new Date(ms).toISOString().replace(".000Z", "Z");

async function haeHavainnot(pvm: string, slotti: Slotti): Promise<Havainnot> {
  const t = havaintohetki(pvm, slotti);
  const q = new URLSearchParams({
    service: "WFS", version: "2.0.0", request: "getFeature", storedquery_id: "fmi::observations::weather::multipointcoverage",
    bbox: "19,59,32,71", starttime: aika(t), endtime: aika(t),
  });
  const r = await fetch(`https://opendata.fmi.fi/wfs?${q}`, { cache: "no-store", signal: AbortSignal.timeout(12_000) });
  if (!r.ok) throw new Error(`Ilmatieteen laitos ${r.status}`);
  return lueHavainnot(await r.text(), t);
}

type Rivi = { pvm: string; slotti: Slotti; tehtavat: Kierros["tehtavat"] };
const SARAKKEET = "pvm, slotti, tehtavat";
const kierrokseksi = (r: Rivi): Kierros => ({ pvm: r.pvm, slotti: r.slotti, havaittu: aika(havaintohetki(r.pvm, r.slotti)), tehtavat: r.tehtavat });

async function lueKierros(sb: SupabaseClient, pvm: string, slotti: Slotti): Promise<Kierros | null> {
  const { data, error } = await sb.from(TAULU).select(SARAKKEET).eq("pvm", pvm).eq("slotti", slotti).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? kierrokseksi(data as Rivi) : null;
}

/** Tekee ja tallentaa kierroksen. Samanaikainen toinen ajo ei korvaa ensimmäistä: lopuksi luetaan aina tallennettu rivi. */
export async function tallennaKierros(sb: SupabaseClient, pvm: string, slotti: Slotti): Promise<{ kierros: Kierros; uusi: boolean }> {
  const valmis = await lueKierros(sb, pvm, slotti);
  if (valmis) return { kierros: valmis, uusi: false };
  const { data, error } = await sb.from(TAULU).select(SARAKKEET).lt("havaittu", aika(havaintohetki(pvm, slotti))).order("havaittu", { ascending: false }).limit(HISTORIA);
  if (error) throw new Error(error.message);
  const k = muodosta(await haeHavainnot(pvm, slotti), pvm, slotti, ((data ?? []) as Rivi[]).map(historiaksi));
  const { error: e2 } = await sb.from(TAULU).upsert(
    { pvm, slotti, havaittu: k.havaittu, julkaistaan: aika(julkaisuhetki(pvm, slotti)), versio: VERSIO, tehtavat: k.tehtavat },
    { onConflict: "pvm,slotti", ignoreDuplicates: true },
  );
  if (e2) throw new Error(e2.message);
  return { kierros: (await lueKierros(sb, pvm, slotti)) ?? k, uusi: true };
}

/** Ilman taulua: edelliset kierrokset lasketaan samoin (kuusi taaksepäin), jotta toiston esto toimii myös esikatselussa. */
async function laske(pvm: string, slotti: Slotti): Promise<Kierros> {
  const ketju: Array<[string, Slotti]> = [[pvm, slotti]];
  while (ketju.length <= HISTORIA) ketju.push(edellinen(...ketju[ketju.length - 1]));
  const aineistot = await Promise.all(ketju.map(([p, s], i) => haeHavainnot(p, s).catch((e) => { if (i === 0) throw e; return null; })));
  let historia: Historia = [];
  let k: Kierros | null = null;
  for (let i = ketju.length - 1; i >= 0; i--) {
    const h = aineistot[i];
    if (!h) continue;
    try { k = muodosta(h, ...ketju[i], historia); } catch (e) { if (i === 0) throw e; continue; }
    historia = [historiaksi(k), ...historia];
  }
  return k!;
}
/* Virhettä ei tallenneta välimuistiin: unstable_cache ei säilytä heitettyä poikkeusta. */
const laskettu = unstable_cache(laske, ["saaniekka-laskettu-v1"], { revalidate: 86_400 });

async function lataa(pvm: string, slotti: Slotti): Promise<Kierros> {
  const anon = anonAsiakas();
  let taulu = true;
  if (anon) {
    const k = await lueKierros(anon, pvm, slotti).catch(() => { taulu = false; return null; });
    if (k) return k;
  }
  const palvelu = taulu ? palveluAsiakas() : null;
  if (palvelu) {
    try { return (await tallennaKierros(palvelu, pvm, slotti)).kierros; } catch { /* lasketaan ilman tallennusta */ }
  }
  return laskettu(pvm, slotti);
}
/* Tallennettu kierros ei muutu, joten tunnin välimuisti riittää; laskettu on muistissa oman avaimensa alla. */
const valimuisti = unstable_cache(lataa, ["saaniekka-kierros-v2"], { revalidate: 3600 });

/** Vuoron uusin julkaistu kierros; jos sitä ei saada, edellisen päivän sama vuoro. */
async function uusin(ms: number, slotti: Slotti): Promise<Kierros | null> {
  const pvm = uusinPvm(ms, slotti);
  for (const p of [pvm, siirra(pvm, -1)]) {
    try { return await valimuisti(p, slotti); } catch (e) { console.error(`saaniekka ${p} ${slotti}:`, e instanceof Error ? e.message : e); }
  }
  return null;
}

/** Aamun ja illan uusimmat kierrokset, uusin ensin. Tyhjä = havaintoja ei saatu. */
export async function saaniekkaKierrokset(ms = Date.now()): Promise<Kierros[]> {
  const k = await Promise.all([uusin(ms, "aamu"), uusin(ms, "ilta")]);
  return k.filter((x): x is Kierros => !!x).sort((a, b) => b.havaittu.localeCompare(a.havaittu));
}

/** Haastelinkin kierros. Vanha luetaan vain taulusta: osoitteesta ei voi tilata uusien kierrosten tekoa. */
export async function haasteKierros(pvm: string, slotti: Slotti, ms = Date.now()): Promise<Kierros | null> {
  const sb = anonAsiakas();
  if (!sb || julkaisuhetki(pvm, slotti) > ms) return null;
  return lueKierros(sb, pvm, slotti).catch(() => null);
}

/** Etusivun kortti: uusimman kierroksen ensimmäisen tehtävän kärkilukema ilman aseman nimeä. null = peliä ei voi nyt pelata. */
export async function saaniekkaNosto(ms = Date.now()): Promise<{ href: string; tunnus: string; lukema: string | null; kysymykset: string[] } | null> {
  const [k] = await saaniekkaKierrokset(ms);
  if (!k) return null;
  const t = k.tehtavat[0], kk = Number(helsinginPvm(ms).slice(5, 7));
  return {
    href: SN_SIVU, tunnus: tunnus(k), lukema: lukema(t.laji, jarjestys(t)[0].v),
    kysymykset: ["Missä oli kylmintä?", "Missä tuuli kovimmin?", kk >= 11 || kk <= 4 ? "Missä on eniten lunta?" : "Missä satoi eniten?"],
  };
}
