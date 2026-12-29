// YHDISTÄ — pelin arvonta siemenestä: sama siemen, sama peli (jaettu linkki, promo). Puhdas moduuli.
// Jokaiseen erään viisi paria erätyypin varastosta ja 0, 1 tai 2 ylimääräistä faktaa saman varaston käyttämättömistä pareista.
import { aiheSlugilla, type Aihe } from "@/lib/kumpi15/aiheet";
import { ERASSA } from "@/lib/kumpi15/mitalit";
import { sekoitaSiemenella, siemen as rngSiemenesta } from "@/lib/jarjesta/siemen";
import { TASOT, type Eratyyppi, type PelinEra, type Taso } from "./tyypit";

/** Erätyyppi kelpaa peliin, kun siinä on viisi paria ja enimmillään kaksi ylimääräistä faktaa. */
export const VARASTO_VAHINTAAN = 7;
export const YLIMAARAISIA: Record<Taso, number> = { helppo: 0, tiukka: 1, hiuksenhieno: 2 };

/** Kannan kokoelma-avain. Kannassa Tähdet ja legendat on "tahdet", aiheissa kokoelman slug. */
const KANNASSA: Record<string, string> = { "tunnetut-henkilot": "tahdet" };
const kokoelmanAvain = (slug: string) => KANNASSA[slug] ?? slug;
const avaimenAihe = (avain: string) => aiheSlugilla(Object.keys(KANNASSA).find((s) => KANNASSA[s] === avain) ?? avain);

const tasolla = (erat: Eratyyppi[], slug: string, taso: Taso) =>
  erat.filter((e) => e.kokoelma === kokoelmanAvain(slug) && e.taso === taso && e.parit.length >= VARASTO_VAHINTAAN);

/** Kokoelma on pelattavissa, kun jokaisella tasolla on kelpaava erätyyppi. Yleisvisa vaatii kolme pelattavaa kokoelmaa. */
export function pelattavat(erat: Eratyyppi[], aiheet: Aihe[]): Aihe[] {
  const kokoelmat = aiheet.filter((a) => a.kokoelma && TASOT.every((t) => tasolla(erat, a.slug, t).length));
  return aiheet.filter((a) => (a.kokoelma ? kokoelmat.includes(a) : kokoelmat.length >= TASOT.length));
}

const kuuluu = (teksti: string, osa: string) => teksti.toLocaleLowerCase("fi").includes(osa.toLocaleLowerCase("fi"));

export function arvoErat(erat: Eratyyppi[], aihe: Aihe, siemen: string, aiheet: Aihe[]): PelinEra[] | null {
  const rng = rngSiemenesta(siemen);
  const sekoita = <T,>(a: T[]) => sekoitaSiemenella(a, rng);
  const lahteet = aihe.kokoelma ? TASOT.map(() => aihe.slug) : sekoita(pelattavat(erat, aiheet).filter((a) => a.kokoelma).map((a) => a.slug)).slice(0, TASOT.length);
  if (lahteet.length < TASOT.length) return null;
  const nahty: string[] = [];
  const peli: PelinEra[] = [];
  for (const [i, taso] of TASOT.entries()) {
    const era = sekoita(tasolla(erat, lahteet[i], taso))[0];
    const kuvio = era && avaimenAihe(era.kokoelma)?.kuvio;
    if (!kuvio) return null;
    // Aiemmassa erässä näkynyt nimi tai fakta ei saa toistua, jos varasto riittää: se antaisi vastauksen.
    const toistuu = (x: string) => nahty.some((n) => kuuluu(n, x) || kuuluu(x, n));
    const pooli = sekoita(era.parit);
    const jarjestys = [...pooli.filter((p) => !toistuu(p.kohde) && !toistuu(p.fakta)), ...pooli.filter((p) => toistuu(p.kohde) || toistuu(p.fakta))];
    const parit = jarjestys.slice(0, ERASSA);
    const faktat = jarjestys.slice(0, ERASSA + YLIMAARAISIA[taso]);
    nahty.push(...parit.map((p) => p.kohde), ...faktat.map((p) => p.fakta));
    peli.push({
      nimi: era.nimi, kysymys: era.kysymys, kuvio, kuvana: era.kuvana,
      kohteet: sekoita(parit).map((p) => ({ id: p.id, nimi: p.kohde, kuva: era.kuvana ? null : p.kuva })),
      // Aakkosjärjestys ei kerro parista mitään. Kuvaerässä järjestys on arvottu, koska aakkoset kertoisivat nimen.
      faktat: (era.kuvana ? sekoita(faktat) : [...faktat].sort((a, b) => a.fakta.localeCompare(b.fakta, "fi"))).map((p) => ({ id: p.id, teksti: era.kuvana ? "" : p.fakta, kuva: era.kuvana ? p.faktaKuva : null })),
    });
  }
  return peli;
}
