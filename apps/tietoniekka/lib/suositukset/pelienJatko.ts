// SUOSITTELUMALLI — mitä pelin jälkeen ehdotetaan (Heikki 29.12.2026). ESIKATSELU: kolme peliä, joilla mallia katsotaan ennen
// kuin se viedään muihin. Visat on poimittu suositusmoottorin aiheista (quiz_aiheet) 29.12.2026; kun malli on hyväksytty,
// lista lasketaan yöllä samoin kuin visoille. Kaistat: saman aiheen peli ensin, muuten PELILISTA. Juuri pelattu peli ei ole
// omalla rivillään.
import type { JatkoPromo } from "@/components/tn20/jatko/PelinJatko";
import { haeMegavisa } from "@/lib/kokoelmat/runko3/data";
import { sopivat, type PromoAvain } from "@/lib/kokoelmat/runko3/promot";
import { megavisaPromo, mikaMaaPromo, omaPromo } from "@/lib/promo/data";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { paivanKumpi } from "@/lib/visa3/pelit";

/** Pelilista järjestyksessä, jos samasta aiheesta ei ole toista peliä. */
export const PELILISTA = ["aikamatka", "kerrostalokyttaaja", "kumpi", "mika-maa"] as const;
export type Kaistapeli = (typeof PELILISTA)[number] | `kumpi:${string}` | `mega:${string}`;

export type PelinJatkoRivi = { otsikko: string; /** Visojen slugit, enintään kuusi. */ visat: string[]; kaistat: [Kaistapeli, Kaistapeli] };
export const PELIEN_JATKO = {
  "kumpi:jalkapallo": {
    otsikko: "Jalkapallo",
    visat: ["suomalaiset-euroopassa-hjk", "mestarien-liiga-suomalaiset", "suomalaiset-valioliigassa-sisu-visa", "jari-litmanen-lahden-taituri", "suomalaiset-euroopassa-historia", "sami-hyypia-anfieldin-suomalaissankari"],
    kaistat: ["mega:valioliiga-megavisa", "aikamatka"],
  },
  "mika-maa": {
    otsikko: "Matkakohteet",
    visat: ["kanariansaaret-tiedatko-tarpeeksi", "tiedatko-lontoosta-kaiken", "valimeren-saaret-visa-tunnetko-saaristot", "maailman-syrjaisimmat-paikat", "tallinna-tietovisa", "new-york-big-apple"],
    kaistat: ["kumpi:matkakohteet", "aikamatka"],
  },
  /* Peli ilman aihetta: suosituimmat visat, yksi kokoelmaa kohti, ei päättyneen kauden visoja. */
  aikamatka: {
    otsikko: "Suosituimmat visat",
    visat: ["oulu-tervan-tuoksua-merikosken-kohinaa", "eppu-normaali-tietovisa", "kookoo-kiekko-kimpassa-tietovisa", "suomen-suurpedot-visa-tunnetko-huippupedot", "kummeli-visa", "suomen-presidentit-visa"],
    kaistat: ["kerrostalokyttaaja", "kumpi"],
  },
} satisfies Record<string, PelinJatkoRivi>;
export type JatkoPeli = keyof typeof PELIEN_JATKO;

/** Sivuston oma promo samoilla teksteillä ja kuvilla kuin kokoelmasivuilla. */
const oma = (avain: PromoAvain) => sopivat({ promot: [avain], pelit: { otsikko: "" } })[0];

async function haePromo(peli: Kaistapeli, iso: string): Promise<Pelipromo | null> {
  if (peli.startsWith("kumpi:")) return paivanKumpi(peli.slice(6), iso);
  if (peli.startsWith("mega:")) { const m = await haeMegavisa(peli.slice(5), iso); return m && megavisaPromo(m); }
  if (peli === "kumpi") return paivanKumpi("yleisvisa", iso);
  if (peli === "mika-maa") return mikaMaaPromo(iso);
  const p = oma("aikamatka");
  return p ? omaPromo(p, { saaniekka: null, kelikamera: null }, iso) : null;
}

/** Peli leveänä kaistana. Kerrostalokyttääjällä on oma banneri. null = ei nyt pelattavissa, kaista jää pois. */
export async function haeKaista(peli: Kaistapeli, iso: string): Promise<JatkoPromo | null> {
  if (peli === "kerrostalokyttaaja") { const banneri = oma(peli); return banneri ? { banneri } : null; }
  const promo = await haePromo(peli, iso).catch(() => null);
  return promo && { promo };
}
