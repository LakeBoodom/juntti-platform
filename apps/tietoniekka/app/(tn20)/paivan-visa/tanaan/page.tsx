// Vanha esikatselureitti (Tänään-lehti, 24.11.2026) → Päivän visa 2.0 /paivan-visa (pvm-parametri säilyy).
import { redirect } from "next/navigation";
import { TANAAN_POLKU } from "@/lib/tanaan/asetukset";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function VanhaReitti({ searchParams }: Props) {
  const sp = await searchParams;
  redirect(typeof sp.pvm === "string" ? `${TANAAN_POLKU}?pvm=${encodeURIComponent(sp.pvm)}` : TANAAN_POLKU);
}
