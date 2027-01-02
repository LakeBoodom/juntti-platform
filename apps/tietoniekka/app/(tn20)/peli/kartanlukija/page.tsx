// KARTANLUKIJA /peli/kartanlukija (vaihe 5, 31.12.2026). Kolme paikkaa päivässä Suomen kalenteripäivän mukaan, sama kaikille.
// ?pvm=YYYY-MM-DD avaa jaetun kierroksen (vain jo alkaneet päivät), &tulos= tuo kaverin tuloksen vertailuun.
// Esikatselussa ?pvm= avaa myös tulevat päivät.
import type { Metadata } from "next";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { helsinginPaiva } from "@/lib/aika";
import { haasterivi, type KaverinTulos } from "@/lib/kaveri";
import { KA_ALKU, KA_KUVAUS, KA_MAX, KA_NIMI, KA_SEO_OTSIKKO, KA_SIVU, luku } from "@/lib/kartanlukija/kartanlukija";
import { kartanlukijaKierros } from "@/lib/kartanlukija/kierros";
import KartanlukijaClient from "@/components/tn20/kartanlukija/KartanlukijaClient";
import KartanlukijaOhjeet from "@/components/tn20/kartanlukija/KartanlukijaOhjeet";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";
import "./kartanlukija.css";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return {
    title: { absolute: `${KA_SEO_OTSIKKO} | Tietoniekka` },
    description: KA_KUVAUS,
    alternates: { canonical: KA_SIVU },
    ...jakoMeta({ title: KA_SEO_OTSIKKO, description: KA_KUVAUS, url: jakoOsoite(KA_SIVU, await searchParams, ["pvm", "tulos"]), kuva: "/og/sivu/kartanlukija" }),
  };
}

/** Pyydetty päivä, jos se on oikea päivä ja jo alkanut (esikatselussa myös tuleva). */
function pyydetty(v: string | string[] | undefined, tanaan: string): string | null {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`${v}T12:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v || v < KA_ALKU) return null;
  return v <= tanaan || process.env.VERCEL_ENV !== "production" ? v : null;
}

export default async function KartanlukijaSivu({ searchParams }: Props) {
  const sp = await searchParams, tanaan = helsinginPaiva().iso, pvm = pyydetty(sp.pvm, tanaan), iso = pvm ?? tanaan;
  const k = await kartanlukijaKierros(iso);
  const p = pvm && typeof sp.tulos === "string" && /^\d{1,4}$/.test(sp.tulos) ? Number(sp.tulos) : null;
  const kaveri: KaverinTulos | null = p !== null && p <= KA_MAX
    ? { otsikko: `Kaverisi sai ${luku(p)} pistettä.`, rivi: haasterivi("Etsi samat kolme paikkaa", p === KA_MAX), luku: luku(p), lyhyt: luku(p), arvo: p }
    : null;
  return (
    <>
      <JsonLd data={peliLd({ name: KA_NIMI, url: KA_SIVU, description: KA_KUVAUS })} />
      <KartanlukijaClient key={iso} k={k} paivan={iso === tanaan} kaveri={kaveri} ohjeet={<KartanlukijaOhjeet />} seuraavaPeli={<SeuraavaPeli peli="kartta:kartanlukija" kierros={iso} />} ala={<PelinJalkeen peli="kartta:kartanlukija" />} />
    </>
  );
}
