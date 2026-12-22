// VISASIVU 2.0 — etusivun Tiesitkö?-kysymykset visasivujen toisen kokoelman nostona (Heikki 22.12.2026). Lähde on sama
// taulu kuin etusivulla (etusivu_koukut), joten uusi koukku tulee mukaan itsestään. EI_NOSTOON: kortissa kysymykseen
// vastataan heti, joten kuvan on oltava kysymyksen aiheesta eikä se saa paljastaa vastausta tai johtaa harhaan.
import { cache } from "react";
import { getSupabaseListat } from "@/lib/supabase";
import type { Nosto } from "./pilotti";

export type Koukku = Nosto & { kokoelma: string | null; kausi: boolean };

/** Katsottu kuvina 22.12.2026. Avain: visan slug + kysymyksen alku (järjestysnumero voi vaihtua). */
const EI_NOSTOON: Array<[slug: string, alku: string]> = [
  /* Kuva paljastaa vastauksen. */
  ["helsinki-stadin-kovat-pahkinat", "Mikä tekee Helsingin Temppeliaukion"],
  /* Kuvassa toinen laji, vaihtoehto tai paikka kuin kysymyksessä. */
  ["suomen-elaimet-visa", "Mikä on koiraeläimistä"], ["suomen-hyonteiset-pienen-vaen-suuret-temput", "Mikä päiväperhonen"],
  ["suomen-kalat-visa", "Mikä sisävesiemme kala"], ["suomen-linnut-visa", "Mikä ennen tavallinen"],
  ["suomen-marjat-visa", "Minkä suomalaisen metsämarjan"], ["suomen-marjat-visa", "Mikä mustikkaa"],
  ["suomen-pollot-yon-aanettomat-mestarit", "Mikä uhkaa ihmistä"], ["maailman-kylmimmat-kolkat", "Missä kunnassa"],
  /* Kuva ei liity kysymykseen. */
  ["suomenlinna-visa", "Mihin Suomenlinnan kirkon"], ["suomen-itsenaistyminen-visa", "Miksi saksalaisprinssin"],
  ["suomalainen-kansanperinne-ja-taruolennot", "Mitä saunatontulle"], ["suomalainen-design-tunnetko-klassikot", "Mikä oli Alvar Aallon"],
  ["suomen-murteet-ja-slangi", "Mitä vanha Stadin"], ["jarvien-katketyt-ihmeet-visa", "Mikä aiheuttaa Suomen järvillä"],
  ["tunturin-salainen-elama-lappi-visa", "Sopulien"], ["napapiirin-pintaa-syvemmalta-tentti", "Minkä Rovaniemen"],
  ["nurmijarvi-kirjallinen-kunta-visa", "Mitä Nurmijärven"], ["teknologian-ensimmaiset-hetket-visa", "Mitä maailman ensimmäisessä"],
  /* Vain aiheen kannattajille. */
  ["tps-turku-jaakiekko-tietovisa", "Millä lempinimellä"], ["sm-liiga-satakunnan-derby-assat-lukko", "Miksi Lukko"],
  ["sm-liiga-tampereen-derby-ilves-tappara", "Mistä Ilveksen"], ["suomen-hallitukset-ennatyksia-lempinimia-ja-kriiseja", "Millä lempinimellä"],
];

const SAVYT: Record<string, string> = { luonto: "metsa", historia: "talvi", kulttuuri: "metsa", musiikki: "siivet", tv: "siivet", elokuvat: "siivet", urheilu: "talvi" };

type Rivi = {
  kuva: string | null; kuva_pos: string | null; teema: string | null; alkaa: string | null; paattyy: string | null;
  questions: { question_text: string; sort_order: number; quizzes: { slug: string | null; collection: string | null; status: string; questions: Array<{ sort_order: number }> } | null } | null;
};

export const haeKoukut = cache(async (iso: string): Promise<Koukku[]> => {
  const { data } = (await getSupabaseListat()
    ?.from("etusivu_koukut" as never)
    .select("kuva, kuva_pos, teema, alkaa, paattyy, questions(question_text, sort_order, quizzes(slug, collection, status, questions(sort_order)))")
    .order("question_id" as never)
    .limit(500)) ?? { data: null };
  return ((data ?? []) as unknown as Rivi[]).flatMap((r) => {
    const q = r.questions, v = q?.quizzes;
    if (!q || !v?.slug || v.status !== "published" || v.collection === "juhlat") return [];
    if (EI_NOSTOON.some(([slug, alku]) => slug === v.slug && q.question_text.startsWith(alku))) return [];
    const kausi = (!r.alkaa || r.alkaa <= iso) && (!r.paattyy || iso <= r.paattyy);
    /* Kausikysymys (talvi) vain omalla kaudellaan. */
    if (r.teema && !kausi) return [];
    return [{
      slug: v.slug, kokoelma: v.collection, kausi: !!r.teema, savy: SAVYT[v.collection ?? ""] ?? "vesi",
      nro: v.questions.filter((x) => x.sort_order < q.sort_order).length + 1,
      kuva: r.kuva?.replace(/^(\/20\/koukut\/[a-z0-9-]+)\.webp$/, "$1-800.webp"), kuvaPos: r.kuva_pos ?? undefined,
    }];
  });
});
