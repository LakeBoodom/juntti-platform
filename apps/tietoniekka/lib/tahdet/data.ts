// TÄHDET JA LEGENDAT — kokoelmasivun data (esiversio 19.12.2026, toteutuspaketti Tahdet-ja-legendat-Claude-1.8).
// Yksi kevyt haku celebrities + quiz_cards (julkaistut visat). Näkyvyystaso (A/B/C) luetaan paikallisesta
// luokituksesta (lib/tahdet/nakyvyys.ts) palvelimella; selaimeen ei päädy tasoja. Kuvat aina omista kopioista
// (henkiloKuva), ei Wikimedia-osoitteita.
import { cache } from "react";
import type { UlkoinenKohde } from "@/lib/kokoelmat/data";
import { getSupabase } from "@/lib/supabase";
import { getSiteId } from "@/lib/queries";
import { helsinginPaiva } from "@/lib/aika";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { kuukausiSlug } from "@/lib/henkiloRyhmat";
import { henkiloHref } from "@/lib/henkiloSlug";
import { haeHakemisto } from "@/lib/henkilot";
import { taso } from "./nakyvyys";
import { TAHDET } from "./sisalto";
import { sukunimiAvain } from "./yhteiset";

/** Selaimelle kulkeva henkilötieto (vain pelien ja nostojen henkilöt). */
export type TahtiTieto = { nimi: string; href: string; kuva: string | null; kuvaY: number; synt: string | null };
export type TahdetData = {
  tahdet: Record<string, TahtiTieto>;
  /** Normalisoitu sukunimi → montako julkaistua henkilöä (yksiselitteinen sukunimi kelpaa Kuka olen? -vastaukseksi). */
  sukunimet: Record<string, number>;
  /** Julkaistut henkilöt kokoelman kortteina: tunnetuimmat ensin (näkyvyystaso), tason sisällä pelatuimmat. */
  kohteet: UlkoinenKohde[];
  /** Kuluvan kuukauden syntymäpäivät. */
  kalenteriHref: string;
  /** Palvelimen Suomen päivä (ISO) — selain laskee oman ja korjaa nostot, jos päivä on ehtinyt vaihtua. */
  paiva: string;
};

/** Taso ratkaisee järjestyksen ennen pelikertoja. */
const TASON_PAINO = 1_000_000;

type Rivi = { slug: string | null; name: string; birth_date: string | null; image_url: string | null; trivia_quiz_id: string | null };

export const haeTahdet = cache(async (): Promise<TahdetData | null> => {
  const sb = getSupabase();
  const siteId = await getSiteId();
  if (!sb || !siteId) return null;
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const db = sb as any;
  const [{ data }, hakemisto] = await Promise.all([
    db.from("celebrities")
      .select("slug, name, birth_date, image_url, trivia_quiz_id")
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
  const tulokset = await Promise.all(erat.map((e) => db.from("quiz_cards").select("id, slug, suosio_90pv").in("id", e)));
  const visat = new Map(
    tulokset.flatMap((r: any) => ((r.data ?? []) as Array<{ id: string; slug: string | null; suosio_90pv: number | null }>).map((q) => [q.id, q] as const)),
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

  /* Hakemistossa ovat vain julkaistut henkilöt (RLS piilottaa luonnosvisojen henkilöt). */
  const nimella = new Map(rivit.map((r) => [henkiloHref(r.name), r]));
  const kohteet = hakemisto.map((h): UlkoinenKohde => {
    const r = nimella.get(h.href);
    const visa = r?.trivia_quiz_id ? visat.get(r.trivia_quiz_id) : undefined;
    return {
      tagit: [`henkilot-${h.ryhma}`],
      laji: h.laji,
      visa: {
        id: visa?.id ?? h.href, slug: visa?.slug ?? "", nimi: h.name, href: h.href, kuva: henkiloKuva(h.image_url), kuvaPos: `50% ${tahdet[r?.slug ?? ""]?.kuvaY ?? 22}%`, meta: "",
        playCount: (4 - taso(r?.slug ?? null)) * TASON_PAINO + (visa?.suosio_90pv ?? 0),
      },
    };
  });

  const { iso, kk } = helsinginPaiva();
  return { tahdet, sukunimet, kohteet, kalenteriHref: `/henkilot/kuukausi/${kuukausiSlug(kk - 1)}`, paiva: iso };
});
