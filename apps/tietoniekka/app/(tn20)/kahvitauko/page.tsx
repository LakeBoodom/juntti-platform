// KAHVITAUKO 1.1 — päivän painos (pilotti, 01-Pelaaja.md). Kytkimen takana: kahvitauko_julkinen_kytkin('nakyvyys')
// anon-avaimella; pois tai virhe (esim. taulua ei ole tuotannossa) → 404. Tämän päivän painos klo 06.15 alkaen, sitä
// ennen eilinen; puuttuva painos → viimeisin hyväksytty omalla päivämäärällään (varapainos kirjataan).
// noindex, ei sivukarttaa, navigaatiota eikä etusivun nostoa.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import KahvitaukoSivu, { kahvitaukoMeta } from "@/components/tn20/kahvitauko/KahvitaukoSivu";
import { KAHVITAUKO_POLKU, kytkinPaalla, nykyinenPainos } from "@/lib/kahvitauko/data";

export const dynamic = "force-dynamic";

const hae = cache(async () => ((await kytkinPaalla()) ? nykyinenPainos() : null));

export async function generateMetadata(): Promise<Metadata> {
  return kahvitaukoMeta((await hae())?.painos ?? null);
}

export default async function KahvitaukoNyt() {
  const r = await hae();
  if (!r) notFound();
  return <KahvitaukoSivu painos={r.painos} kansiHref={KAHVITAUKO_POLKU} />;
}
