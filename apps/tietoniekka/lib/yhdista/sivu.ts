// YHDISTÄ — sivujen palvelinapurit: pelattavat aiheet, pelin arvonta ja promon kysymys.
import { AIHEET, aiheTeemalle, type Aihe } from "@/lib/kumpi15/aiheet";
import { pisinSana } from "@/lib/kokoelmat/data";
import { arvoErat, pelattavat } from "./arvonta";
import { haeErat } from "./data";
import type { PelinEra } from "./tyypit";

export const yhdistaHref = (aihe: Pick<Aihe, "slug">) => `/yhdista/${aihe.slug}`;

export const pelattavatAiheet = async (): Promise<Aihe[]> => pelattavat(await haeErat(), AIHEET);

export const arvoYhdista = async (aihe: Aihe, siemen: string): Promise<PelinEra[] | null> => arvoErat(await haeErat(), aihe, siemen, AIHEET);

/** Promon kuva-alue: ensimmäisen erän kysymys ja kolme paria. `parit[0]` näytetään yhdistettynä, muut ristissä.
 *  Ylimpänä lyhyimmät tekstit, jotta kapea kortti ei täyty. null = kokoelma ei ole vielä pelattavissa. */
export type YhdistaNosto = { aihe: Aihe; siemen: string; nimi: string; kysymys: string; parit: [string, string][] };
export async function yhdistaNosto(teema: string, iso: string): Promise<YhdistaNosto | null> {
  const aihe = aiheTeemalle(teema);
  if (!aihe) return null;
  const erat = await haeErat();
  if (!pelattavat(erat, AIHEET).includes(aihe)) return null;
  const sarja = `promo-${iso}`;
  const era = arvoErat(erat, aihe, sarja, AIHEET)?.[0];
  if (!era) return null;
  const fakta = new Map(era.faktat.map((f) => [f.id, f.teksti]));
  /* Ensin parit, joissa on lyhyimmät sanat: kapein kortti näyttää 12 px:n tekstillä noin 12 merkin sanan. Valmis pari saa niistä
     lyhyimmän, koska merkki vie siltä tilaa. */
  const parit = era.kohteet.map((k): [string, string] => [k.nimi, fakta.get(k.id) ?? ""]);
  const pituus = ([k, f]: [string, string]) => Math.max(pisinSana(k), pisinSana(f), 11) * 100 + k.length + f.length;
  const [valmis, ...muut] = parit.sort((a, b) => pituus(a) - pituus(b)).slice(0, 3).sort((a, b) => pisinSana(a[1]) - pisinSana(b[1]));
  return { aihe, siemen: sarja, nimi: era.nimi, kysymys: era.kysymys, parit: [valmis, ...muut] };
}
