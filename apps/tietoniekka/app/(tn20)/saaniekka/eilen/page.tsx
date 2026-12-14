// EILEN SUOMESSA /saaniekka/eilen — aina viimeisin päättynyt päivä (vaihtuu klo 5.30). Pysyvä päiväsivu: /saaniekka/<päivä>.
import type { Metadata } from "next";
import PaivaSivu from "@/components/tn20/saaniekka/PaivaSivu";
import { saaniekkaKierrokset, saaniekkaPaiva, viimeisinPaiva } from "@/lib/saaniekka/data";
import { hetki } from "@/lib/saaniekka/hetki";
import { PAIVAN_NIMI, SN_EILEN, SN_HUBI } from "@/lib/saaniekka/nimet";
import { paivaMeta } from "@/lib/saaniekka/paivaMeta";
import { siirra } from "@/lib/saaniekka/saa";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/* Jos eilisen havaintoja ei saada, näytetään sitä edellinen päivä. */
async function lataa(ms: number) {
  const viimeisin = await viimeisinPaiva(ms);
  const paiva = (await saaniekkaPaiva(viimeisin, viimeisin)) ?? (await saaniekkaPaiva(siirra(viimeisin, -1), viimeisin));
  return { viimeisin, paiva };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { paiva } = await lataa(hetki((await searchParams).nyt));
  return paiva ? paivaMeta(paiva, SN_EILEN, false) : { title: PAIVAN_NIMI, robots: { index: false } };
}

export default async function EilenSivu({ searchParams }: Props) {
  const ms = hetki((await searchParams).nyt);
  const [{ paiva, viimeisin }, kierrokset] = await Promise.all([lataa(ms), saaniekkaKierrokset(ms)]);
  if (!paiva) redirect(SN_HUBI);
  return <PaivaSivu paiva={paiva} viimeisin={viimeisin} slotti={kierrokset[0]?.slotti ?? null} />;
}
