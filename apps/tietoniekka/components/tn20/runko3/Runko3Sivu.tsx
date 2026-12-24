// KOKOELMARUNKO 3 — kokoelmasivun yhteinen sivurunko (aalto 1, 24.12.2026): sama haku, sama esikatselun ?promot=-parametri
// ja sama varasuunnitelma jokaisella kokoelmalla. Sivutiedostoon jäävät vain metatiedot ja asetus.
import type { ReactNode } from "react";
import "@/app/(tn20)/runko.css";
import KokoelmaRunko from "@/components/tn20/runko/KokoelmaRunko";
import { haeRunkoData } from "@/lib/kokoelmat/data";
import { haeRunko3 } from "@/lib/kokoelmat/runko3/data";
import type { Runko3Asetus } from "@/lib/kokoelmat/runko3/tyypit";
import KokoelmaRunko3 from "./KokoelmaRunko3";

const TUOTANTO = process.env.VERCEL_ENV === "production";

export type Runko3Haku = Promise<Record<string, string | string[] | undefined>>;

export default async function Runko3Sivu({ asetus, searchParams, valinta, sisallys }: {
  asetus: Runko3Asetus;
  searchParams: Runko3Haku;
  /** Tunnusosa heti sisäänheiton alla / osioiden yläpuolella (enintään yksi, V4-sääntö). */
  valinta?: ReactNode;
  sisallys?: ReactNode;
}) {
  /* Vain esikatselussa: ?promot=aikamatka,kerrostalokyttaaja,kelikamera pakottaa mainospaikat. Tuotannossa parametria ei
     lueta, joten sivu pysyy staattisena. */
  const promot = TUOTANTO ? undefined : (await searchParams).promot;
  const d3 = await haeRunko3(asetus, typeof promot === "string" ? promot.split(",") : undefined);
  if (d3) return <KokoelmaRunko3 d={d3} valinta={valinta} sisallys={sisallys} />;
  /* Vanha runko varalla, jos uuden rungon data ei löydy. */
  const d = await haeRunkoData(asetus.kokoelma);
  if (!d) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;
  return <KokoelmaRunko d={d} />;
}
