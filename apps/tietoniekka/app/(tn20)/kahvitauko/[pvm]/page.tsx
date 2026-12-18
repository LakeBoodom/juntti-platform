// KAHVITAUKO 1.1 — pysyvä painoslinkki /kahvitauko/YYYY-MM-DD (jaettava; ei vaihdu huomiseksi eikä näytä ratkaisua).
// Julkinen: kytkin päällä + hyväksytty painos, jonka pvm on tänään tai aiemmin (anon + RLS), muuten 404.
// Esikatselu: ?esikatselu=<avain> (adminin HMAC, lib/kahvitauko/avain.ts) näyttää myös luonnoksen ja tulevan päivän
// kytkimestä riippumatta, noindex, näkyvä merkintä, ei tilastoja eikä pysyvää etenemistä. Väärä avain → 404.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import KahvitaukoSivu, { kahvitaukoMeta } from "@/components/tn20/kahvitauko/KahvitaukoSivu";
import { kahvitaukoAvainKelpaa } from "@/lib/kahvitauko/avain";
import { haePainos, kytkinPaalla, painosPolku } from "@/lib/kahvitauko/data";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ pvm: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const hae = cache(async (pvm: string, avain: string | null) => {
  if (avain != null) return kahvitaukoAvainKelpaa(pvm, avain) ? haePainos(pvm, true) : null;
  return (await kytkinPaalla()) ? haePainos(pvm, false) : null;
});

async function lue({ params, searchParams }: Props) {
  const { pvm } = await params;
  const sp = await searchParams;
  const avain = typeof sp.esikatselu === "string" ? sp.esikatselu : sp.esikatselu != null ? "" : null;
  return { pvm, avain, painos: await hae(pvm, avain) };
}

export async function generateMetadata(p: Props): Promise<Metadata> {
  return kahvitaukoMeta((await lue(p)).painos);
}

export default async function KahvitaukoPainos(p: Props) {
  const { pvm, avain, painos } = await lue(p);
  if (!painos) notFound();
  const kansiHref = painos.esikatselu && avain ? `${painosPolku(pvm)}?esikatselu=${encodeURIComponent(avain)}` : painosPolku(pvm);
  return <KahvitaukoSivu painos={painos} kansiHref={kansiHref} />;
}
