// PELIN EHDOTUKSET (suosittelumalli, Heikki 29.12.2026): kaikille peleille samat osiot samassa järjestyksessä. Visat samasta
// aiheesta, pelikaista, Päivän visa ja kuvavisat (Suomen eläimet ensin), toinen pelikaista ja kokoelmat. Asettelu: PelinJatko.tsx.
// Mitä aiheosiossa ja kaistoilla on, tulee pelin rivistä (lib/suositukset/pelienJatko.ts); Sääniekalla on oma rivinsä.
import PelinJatko, { type JatkoOsio, type JatkoPromo } from "./PelinJatko";
import { helsinginPaiva } from "@/lib/aika";
import { KOKOELMA_KORTIT } from "@/lib/kokoelmat/rekisteri";
import type { RunkoVisa } from "@/lib/kokoelmat/tyypit";
import { haePaivanVisaHeti } from "@/lib/visa2/data";

/** Kuvavisat, Suomen eläimet ensin. Kuvat samat kuin Kuvavisat-sivulla. */
const KUVAVISAT = [["elaimet", "Suomen eläimet", "elaimet-2"], ["linnut", "Suomen linnut", "linnut"], ["kasvit", "Suomen kasvit ja puut", "kasvit-2"], ["rakennukset", "Rakennukset", "rakennukset-2"]] as const;

export const jatkoVisa = (v: Pick<RunkoVisa, "id" | "slug" | "nimi" | "href" | "kuva" | "kuvaPos">): RunkoVisa => ({ ...v, meta: "", playCount: 0 });

export default async function PelinEhdotukset({ mitta, aihe, kaistat, kokoelmat = true }: {
  /** Mittauksen lähde. */
  mitta: string;
  aihe: JatkoOsio;
  /** Ensimmäinen ja toinen pelikaista. null = ei näytettävää. */
  kaistat: [JatkoPromo | null, JatkoPromo | null];
  /** Kokoelmat linkkeinä lopussa. */
  kokoelmat?: boolean;
}) {
  const { iso } = helsinginPaiva(), [eka, toka] = kaistat;
  const paivan = await haePaivanVisaHeti().catch(() => null);
  const pari: JatkoOsio[] = [
    { slug: "paivan-visa", otsikko: "Päivän visa", visat: paivan ? [jatkoVisa({ id: paivan.quizId, slug: "paivan-visa", nimi: paivan.nimi, href: paivan.href, kuva: paivan.kuva ?? null, kuvaPos: paivan.kuvaPos })] : [] },
    { slug: "kuvavisat", otsikko: "Kuvavisat", visat: KUVAVISAT.map(([s, nimi, kuva]) => jatkoVisa({ id: `kuvavisa-${s}`, slug: s, nimi, href: `/kuvavisa/${s}${s === "elaimet" ? "?alue=suomi" : ""}`, kuva: `/20/kuvavisat/k/${kuva}.webp` })) },
  ];
  const suositut = KOKOELMA_KORTIT.filter((k) => k.avoin !== false).sort((a, b) => a.suosio - b.suosio).slice(0, 7);
  return (
    <PelinJatko
      lohkot={[{ osiot: [aihe] }, ...(eka ? [eka] : []), { osiot: pari }, ...(toka ? [toka] : [])]} mitta={mitta} iso={iso}
      linkit={kokoelmat ? { otsikko: "Kokoelmat", linkit: [...suositut.map(({ nimi, href }) => ({ nimi, href })), { nimi: "Kaikki kokoelmat", href: "/kokoelmat" }] } : undefined}
    />
  );
}
