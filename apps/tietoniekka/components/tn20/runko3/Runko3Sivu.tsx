// KOKOELMARUNKO 3 — kokoelmasivun yhteinen runko sivutiedostoille: data asetuksesta ja esikatselun ?promot= ja ?pvm=.
import { haeRunko3 } from "@/lib/kokoelmat/runko3/data";
import type { AsetusTaiPaivasta } from "@/lib/kokoelmat/runko3/tyypit";
import KokoelmaRunko3 from "./KokoelmaRunko3";

const TUOTANTO = process.env.VERCEL_ENV === "production";

export type SivunParametrit = Promise<Record<string, string | string[] | undefined>>;

export default async function Runko3Sivu({ asetus, searchParams }: { asetus: AsetusTaiPaivasta; searchParams: SivunParametrit }) {
  /* Vain esikatselussa: ?promot=aikamatka,kerrostalokyttaaja,kelikamera pakottaa mainospaikat ja ?pvm=2027-02-02 näyttää
     sivun sinä päivänä. Tuotannossa parametreja ei lueta, joten sivu pysyy staattisena. */
  const { promot, pvm }: Awaited<SivunParametrit> = TUOTANTO ? {} : await searchParams;
  const d = await haeRunko3(asetus, typeof promot === "string" ? promot.split(",") : undefined, typeof pvm === "string" && /^\d{4}-\d{2}-\d{2}$/.test(pvm) ? pvm : undefined);
  if (!d) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;
  return <KokoelmaRunko3 d={d} />;
}
