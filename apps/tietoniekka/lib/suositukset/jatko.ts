// EHDOTUSMALLI — pelin ehdokkaat koottuna: aiheen visat, Päivän visa, kuvavisat ja pelikaistat. Käyttäjät: pelin tulos
// (components/tn20/jatko/PelinJalkeen.tsx) ja tarkistusnäkymä /kirjasto/pelien-ehdotukset. Lasketaan kerran tunnissa peliä kohti
// (Heikki 30.12.2026): tulosnäkymän lataus ei tee omia kantakyselyjä.
import { unstable_cache } from "next/cache";
import { haePaivanVisaHeti } from "@/lib/visa2/data";
import { lataaVisat, visojenKortit } from "@/lib/visa3/samasta";
import type { Visakortti3 } from "@/lib/visa3/tyypit";
import { aiheenVisat, yleislista, type AiheenVisa } from "./aiheenVisat";
import type { Ehdokkaat, KuvavisaEhdokas, VisaEhdokas } from "./jatkoValinta";
import { pelinAihe } from "./pelienJatko";
import { haeKaistat, type KaistaEhdokas } from "./pelikaistat";

export type Korttitiedot = Pick<Visakortti3, "id" | "nimi" | "href" | "kuva" | "kuvaPos">;
export type PelinEhdokkaat = { otsikko: string } & Ehdokkaat<Korttitiedot & VisaEhdokas, KaistaEhdokas, KuvavisaEhdokas & Korttitiedot, Korttitiedot>;

/** Kuvavisat järjestyksessä, Suomen eläimet ensin. Neljä ensimmäistä pelaamatonta näytetään. Kuvat samat kuin Kuvavisat-sivulla. */
const KUVAVISAT = [
  ["elaimet", "Suomen eläimet", "elaimet-2"], ["linnut", "Suomen linnut", "linnut"], ["kasvit", "Suomen kasvit ja puut", "kasvit-2"], ["rakennukset", "Rakennukset", "rakennukset-2"],
  ["maalaukset", "Maalaukset", "maalaukset"], ["henkilot", "Henkilöt", "henkilot"],
] as const;
/** Päivän visan tilalle näin monta varalla. */
const VARALLA = 12;
/** Vaihda, kun ehdokkaiden muoto tai säännöt muuttuvat. */
const VERSIO = "ehdotusmalli-2-v3", TUNTI_S = 3600, PAIVAN_VISA_S = 600;

/** Kortin tiedot kerralla kaikille, valinnan tiedot (kohde, teema, ryhmä) ennallaan. */
async function korteiksi(l: AiheenVisa[]): Promise<(Korttitiedot & VisaEhdokas)[]> {
  const kortit = new Map((await visojenKortit(l.map((v) => v.rivi))).map((k) => [k.id, k]));
  return l.flatMap(({ rivi, ...v }) => {
    const k = kortit.get(rivi.id);
    return k ? [{ ...v, nimi: k.nimi, href: k.href, kuva: k.kuva, kuvaPos: k.kuvaPos }] : [];
  });
}

async function laske(peli: string, iso: string): Promise<Omit<PelinEhdokkaat, "paivanVisa">> {
  const aihe = pelinAihe(peli);
  const [rivit, kaistat] = await Promise.all([lataaVisat(), haeKaistat(peli, iso)]);
  /* Tyhjää ei jätetä välimuistiin tunniksi. */
  if (!rivit.length) throw new Error("Visalista on tyhjä");
  const [visat, suositut] = await Promise.all([korteiksi(aiheenVisat(rivit, aihe, iso)), korteiksi(yleislista(rivit, VARALLA))]);
  return {
    otsikko: aihe.otsikko, visat, suositut: suositut.map(({ id, nimi, href, kuva, kuvaPos }) => ({ id, nimi, href, kuva, kuvaPos })), ...kaistat,
    kuvavisat: KUVAVISAT.filter(([s]) => peli !== `kuvavisa:${s}`).map(([s, nimi, kuva]) => ({
      id: `kuvavisa-${s}`, pelattu: `kuvavisa:${s}`, nimi, href: `/kuvavisa/${s}${s === "elaimet" ? "?alue=suomi" : ""}`, kuva: `/20/kuvavisat/k/${kuva}.webp`,
    })),
  };
}

export async function haeEhdokkaat(peli: string, iso: string): Promise<PelinEhdokkaat> {
  const [e, paivan] = await Promise.all([
    unstable_cache(() => laske(peli, iso), [VERSIO, peli, iso], { revalidate: TUNTI_S })().catch(() => null),
    /* Sama kaikille peleille. Lyhyempi aika, koska Päivän visa voi vaihtua kesken päivän (uutisreagointi). */
    unstable_cache(async () => { const v = await haePaivanVisaHeti(); if (!v) throw new Error("Ei päivän visaa"); return v; }, [VERSIO, "paivan-visa", iso], { revalidate: PAIVAN_VISA_S })().catch(() => null),
  ]);
  return {
    ...(e ?? { otsikko: pelinAihe(peli).otsikko, visat: [], suositut: [], kuvavisat: [], aihepelit: [], paivanPelit: [] }),
    paivanVisa: paivan && { id: paivan.quizId, nimi: paivan.nimi, href: paivan.href, kuva: paivan.kuva ?? null, kuvaPos: paivan.kuvaPos },
  };
}
