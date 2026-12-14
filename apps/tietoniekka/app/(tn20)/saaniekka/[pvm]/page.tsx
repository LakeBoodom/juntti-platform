// EILEN SUOMESSA -arkisto /saaniekka/2026-12-14. Kesken oleva, tuleva tai arkistoa vanhempi päivä = 404.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PaivaSivu from "@/components/tn20/saaniekka/PaivaSivu";
import { saaniekkaKierrokset, saaniekkaPaiva, viimeisinPaiva } from "@/lib/saaniekka/data";
import { hetki } from "@/lib/saaniekka/hetki";
import { paivaPolku } from "@/lib/saaniekka/nimet";
import { luePvm } from "@/lib/saaniekka/paiva";
import { paivaMeta } from "@/lib/saaniekka/paivaMeta";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ pvm: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

async function lataa({ params, searchParams }: Props) {
  const pvm = luePvm((await params).pvm), ms = hetki((await searchParams).nyt);
  if (!pvm) return null;
  const viimeisin = await viimeisinPaiva(ms);
  const paiva = await saaniekkaPaiva(pvm, viimeisin);
  return paiva && { paiva, viimeisin, ms };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const d = await lataa(props);
  if (!d) notFound();
  return paivaMeta(d.paiva, paivaPolku(d.paiva.pvm), true);
}

export default async function ArkistoSivu(props: Props) {
  const d = await lataa(props);
  if (!d) notFound();
  return <PaivaSivu paiva={d.paiva} viimeisin={d.viimeisin} slotti={(await saaniekkaKierrokset(d.ms))[0]?.slotti ?? null} />;
}
