// TÄHDET JA LEGENDAT — kokoelmasivun data (esiversio 19.12.2026, toteutuspaketti Tahdet-ja-legendat-Claude-1.8).
// Yksi kevyt haku celebrities + quiz_cards (julkaistut visat). Näkyvyystaso (A/B/C) luetaan paikallisesta
// luokituksesta (lib/tahdet/nakyvyys.ts) palvelimella; selaimeen ei päädy tasoja. Kuvat aina omista kopioista
// (henkiloKuva), ei Wikimedia-osoitteita.
import { getSupabase } from "@/lib/supabase";
import { getSiteId } from "@/lib/queries";
import { helsinginPaiva } from "@/lib/aika";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { henkiloHref } from "@/lib/henkiloSlug";
import { visaHref } from "@/lib/visaHref";
import { haeHakemisto } from "@/lib/henkilot";
import { RYHMAT, kuukausiSlug, type RyhmaKey } from "@/lib/henkiloRyhmat";
import { taso } from "./nakyvyys";
import { TAHDET } from "./sisalto";
import { normNimi, sukunimiAvain } from "./yhteiset";
export { arvoitusPaivalle, teemaHenkilolle } from "./yhteiset";

/** Selaimelle kulkeva henkilötieto (vain pelien ja nostojen henkilöt). */
export type TahtiTieto = { nimi: string; href: string; kuva: string | null; kuvaY: number; synt: string | null };
export type Synttari = { slug: string; nimi: string; href: string; kuva: string | null; kuvaY: number; pvm: string; merkki: string; jarjestys: number };
export type Lahikuva = { slug: string; nimi: string; href: string; kuva: string; kuvaY: number; koukku: string; visa: { href: string; kysymyksia: number } | null };
export type SelausRyhma = { key: RyhmaKey; nimi: string; henkilot: Array<{ nimi: string; href: string }> };

export type TahdetData = {
  tahdet: Record<string, TahtiTieto>;
  haku: Array<{ nimi: string; href: string; haku: string }>;
  /** Normalisoitu sukunimi → montako julkaistua henkilöä (yksiselitteinen sukunimi kelpaa Kuka olen? -vastaukseksi). */
  sukunimet: Record<string, number>;
  synttarit: Synttari[];
  lahikuva: Lahikuva[];
  ryhmat: SelausRyhma[];
  kalenteriHref: string;
  henkiloita: number;
  /** Palvelimen Suomen päivä (ISO) — selain laskee oman ja korjaa nostot, jos päivä on ehtinyt vaihtua. */
  paiva: string;
};

/** Tähdet lähikuvassa: kuratoidut ehdokkaat järjestyksessä (yhtenäiset lähikuvat; Saku Koivun nykyinen kuva ei
 *  kelpaa promoon). Näytetään neljä ensimmäistä, joiden visa on julkaistu eikä henkilö ole päivän Kuka olen? -vastaus. */
const LAHIKUVA_EHDOKKAAT: Array<{ slug: string; koukku: string }> = [
  { slug: "vesa-matti-loiri", koukku: "Kuinka hyvin tunnet Veskun Uunon takaa?" },
  { slug: "sofi-oksanen", koukku: "Mitä muistat Puhdistuksen kirjoittajasta?" },
  { slug: "kimi-raikkonen", koukku: "Mitä muistat Jäämiehen F1-urasta?" },
  { slug: "taylor-swift", koukku: "Kuinka syvälle Swiftin maailmaan olet sukeltanut?" },
  { slug: "jari-litmanen-lahden-taituri", koukku: "Mitä muistat Kuninkaan urasta Ajaxista Lahteen?" },
  { slug: "tarja-halonen", koukku: "Kuinka hyvin tunnet ensimmäisen naispresidentin?" },
];

type Rivi = {
  slug: string | null; name: string; birth_date: string | null; death_date: string | null; image_url: string | null;
  image_focal_y: number | null; trivia_quiz_id: string | null; ryhma: string | null; laji: string | null;
};

const PROTO_Y = new Map(TAHDET.map((t) => [t.slug, t.kuvaY]));

const karkaus = (v: number) => (v % 4 === 0 && v % 100 !== 0) || v % 400 === 0;

/** Päivät tänään … +6 (Suomen aika): [vuosi, kk, pv]. */
function lahipaivat(iso: string): Array<[number, number, number]> {
  const [v, k, p] = iso.split("-").map(Number);
  const t0 = Date.UTC(v, k - 1, p);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(t0 + i * 86400000);
    return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
  });
}

/** Synttärinostot: tänään ja kuutena seuraavana päivänä syntyneistä ensin A, sitten B; saman tason sisällä lähin
 *  päivä ensin; enintään viisi ehdokasta (selain näyttää neljä, kun päivän vastaus on joukossa). 29.2. syntyneet
 *  juhlivat ei-karkausvuonna 28.2. */
export function valitseSynttarit(rivit: Rivi[], iso: string): Synttari[] {
  const paivat = lahipaivat(iso);
  const ehdokkaat: Array<{ r: Rivi; t: number; i: number; pv: [number, number, number] }> = [];
  for (const r of rivit) {
    const t = taso(r.slug);
    if (t === 3 || !r.birth_date) continue;
    const [bv, bk, bp] = r.birth_date.slice(0, 10).split("-").map(Number);
    const i = paivat.findIndex(([v, k, p]) => (k === bk && p === bp) || (bk === 2 && bp === 29 && !karkaus(v) && k === 2 && p === 28));
    if (i < 0) continue;
    ehdokkaat.push({ r, t, i, pv: paivat[i] });
  }
  ehdokkaat.sort((a, b) => a.t - b.t || a.i - b.i || a.r.name.localeCompare(b.r.name, "fi"));
  return ehdokkaat.slice(0, 5).map(({ r, i, pv }) => {
    const bv = Number(r.birth_date!.slice(0, 4));
    const merkki = r.death_date ? `s. ${bv}` : `${pv[0] - bv} vuotta`;
    return {
      slug: r.slug!, nimi: r.name, href: henkiloHref(r.name), kuva: henkiloKuva(r.image_url),
      kuvaY: PROTO_Y.get(r.slug!) ?? Math.round((r.image_focal_y ?? 0.25) * 100),
      pvm: i === 0 ? "Tänään" : i === 1 ? "Huomenna" : `${pv[2]}.${pv[1]}.`,
      merkki, jarjestys: i,
    };
  });
}

export async function haeTahdet(): Promise<TahdetData | null> {
  const sb = getSupabase();
  const siteId = await getSiteId();
  if (!sb || !siteId) return null;
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const db = sb as any;
  const [{ data }, hakemisto] = await Promise.all([
    db.from("celebrities")
      .select("slug, name, birth_date, death_date, image_url, image_focal_y, trivia_quiz_id, ryhma, laji")
      .eq("site_id", siteId)
      .limit(2000),
    haeHakemisto(),
  ]);
  const rivit = (data ?? []) as Rivi[];
  const bySlug = new Map(rivit.filter((r) => r.slug).map((r) => [r.slug!, r]));

  /* Julkaistut visat (quiz_cards) erissä. */
  const idt = [...new Set(rivit.map((r) => r.trivia_quiz_id).filter(Boolean))] as string[];
  const erat: string[][] = [];
  for (let i = 0; i < idt.length; i += 100) erat.push(idt.slice(i, i + 100));
  const tulokset = await Promise.all(erat.map((e) => db.from("quiz_cards").select("id, slug, custom_slug, game_mode, question_count").in("id", e)));
  const visat = new Map<string, { href: string; kysymyksia: number }>(
    tulokset.flatMap((r: any) => ((r.data ?? []) as any[]).map((q) => [q.id, { href: visaHref(q), kysymyksia: q.question_count ?? 0 }] as const)),
  );

  const tahdet: Record<string, TahtiTieto> = {};
  for (const t of TAHDET) {
    const r = bySlug.get(t.slug);
    if (!r) continue;
    tahdet[t.slug] = { nimi: r.name, href: henkiloHref(r.name), kuva: henkiloKuva(r.image_url), kuvaY: t.kuvaY, synt: r.birth_date };
  }

  const sukunimet: Record<string, number> = {};
  for (const h of hakemisto) {
    const s = sukunimiAvain(h.name);
    if (s) sukunimet[s] = (sukunimet[s] ?? 0) + 1;
  }

  const { iso, kk } = helsinginPaiva();
  /* Julkaistut henkilöt = hakemistossa näkyvät (RLS piilottaa luonnosvisojen henkilöt). */
  const julkaistut = new Set(hakemisto.map((h) => h.href));
  const synttarit = valitseSynttarit(rivit.filter((r) => julkaistut.has(henkiloHref(r.name))), iso);

  const lahikuva: Lahikuva[] = [];
  for (const e of LAHIKUVA_EHDOKKAAT) {
    const r = bySlug.get(e.slug);
    const kuva = r ? henkiloKuva(r.image_url) : null;
    if (!r || !kuva || taso(e.slug) !== 1) continue;
    const visa = r.trivia_quiz_id ? visat.get(r.trivia_quiz_id) ?? null : null;
    lahikuva.push({ slug: e.slug, nimi: r.name, href: henkiloHref(r.name), kuva, kuvaY: PROTO_Y.get(e.slug) ?? 25, koukku: e.koukku, visa });
  }

  const ryhmat: SelausRyhma[] = RYHMAT.map((g) => ({
    key: g.key,
    nimi: g.nimi,
    henkilot: hakemisto.filter((h) => h.ryhma === g.key).map((h) => ({ nimi: h.name, href: h.href })),
  })).filter((g) => g.henkilot.length > 0);

  return {
    tahdet,
    haku: hakemisto.map((h) => ({ nimi: h.name, href: h.href, haku: normNimi(h.name) })),
    sukunimet,
    synttarit,
    lahikuva,
    ryhmat,
    kalenteriHref: `/henkilot/kuukausi/${kuukausiSlug(kk - 1)}`,
    henkiloita: hakemisto.length,
    paiva: iso,
  };
}

