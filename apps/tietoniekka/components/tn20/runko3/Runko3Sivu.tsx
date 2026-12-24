// KOKOELMARUNKO 3 — kokoelmasivun yhteinen runko sivutiedostoille: data asetuksesta ja esikatselun ?promot=.
import { haeRunko3 } from "@/lib/kokoelmat/runko3/data";
import type { Runko3Asetus } from "@/lib/kokoelmat/runko3/tyypit";
import KokoelmaRunko3 from "./KokoelmaRunko3";

const TUOTANTO = process.env.VERCEL_ENV === "production";

export type SivunParametrit = Promise<Record<string, string | string[] | undefined>>;

export default async function Runko3Sivu({ asetus, searchParams }: { asetus: Runko3Asetus; searchParams: SivunParametrit }) {
  /* Vain esikatselussa: ?promot=aikamatka,kerrostalokyttaaja,kelikamera pakottaa mainospaikat. Tuotannossa parametria ei
     lueta, joten sivu pysyy staattisena. */
  const promot = TUOTANTO ? undefined : (await searchParams).promot;
  const d = await haeRunko3(asetus, typeof promot === "string" ? promot.split(",") : undefined);
  if (!d) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;
  return <KokoelmaRunko3 d={d} />;
}
