// EILEN SUOMESSA — päiväsivujen metatiedot. Otsikko kertoo vain ne ääripäät, jotka päivältä on (kesällä ei lunta).
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { PAIVAN_NIMI } from "./nimet";
import { paivaNimi, paivaTiivis, type Paiva } from "./paiva";

export function paivaMeta(p: Paiva, polku: string, pvmOtsikkoon: boolean): Metadata {
  const kolmas = p.rivit.some((r) => r.laji === "lumi") ? "eniten lunta" : "kovin tuuli";
  const title = `${PAIVAN_NIMI}${pvmOtsikkoon ? ` ${paivaNimi(p.pvm)}` : ""} – kylmin, lämpimin ja ${kolmas}`;
  const description = paivaTiivis(p);
  return { title: { absolute: title }, description, alternates: { canonical: polku }, ...jakoMeta({ title, description, url: polku, kuva: "/og/sivu/saaniekka" }) };
}
