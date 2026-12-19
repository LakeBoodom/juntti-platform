// KAHVITAUKO 1.1 — painoksen haku palvelimella (pilotti, sopimus docs/KAHVITAUKO_TIETOMALLI.md §5).
// Julkinen sivu lukee AINA anon-avaimella: RLS näyttää vain hyväksytyt päivät, joiden pvm on tänään tai aiemmin (Suomen
// aikaa). Service role vain adminin allekirjoittamalla esikatseluavaimella (lib/kahvitauko/avain.ts), riippumatta
// ympäristöstä (preview-osoitteet ovat julkisia). Pelaajalle lähtevät vain pelin kentät: ei tilaa, tekijää, lukitusta,
// aihetta, ehdotuksia eikä tarkistuslokeja.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { helsinginPvm, lueKohdistus, onPvm, painosIlmestynyt, siirraPvm, type Kansi } from "@juntti/kahvitauko";
import { PAIKAN_NIMI } from "@/lib/tanaan/data";
import type { Kysymys, Seitsemas } from "@/lib/tanaan/tyypit";
import { visaHref } from "@/lib/visaHref";
import { alyHref, alyPeli, alypelitNakyvissa } from "@/lib/alypelit/pelit";
import { paivanTehtava } from "@/lib/alypelit/paiva";
import { nostoTeksti } from "@/lib/alypelit/nosto";
import { kelikameraKierros } from "@/lib/kelikamera/data";
import { KK_JULKAISU, KK_NIMI, KK_SIVU, onJulkaisupaiva } from "@/lib/kelikamera/kelikamera";
import type { Jatkolinkki, Lisapeli, Painos } from "./tyypit";

export const KAHVITAUKO_POLKU = "/kahvitauko";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const painosPolku = (pvm: string) => `${KAHVITAUKO_POLKU}/${pvm}`;

function asiakas(palvelu: boolean): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const avain = palvelu ? process.env.SUPABASE_SERVICE_ROLE_KEY : anon;
  if (!url || !avain) return null;
  return createClient(url, avain, { auth: { persistSession: false } });
}

/** Pilotin näkyvyyskytkin (anon, kahvitauko_julkinen_kytkin). Virhe tai puuttuva funktio = pois. */
export async function kytkinPaalla(): Promise<boolean> {
  try {
    const sb = asiakas(false);
    if (!sb) return false;
    const { data, error } = await sb.rpc("kahvitauko_julkinen_kytkin", { k: "nakyvyys" });
    return !error && data === true;
  } catch {
    return false;
  }
}

type Rivi = {
  nro: number; paikka: string; juonto: string | null; kysymys: string | null; vaihtoehdot: string[] | null; oikea: number | null;
  selitys: string | null; lahde_nimi: string | null; jatko: { teksti?: string; quiz_id?: string | null; url?: string | null } | null;
  teksti: unknown; kuva: string | null; kuva_alt: string | null; versio: number; peli: PeliJson;
  quiz_id: string | null; question_id: string | null;
};
type PeliJson = {
  muoto?: string; a?: { teksti: string; arvo: string }; b?: { teksti: string; arvo: string }; oikea?: number;
  kohteet?: Array<{ teksti: string; arvo: string; sija: number }>;
} | null;

const KYSYMYSKENTAT = "nro, paikka, juonto, kysymys, vaihtoehdot, oikea, selitys, lahde_nimi, jatko, teksti, kuva, kuva_alt, versio, peli, quiz_id, question_id";

function uutisteksti(t: unknown): Kysymys["teksti"] {
  const o = t as { ingressi?: unknown; kappaleet?: unknown } | null;
  if (!o || typeof o.ingressi !== "string" || !o.ingressi.trim() || !Array.isArray(o.kappaleet)) return null;
  const kappaleet = o.kappaleet.filter((x): x is string => typeof x === "string" && !!x.trim());
  return kappaleet.length ? { ingressi: o.ingressi, kappaleet } : null;
}

/** Kansi pelaajalle: vain näytettävät kentät (ei kuva_oikeus: krediitit /kuvien-lahteet-sivulla, UI-sääntö 6). */
function puhdasKansi(k: Kansi | null): Kansi | null {
  if (!k || !k.paajuttu || !Array.isArray(k.paajuttu.rivit)) return null;
  const kuva = (x: { kuva?: string | null; kuva_alt?: string | null }) =>
    x.kuva && /^\/[^/]/.test(x.kuva) ? { kuva: x.kuva, kuva_alt: x.kuva_alt ?? "" } : { kuva: null, kuva_alt: null };
  return {
    malli: k.malli,
    paajuttu: { karki: k.paajuttu.karki, rivit: k.paajuttu.rivit, tarra: k.paajuttu.tarra ?? null, ...kuva(k.paajuttu) },
    nauha: k.nauha ?? null,
    laatat: (k.laatat ?? []).map((t) => ({ otsikko: t.otsikko, alarivi: t.alarivi, koukku: t.koukku ?? null, ...kuva(t) })),
    myos: k.myos ?? null,
    kohdistus: k.kohdistus ?? null,
  };
}

/** Painos päivälle. esikatselu = allekirjoitettu avain tarkistettu kutsujassa (service role, myös luonnos ja tuleva).
 *  Muuten anon + varmistus koodissa: julkaistu ja pvm ≤ Helsingin tämä päivä. */
export async function haePainos(pvm: string, esikatselu = false): Promise<Painos | null> {
  if (!onPvm(pvm)) return null;
  if (!esikatselu && pvm > helsinginPvm()) return null;
  const sb = asiakas(esikatselu);
  if (!sb) return null;
  const [{ data: d, error: e1 }, { data: r, error: e2 }] = await Promise.all([
    sb.from("paivan_visa_paivat").select("pvm, tila, juhla, kansi, loppi").eq("pvm", pvm).maybeSingle(),
    sb.from("paivan_visa_kysymykset").select(KYSYMYSKENTAT).eq("pvm", pvm).order("nro"),
  ]);
  if (e1 || e2 || !d) return null;
  const paiva = d as { pvm: string; tila: string; juhla: string | null; kansi: Kansi | null; loppi: string[] | null };
  if (paiva.tila !== "julkaistu" && !esikatselu) return null;
  const rivit = (r ?? []) as Rivi[];
  if (rivit.length !== 7) return null;

  // Jatkovisat: vain julkaistut (quiz_id → /visa/<slug>).
  const visaIdt = [...new Set(rivit.map((x) => x.jatko?.quiz_id).filter((x): x is string => !!x))];
  const visat = new Map<string, string>();
  if (visaIdt.length) {
    const { data: q } = await sb.from("quizzes").select("id, slug, custom_slug, game_mode, status").in("id", visaIdt);
    for (const v of (q ?? []) as Array<{ id: string; slug: string | null; custom_slug: string | null; game_mode: string | null; status: string }>) {
      if (v.status === "published" && (v.slug || v.custom_slug)) visat.set(v.id, visaHref(v));
    }
  }
  /* Lainatut kysymykset (paivan_visa_kysymykset.quiz_id + question_id): jatkovisa saa ?ohita=<id.id>, jolloin
     GameClient jättää ne pois ennen ensimmäistä kysymystä, eikä pelaaja saa samaa kysymystä kahdesti. */
  const lainatut = new Map<string, string[]>();
  for (const x of rivit) {
    if (!x.quiz_id || !x.question_id || !UUID.test(x.question_id)) continue;
    lainatut.set(x.quiz_id, [...(lainatut.get(x.quiz_id) ?? []), x.question_id]);
  }
  const visaanOhitus = (quizId: string, href: string) => {
    const ohita = lainatut.get(quizId);
    return ohita?.length ? `${href}${href.includes("?") ? "&" : "?"}ohita=${ohita.join(".")}` : href;
  };
  const jatkoHref = (j: Rivi["jatko"]) => {
    if (j?.quiz_id) { const h = visat.get(j.quiz_id); return h ? visaanOhitus(j.quiz_id, h) : null; }
    return j?.url && /^\/[^/]/.test(j.url) && !j.url.startsWith(KAHVITAUKO_POLKU) ? j.url : null;
  };

  const kysymykset: Kysymys[] = [];
  let seitsemas: Seitsemas | null = null;
  for (const x of rivit) {
    if (x.nro === 7) {
      const p = x.peli;
      if (p?.muoto === "kumpi" && p.a && p.b && (p.oikea === 0 || p.oikea === 1)) {
        seitsemas = { nro: 7, kicker: "Kumpi?", juonto: x.juonto ?? "", versio: x.versio, peli: { muoto: "kumpi", kysymys: x.kysymys ?? "", a: p.a, b: p.b, oikea: p.oikea } };
      } else if (p?.muoto === "jarjesta" && p.kohteet?.length === 4) {
        seitsemas = { nro: 7, kicker: "Järjestä", juonto: x.juonto ?? "", versio: x.versio, peli: { muoto: "jarjesta", saanto: x.kysymys ?? "", kohteet: p.kohteet } };
      }
      continue;
    }
    if (!x.juonto || !x.kysymys || !x.selitys || x.oikea == null || x.vaihtoehdot?.length !== 4) return null;
    kysymykset.push({
      nro: x.nro,
      kicker: PAIKAN_NIMI[x.paikka] ?? x.paikka,
      juonto: x.juonto,
      kysymys: x.kysymys,
      vaihtoehdot: x.vaihtoehdot as Kysymys["vaihtoehdot"],
      oikea: x.oikea,
      selitys: x.selitys,
      lahde: x.lahde_nimi,
      jatko: null,
      teksti: uutisteksti(x.teksti),
      kuva: x.kuva && /^\/[^/]/.test(x.kuva) ? x.kuva : null,
      kuvaAlt: x.kuva_alt,
      versio: x.versio,
    });
  }
  if (!seitsemas || kysymykset.length !== 6 || kysymykset.some((k, i) => k.nro !== i + 1)) return null;

  // Lisää päivän aiheista: jatko-kentät numerojärjestyksessä, saman kohteen toistot ja eri osoitteet pois.
  const jatkot: Jatkolinkki[] = [];
  for (const x of rivit) {
    const href = jatkoHref(x.jatko);
    const teksti = x.jatko?.teksti?.trim();
    if (!href || !teksti) continue;
    const avain = x.jatko?.quiz_id ?? href;
    if (jatkot.some((j) => j.avain === avain || j.href === href)) continue;
    jatkot.push({ teksti, href, avain, quizId: x.jatko?.quiz_id ?? null });
  }

  const kansi = puhdasKansi(paiva.kansi);
  return {
    pvm: paiva.pvm,
    juhla: paiva.juhla,
    kansi,
    kohdistus: kansi ? lueKohdistus(kansi) : null,
    kysymykset,
    seitsemas,
    loppi: paiva.loppi ?? [],
    jatkot,
    esikatselu,
    luonnos: paiva.tila !== "julkaistu",
  };
}

/** /kahvitauko: tämän päivän painos klo 06.15 alkaen (painosIlmestynyt), sitä ennen eilinen. Jos painosta ei ole,
 *  viimeisin hyväksytty painos omalla päivämäärällään ja varapainoksen kirjaus (kerran päivässä, kanta estää tuplat). */
export async function nykyinenPainos(nyt: Date = new Date()): Promise<{ painos: Painos; tanaan: string; vara: boolean } | null> {
  const tanaan = helsinginPvm(nyt);
  const ilmestynyt = painosIlmestynyt(nyt);
  const tavoite = ilmestynyt ? tanaan : siirraPvm(tanaan, -1);
  const sb = asiakas(false);
  if (!sb) return null;
  const { data, error } = await sb.from("paivan_visa_paivat").select("pvm").eq("tila", "julkaistu").lte("pvm", tavoite)
    .order("pvm", { ascending: false }).limit(5);
  if (error) return null;
  for (const { pvm } of (data ?? []) as Array<{ pvm: string }>) {
    const painos = await haePainos(pvm);
    if (!painos) continue;
    const vara = painos.pvm !== tavoite;
    if (vara && ilmestynyt) {
      try { await sb.rpc("kahvitauko_kirjaa_varapainos", { p: tanaan, naytetty: painos.pvm }); } catch { /* best-effort */ }
    }
    return { painos, tanaan, vara };
  }
  return null;
}

/** "Jatka kahvitaukoa": yksi taitopeli (Älypelit: Sanasokkelo, päivän tehtävä) ja Kelikamera uuden kierroksen päivänä.
 *  Puuttuva integraatio = paikka piilossa. Ei proton sääarvoja. */
export async function lisapelit(tanaan: string): Promise<Lisapeli[]> {
  const out: Lisapeli[] = [];
  if (tanaan >= KK_JULKAISU && onJulkaisupaiva(tanaan)) {
    const k = await kelikameraKierros(tanaan).catch(() => null);
    if (k && k.iso === tanaan) {
      out.push({
        id: "kelikamera", merkki: `Karttapelit · ${KK_NIMI}`, otsikko: "Missä kamera on?", teksti: `Uusi kelikamera ${k.paiva}`,
        href: KK_SIVU, cta: "Arvaa paikka", kuva: k.kuva.rivi, tila: { tyyppi: "kelikamera", iso: k.iso },
      });
    }
  }
  if (alypelitNakyvissa()) {
    const t = await paivanTehtava("sanasokkelo", tanaan).catch(() => null);
    if (t) {
      const n = nostoTeksti(t);
      const p = alyPeli("sanasokkelo");
      out.push({
        id: "alypeli", merkki: `Älypelit · ${n.merkki}`, otsikko: n.otsikko, teksti: n.kysymys,
        href: alyHref("sanasokkelo", { pv: tanaan, l: "kokoelma:kahvitauko", paluu: `kahvitauko-${tanaan}` }), cta: p.cta, kuva: null,
        tila: { tyyppi: "alypassi", peli: "sanasokkelo", paiva: tanaan },
      });
    }
  }
  return out;
}
