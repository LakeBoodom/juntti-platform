// PELIN MUUT AIHEET tuloksen seuraavaan peliin (lib/seuraavapeli), vain palvelimella: saman kokoelman aiheet, sitten saman ryhmän ja
// lopuksi muut ryhmät vuorotellen. Aiheet tulevat luettelosta (aiheet.ts), joten kausipakat ja uudet aiheet päivittyvät itse. Kumpi? ja
// Yhdistä käyttävät omaa järjestystään (lib/kumpi15/muutAiheet.ts).
import { helsinginPaiva } from "@/lib/aika";
import { haePakka } from "@/lib/jarjesta/pakat";
import { aiheenKuvio, muodonAiheet, type PeliAihe } from "./aiheet";
import type { MuotoAvain } from "./muodot";

export async function muutAiheetJarjestyksessa(muoto: MuotoAvain, avain: string): Promise<PeliAihe[]> {
  const kaikki = await muodonAiheet(muoto, helsinginPaiva().iso);
  /* Järjestä-pakka, joka ei ole luettelossa: oman kokoelman aiheet ensin, ja niiden ryhmä. */
  const kokoelma = kaikki.find((a) => a.avain === avain)?.kokoelma ?? (muoto === "jarjesta" ? haePakka(avain)?.collection.slug : undefined);
  const oma = kaikki.find((a) => a.avain === avain) ?? kaikki.find((a) => kokoelma && a.kokoelma === kokoelma);
  const muut = kaikki.filter((a) => a.avain !== avain);
  const lahi = muut.filter((a) => oma && a.kokoelma === oma.kokoelma), sama = muut.filter((a) => oma && a.ryhma === oma.ryhma && !lahi.includes(a));
  const loput = muut.filter((a) => !lahi.includes(a) && !sama.includes(a));
  const ryhmat = [...new Set(loput.map((a) => a.ryhma))].map((r) => loput.filter((a) => a.ryhma === r));
  const vuorotellen = Array.from({ length: Math.max(0, ...ryhmat.map((r) => r.length)) }, (_, i) => ryhmat.flatMap((r) => r[i] ?? [])).flat();
  return [...lahi, ...sama, ...vuorotellen];
}

export const toinenAihe = async (muoto: MuotoAvain, avain: string) =>
  (await muutAiheetJarjestyksessa(muoto, avain)).slice(0, 6).map((a) => ({ nimi: a.nimi, href: a.href, kuvio: aiheenKuvio(a) }));
