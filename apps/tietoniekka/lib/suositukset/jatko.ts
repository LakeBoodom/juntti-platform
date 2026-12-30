// SUOSITTELUMALLI — pelin ehdokkaat koottuna: aiheen visat, Päivän visa, kuvavisat ja pelikaistat. Käyttäjät: pelin tulos
// (components/tn20/jatko/PelinJalkeen.tsx) ja tarkistusnäkymä /kirjasto/pelien-ehdotukset.
import { haePaivanVisaHeti } from "@/lib/visa2/data";
import { lataaVisat, visojenKortit } from "@/lib/visa3/samasta";
import type { Visakortti3 } from "@/lib/visa3/tyypit";
import { aiheenVisat, suosituimmatVisat } from "./aiheenVisat";
import type { Ehdokkaat, KuvavisaEhdokas } from "./jatkoValinta";
import { haeKaistat, pelinAihe, type KaistaEhdokas } from "./pelienJatko";

export type Korttitiedot = Pick<Visakortti3, "id" | "nimi" | "href" | "kuva" | "kuvaPos">;
export type PelinEhdokkaat = { otsikko: string } & Ehdokkaat<Korttitiedot, KaistaEhdokas, KuvavisaEhdokas & Korttitiedot>;

/** Kuvavisat järjestyksessä, Suomen eläimet ensin. Neljä ensimmäistä pelaamatonta näytetään. Kuvat samat kuin Kuvavisat-sivulla. */
const KUVAVISAT = [
  ["elaimet", "Suomen eläimet", "elaimet-2"], ["linnut", "Suomen linnut", "linnut"], ["kasvit", "Suomen kasvit ja puut", "kasvit-2"], ["rakennukset", "Rakennukset", "rakennukset-2"],
  ["maalaukset", "Maalaukset", "maalaukset"], ["henkilot", "Henkilöt", "henkilot"],
] as const;
/** Päivän visan tilalle näin monta varalla. */
const VARALLA = 12;

export async function haeEhdokkaat(peli: string, iso: string): Promise<PelinEhdokkaat> {
  const aihe = pelinAihe(peli);
  const [rivit, paivan, kaistat] = await Promise.all([lataaVisat().catch(() => []), haePaivanVisaHeti().catch(() => null), haeKaistat(peli, iso)]);
  const [visat, suositut] = await Promise.all([visojenKortit(aiheenVisat(rivit, aihe)), visojenKortit(suosituimmatVisat(rivit, VARALLA))]).catch(() => [[], []]);
  const omat = KUVAVISAT.filter(([s]) => peli !== `kuvavisa:${s}`);
  return {
    otsikko: aihe.otsikko, visat, suositut, ...kaistat,
    paivanVisa: paivan && { id: paivan.quizId, nimi: paivan.nimi, href: paivan.href, kuva: paivan.kuva ?? null, kuvaPos: paivan.kuvaPos },
    kuvavisat: omat.map(([s, nimi, kuva]) => ({ id: `kuvavisa-${s}`, pelattu: `kuvavisa:${s}`, nimi, href: `/kuvavisa/${s}${s === "elaimet" ? "?alue=suomi" : ""}`, kuva: `/20/kuvavisat/k/${kuva}.webp` })),
  };
}
