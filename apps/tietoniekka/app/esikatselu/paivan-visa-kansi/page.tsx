// PÄIVÄN VISA 2.0 — pelkkä kansi adminin esikatseluun (vaihe 1, 9.12.2026). Noindex; upotettavissa vain
// Vercel-osoitteisiin (next.config.mjs, /esikatselu/*).
// Luonnos näkyy esikatselussa sekä tuotannossa adminin allekirjoittamalla avaimella (lib/tanaan/kansiAvain.ts);
// muuten vain julkaistu päivä, jonka pvm on tänään tai aiemmin (RLS).
import type { Metadata } from "next";
import { haeKansi } from "@/lib/tanaan/data";
import { kansiAvainKelpaa } from "@/lib/tanaan/kansiAvain";
import { JULKAISIJA } from "@/lib/tanaan/asetukset";
import KansiNakyma from "./KansiNakyma";
import "@fontsource-variable/archivo/wdth.css";
import "@/components/tn20/tanaan/tanaan.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Päivän visa · kansi", robots: { index: false, follow: false } };

const VP = ["SU", "MA", "TI", "KE", "TO", "PE", "LA"];

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function KansiSivu({ searchParams }: Props) {
  const sp = await searchParams;
  const pvm = typeof sp.pvm === "string" ? sp.pvm : "";
  const avain = typeof sp.avain === "string" ? sp.avain : undefined;
  const data = await haeKansi(pvm, kansiAvainKelpaa(pvm, avain));
  if (!data) {
    return <main className="tv-tyhja"><h1>Kantta ei ole.</h1></main>;
  }
  const d = new Date(`${pvm}T12:00:00Z`);
  const pvLyhyt = `${VP[d.getUTCDay()]} ${d.getUTCDate()}.${d.getUTCMonth() + 1}.`;
  return <KansiNakyma kansi={data.kansi} pvLyhyt={pvLyhyt} juhla={data.juhla} julkaisija={JULKAISIJA} luonnos={data.luonnos} />;
}
