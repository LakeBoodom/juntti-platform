// KAHVITAUKO 1.1 — adminin Kahvitauko-näkymän datan kokoaja (vain palvelin; service role).
// Sopimus: docs/KAHVITAUKO_TIETOMALLI.md. Näkymä lukee 2.0:n päivät ja pilotin taulut; kirjoitukset ovat actions.ts:ssä.
import { createHmac } from "node:crypto";
import { getSupabaseAdmin } from "@juntti/db";
import {
  HINNASTO, KATTO, KYTKIMET, kohdistuksenVirheet, lueKohdistus,
  type Ajo, type Kansi, type Kytkin, type Lahde, type TapahtumanTyyppi, type Yhdistelma,
} from "@juntti/kahvitauko";
import { helsinkiTanaan, lisaaPaivia, TIETONIEKKA_URL } from "@/lib/paivan-visa";
import type { Kysymys } from "@/lib/paivan-visa-2-yhteiset";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = () => getSupabaseAdmin() as any;

/** Pilotin ensimmäinen päivä (sama kuin toimituksen PILOTIN_ALKU). */
export const PILOTIN_ALKU = "2026-12-24";
export const PILOTIN_LOPPU = "2027-01-06";

// ── Esikatselu ───────────────────────────────────────────────────────────────────────────────────────────────────────

/** Luonnoksen esikatseluavain. Sama kaava pelaajan sivulla (apps/tietoniekka): älä muuta. */
export function kahvitaukoAvain(pvm: string): string | null {
  const salaisuus = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!salaisuus) return null;
  return createHmac("sha256", salaisuus).update(`kahvitauko:${pvm}`).digest("hex").slice(0, 32);
}

/** Tietoniekan osoite: haaraesikatselussa saman haaran tietoniekka (kuten 2.0:n kansiUrl), muuten tietoniekan osoite.
 *  Adminin NEXT_PUBLIC_SITE_URL on tuotannossa juntti.com, joten sitä käytetään vain, kun brändi on tietoniekka. */
function tietoniekkaPohja(): string {
  // Vercel lyhentää yli 63 merkin haaraosoitteet tiivisteellä, jota ei voi laskea itse. Silloin osoite annetaan
  // haarakohtaisena ympäristömuuttujana (Vercel → juntti-admin → Preview, haara rajattu).
  const pohja = process.env.KAHVITAUKO_ESIKATSELU_POHJA;
  if (pohja) return pohja.replace(/\/$/, "");
  const haara = process.env.VERCEL_GIT_COMMIT_REF;
  if (process.env.VERCEL_ENV === "preview" && haara && haara !== "main") {
    return `https://tietoniekka-git-${haara.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-lakeboodoms-projects.vercel.app`;
  }
  if (process.env.NEXT_PUBLIC_TIETONIEKKA_URL) return TIETONIEKKA_URL;
  if (process.env.NEXT_PUBLIC_BRAND_KEY === "tietoniekka" && process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  return TIETONIEKKA_URL;
}

export function esikatseluUrl(pvm: string): string | null {
  const avain = kahvitaukoAvain(pvm);
  return avain ? `${tietoniekkaPohja()}/kahvitauko/${pvm}?esikatselu=${avain}` : null;
}

// ── Tyypit ───────────────────────────────────────────────────────────────────────────────────────────────────────────

export type KytkinRivi = { avain: Kytkin; paalla: boolean; muutettu_at: string; muuttaja: string | null };

export type ValmiusKysymys = Pick<Kysymys, "nro" | "paikka" | "aihe" | "kysymys" | "tila"> & { lukittu: boolean };

export type ValmiusPaiva = {
  pvm: string;
  olemassa: boolean;
  tila: "luonnos" | "julkaistu" | null;
  tarkistettu: number;
  korvaukset_estetty: boolean;
  painos: string | null;
  malli: Kansi["malli"] | null;
  kohdistus: { tila: "ok" | "ei" | "virhe"; teksti: string };
  kysymykset: ValmiusKysymys[];
  /** Kannan julkaisukelpoisuus (pv_paivan_virheet). Tyhjä = voidaan hyväksyä. */
  estot: string[];
  esikatselu: string | null;
};

export type EhdotusRivi = {
  id: string;
  ajo_id: string | null;
  pvm: string;
  nro: 1 | 2;
  tila: "ehdotus" | "hylatty" | "valittu" | "viety" | "vanhentunut";
  sisalto: Partial<Kysymys>;
  kansi_muutos: Partial<Kansi> | null;
  lahteet: Array<Lahde & { arvo?: string | null; tila?: string }>;
  riippumattomia: number;
  tarkistukset: Record<string, unknown>;
  hylkays: string | null;
  yhdistelma: Yhdistelma | null;
  pisteet: number | null;
  created_at: string;
  viety_at: string | null;
  vieja: string | null;
};

export type Tapahtuma = { id: number; at: string; pvm: string; tyyppi: TapahtumanTyyppi; viesti: string | null; kuitattu_at: string | null };

export type Kulut = {
  viimeisinAjo: number | null;
  paiva: { pvm: string; usd: number };
  /** Kuluva kalenterikuukausi (Helsinki), katto KATTO.kuukausiUsd. */
  kuukausi: { kk: string; usd: number };
  pilotti: number;
  tuntemattomia: number;
  katto: typeof KATTO;
  hintatietoPvm: string;
};

export type KahvitaukoNakyma = {
  tanaan: string;
  pilotinAlku: string;
  alku: string;
  kytkimet: KytkinRivi[];
  paivat: ValmiusPaiva[];
  huominen: ValmiusPaiva;
  viimeisinAjo: Ajo | null;
  ajot: Ajo[];
  ehdotusPvm: string;
  ehdotusPaivat: string[];
  ehdotukset: EhdotusRivi[];
  /** Ehdotuspäivän alkuperäiset kysymykset 1–2 (ero ehdotukseen). */
  alkuperaiset: Array<Pick<Kysymys, "nro" | "aihe" | "juonto" | "kysymys" | "vaihtoehdot" | "oikea" | "selitys" | "lahde_nimi" | "lahde_url" | "tila"> & { lukittu: boolean }>;
  ehdotusPaiva: Pick<ValmiusPaiva, "tila" | "korvaukset_estetty"> | null;
  /** Ehdotuspäivän uusimman onnistuneen ajon yhdistelmäarviot. */
  yhdistelmat: Array<{ yhdistelma: Yhdistelma; kelvollinen: boolean; arvo: number; virheet: string[] }>;
  valittuYhdistelma: Yhdistelma | null;
  lukitut: Array<{ pvm: string; nro: number; aihe: string | null }>;
  halytykset: Array<{ id: number | null; taso: "kriittinen" | "varoitus"; pvm: string; otsikko: string; viesti: string }>;
  kulut: Kulut;
};

const ALUSTA_KYSYMYKSET = "pvm, nro, paikka, aihe, kysymys, tila, lukittu";

function kohdistusTila(kansi: Kansi | null): ValmiusPaiva["kohdistus"] {
  if (!kansi) return { tila: "ei", teksti: "Ei kantta" };
  if (!kansi.kohdistus) return { tila: "ei", teksti: "Tavallinen aloitusnappi" };
  const v = kohdistuksenVirheet(kansi);
  if (v.length) return { tila: "virhe", teksti: v.join("; ") };
  const k = lueKohdistus(kansi)!;
  const osat = [`pääjuttu ${k.paajuttu}`, k.nauha ? `nauha ${k.nauha}` : null, k.laatat?.length ? `laatat ${k.laatat.join(", ")}` : null];
  return { tila: "ok", teksti: osat.filter(Boolean).join(" · ") };
}

export async function haeKahvitauko(a: { alku?: string; ehdotusPvm?: string } = {}): Promise<KahvitaukoNakyma> {
  const db = sb();
  const tanaan = helsinkiTanaan();
  const huomenna = lisaaPaivia(tanaan, 1);
  const alku = a.alku && /^\d{4}-\d{2}-\d{2}$/.test(a.alku) ? a.alku : huomenna;
  const loppu = lisaaPaivia(alku, 13);
  const haeAlku = alku < huomenna ? alku : huomenna;

  const [kyt, paivatR, kysR, ajotR, tapR, ehdPvmR] = await Promise.all([
    db.from("kahvitauko_kytkimet").select("avain, paalla, muutettu_at, muuttaja"),
    db.from("paivan_visa_paivat").select("pvm, tila, korvaukset_estetty, painos, kansi").gte("pvm", haeAlku).lte("pvm", loppu),
    db.from("paivan_visa_kysymykset").select(ALUSTA_KYSYMYKSET).gte("pvm", haeAlku).lte("pvm", loppu).order("nro"),
    db.from("kahvitauko_ajot").select("*").order("alkoi", { ascending: false }).limit(12),
    db.from("kahvitauko_tapahtumat").select("*").is("kuitattu_at", null).gte("pvm", lisaaPaivia(tanaan, -3)).order("at", { ascending: false }),
    db.from("kahvitauko_ehdotukset").select("pvm").order("pvm", { ascending: false }).limit(500),
  ]);

  const kytkimet = KYTKIMET.map((k) => ((kyt.data ?? []) as KytkinRivi[]).find((r) => r.avain === k) ?? { avain: k, paalla: false, muutettu_at: "", muuttaja: null });

  type PaivaKanta = { pvm: string; tila: "luonnos" | "julkaistu"; korvaukset_estetty: boolean; painos: string | null; kansi: Kansi | null };
  const paivaRivit = (paivatR.data ?? []) as PaivaKanta[];
  const kysRivit = (kysR.data ?? []) as Array<ValmiusKysymys & { pvm: string }>;

  const valmius = async (pvm: string): Promise<ValmiusPaiva> => {
    const p = paivaRivit.find((x) => x.pvm === pvm);
    const kysymykset = kysRivit.filter((k) => k.pvm === pvm).map(({ pvm: _p, ...k }) => k);
    let estot: string[] = [];
    if (p && p.tila !== "julkaistu") {
      const { data } = await db.rpc("pv_paivan_virheet", { p_pvm: pvm });
      estot = (data as string[] | null) ?? [];
    }
    return {
      pvm, olemassa: !!p, tila: p?.tila ?? null, tarkistettu: kysymykset.filter((k) => k.tila === "tarkistettu").length,
      korvaukset_estetty: p?.korvaukset_estetty ?? false, painos: p?.painos ?? null, malli: p?.kansi?.malli ?? null,
      kohdistus: kohdistusTila(p?.kansi ?? null), kysymykset, estot, esikatselu: p ? esikatseluUrl(pvm) : null,
    };
  };
  const pvmt = Array.from({ length: 14 }, (_, i) => lisaaPaivia(alku, i));
  const paivat = await Promise.all(pvmt.map(valmius));
  const huominen = paivat.find((p) => p.pvm === huomenna) ?? (await valmius(huomenna));

  const ajot = (ajotR.data ?? []) as Ajo[];
  const viimeisinAjo = ajot.find((x) => x.tyyppi === "uutisajo") ?? null;

  // Ehdotukset: valittu päivä tai uusimman uutisajon päivä.
  const ehdotusPaivat = [...new Set(((ehdPvmR.data ?? []) as Array<{ pvm: string }>).map((x) => x.pvm))];
  const ehdotusPvm = a.ehdotusPvm && /^\d{4}-\d{2}-\d{2}$/.test(a.ehdotusPvm) ? a.ehdotusPvm : viimeisinAjo?.pvm ?? ehdotusPaivat[0] ?? huomenna;
  const [ehdR, alkR, epR, ajotPvmR] = await Promise.all([
    db.from("kahvitauko_ehdotukset").select("*").eq("pvm", ehdotusPvm).order("created_at", { ascending: false }).limit(60),
    db.from("paivan_visa_kysymykset").select("nro, aihe, juonto, kysymys, vaihtoehdot, oikea, selitys, lahde_nimi, lahde_url, tila, lukittu").eq("pvm", ehdotusPvm).in("nro", [1, 2]).order("nro"),
    db.from("paivan_visa_paivat").select("tila, korvaukset_estetty").eq("pvm", ehdotusPvm).maybeSingle(),
    db.from("kahvitauko_ajot").select("*").eq("pvm", ehdotusPvm).eq("tyyppi", "uutisajo").eq("tila", "valmis").order("alkoi", { ascending: false }).limit(1),
  ]);
  const ehdotukset = ((ehdR.data ?? []) as EhdotusRivi[]).map((e) => ({ ...e, pisteet: e.pisteet == null ? null : Number(e.pisteet) }));
  const uusinValmis = ((ajotPvmR.data ?? []) as Ajo[])[0];
  const yt = (uusinValmis?.tiedot ?? {}) as { yhdistelmat?: KahvitaukoNakyma["yhdistelmat"]; valittu?: Yhdistelma };

  // Lukitut kohdat ikkunassa
  const lukitut = kysRivit.filter((k) => k.lukittu && k.pvm >= alku).map((k) => ({ pvm: k.pvm, nro: k.nro, aihe: k.aihe }));

  // Hälytykset: puuttuva varapainos, epäonnistunut julkaisu, kriittinen virhe. Tavallinen hylkäys jää lokiin.
  const tapahtumat = (tapR.data ?? []) as Tapahtuma[];
  const NIMI: Partial<Record<TapahtumanTyyppi, string>> = {
    varapainos_puuttuu: "Varapainos puuttuu", julkaisuvirhe: "Epäonnistunut julkaisu", kriittinen: "Kriittinen virhe",
  };
  const halytykset: KahvitaukoNakyma["halytykset"] = tapahtumat
    .filter((t) => t.tyyppi in NIMI)
    .map((t) => ({ id: t.id, taso: t.tyyppi === "varapainos_puuttuu" ? "varoitus" as const : "kriittinen" as const, pvm: t.pvm, otsikko: NIMI[t.tyyppi]!, viesti: t.viesti ?? "" }));
  const huomenValmis = huominen.tila === "julkaistu" && huominen.tarkistettu === 7 && !!huominen.painos;
  if (!huomenValmis && !halytykset.some((h) => h.pvm === huomenna && h.otsikko === NIMI.varapainos_puuttuu)) {
    halytykset.unshift({
      id: null, taso: "varoitus", pvm: huomenna, otsikko: "Huomisen varapainos ei ole valmis",
      viesti: !huominen.olemassa ? "Päivää ei ole luotu." : `${huominen.tila === "julkaistu" ? "Hyväksytty" : "Ei hyväksytty"}, tarkistettu ${huominen.tarkistettu}/7.`,
    });
  }

  // Kulut: viimeisin ajo, ehdotuspäivä, kuluva kuukausi ja pilotti (24.12. alkaen) vs. KATTO. Tuntematon kulu lasketaan erikseen.
  const kk = tanaan.slice(0, 7);
  const { data: kuluR } = await db.from("kahvitauko_ajot").select("pvm, tila, hinta_usd").gte("pvm", [ehdotusPvm, PILOTIN_ALKU, `${kk}-01`].sort()[0]);
  const kr = (kuluR ?? []) as Array<{ pvm: string; tila: string; hinta_usd: string | number | null }>;
  const n = (x: string | number | null) => (x == null ? 0 : Number(x));
  const kulut: Kulut = {
    viimeisinAjo: viimeisinAjo ? (viimeisinAjo.hinta_usd == null ? null : Number(viimeisinAjo.hinta_usd)) : 0,
    paiva: { pvm: ehdotusPvm, usd: kr.filter((x) => x.pvm === ehdotusPvm).reduce((s, x) => s + n(x.hinta_usd), 0) },
    kuukausi: { kk, usd: kr.filter((x) => x.pvm.slice(0, 7) === kk).reduce((s, x) => s + n(x.hinta_usd), 0) },
    pilotti: kr.filter((x) => x.pvm >= PILOTIN_ALKU && x.pvm <= PILOTIN_LOPPU).reduce((s, x) => s + n(x.hinta_usd), 0),
    tuntemattomia: kr.filter((x) => x.tila !== "kaynnissa" && x.hinta_usd == null).length,
    katto: KATTO,
    hintatietoPvm: HINNASTO.pvm,
  };

  return {
    tanaan, pilotinAlku: PILOTIN_ALKU, alku, kytkimet, paivat, huominen, viimeisinAjo, ajot, ehdotusPvm, ehdotusPaivat,
    ehdotukset, alkuperaiset: (alkR.data ?? []) as KahvitaukoNakyma["alkuperaiset"],
    ehdotusPaiva: (epR.data as KahvitaukoNakyma["ehdotusPaiva"]) ?? null,
    yhdistelmat: yt.yhdistelmat ?? [], valittuYhdistelma: yt.valittu ?? null,
    lukitut, halytykset, kulut,
  };
}
