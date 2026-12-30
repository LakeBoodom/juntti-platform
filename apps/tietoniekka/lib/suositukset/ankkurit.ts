// ANKKURIT (ehdotusmalli, kierros 2, Heikki 30.12.2026): kokoelman 3–4 visaa, jotka sopivat kenelle tahansa aiheesta kiinnostuneelle.
// Ne ovat visarivin kärjessä, ja niiden järjestys vaihtuu päivittäin. Luettelo on ehdotus, jonka Heikki hyväksyy. `kohteet` = tunnetuimmat
// kohdevisat järjestyksessä: niistä täydennetään, kun yleisiä visoja on vähän. `lisa` = muussa kokoelmassa oleva aiheeseen kuuluva visa.
import { juhlaKalenteri, pvm } from "@/lib/juhlat";
import { visanKoti } from "@/lib/visanKokoelma";
import type { Visarivi } from "@/lib/visa3/samasta";

export type Kokoelmarivi = { ankkurit: string[]; kohteet?: string[]; lisa?: string[] };

export const ANKKURIT: Record<string, Kokoelmarivi> = {
  jaakiekko: {
    ankkurit: ["sm-liiga-finaalidraamat", "leijonat-mm-2026-kulta", "suomalaiset-nhl-ennatykset", "jaakiekon-sekavisa"],
    kohteet: ["tappara-tampere-kirvesrinnat-tietovisa", "hifk-helsinki-punavalkoiset-tietovisa", "karpat-tietovisa-legendat", "tps-turku-jaakiekko-tietovisa", "jokerit-helsinki-liigahistoria-tietovisa", "ilves-tampere-keltamustat-tietovisa"],
  },
  jalkapallo: {
    ankkurit: ["huuhkajat-historia", "suomalaiset-valioliigassa-sisu-visa", "mestarien-liiga-suomalaiset", "mm-finaalit-jalkapallo"],
    kohteet: ["manchester-united-seuravisa", "liverpool-fc-legendat", "euroopan-suurseurat-barcelona", "euroopan-suurseurat-real-madrid", "arsenal-fc-legendat"],
  },
  urheilu: { ankkurit: ["formula1-suuri-tietovisa", "rallin-mm-sarja-historia-huippuhetket-visa", "suomalaiset-talviolympiahetket-visa", "urheilun-sekavisa"] },
  euroviisut: { ankkurit: ["euroviisut-tosifaneille", "suomi-euroviisuissa", "umk-uuden-musiikin-kilpailu", "euroviisut-kautta-aikojen"], kohteet: ["kaarija-euroopan-valloittanut-villi-kortti", "lordi-hirviot-haltuun"] },
  musiikki: {
    ankkurit: ["musiikin-sekavisa", "suomirock-80-luvulla", "suomalaisen-musiikin-historia", "euroviisujen-sekavisa"], lisa: ["suomalaisen-musiikin-historia"],
    kohteet: ["eppu-normaali-tietovisa", "abba-tietovisa", "apulanta-bandi-tietovisa", "taylor-swift-visa-tunnetko-supertahden", "nightwish-visa-sinfoninen-metalli", "pmmp-visa-rusketusraidat"],
  },
  tv: {
    ankkurit: ["tv-sarjojen-sekavisa", "suomalaiset-sketsiklassikot", "ulkomaiset-tv-sarjat-joita-suomi-katsoi", "tv-visailujen-kulta-aika"],
    kohteet: ["salkkarit-salatut-elamat-tietovisa", "frendit-visa-tunnetko-jengin", "putous-visa-tunnetko-sketsisuosikin", "simpsonit-visa-tunnetko-springfieldin-perheen", "kummeli-visa"],
  },
  elokuvat: {
    ankkurit: ["elokuvien-sekavisa", "suomalaisen-elokuvan-historia"], lisa: ["suomalaisen-elokuvan-historia"],
    kohteet: ["uuno-turhapuro-elokuvat", "titanic-elokuva-tiedatko-kaiken", "james-bond-elokuvat", "star-wars-tietovisa", "talvisota-sotaklassikko", "harry-potter-elokuvavisa", "kummiseta-corleonen-perhe", "forrest-gump-elamantarina"],
  },
  kaupungit: {
    ankkurit: ["suomen-kaupunkien-sekavisa", "suomen-vanhat-kaupungit-visa", "suomen-kolme-legendaarista-linnaa"], lisa: ["suomen-vanhat-kaupungit-visa", "suomen-kolme-legendaarista-linnaa"],
    kohteet: ["helsinki-stadin-kovat-pahkinat", "tampere-visa-savupiippujen-kaupunki", "aurajoen-arvoitukset-turku-visa", "oulu-tervan-tuoksua-merikosken-kohinaa", "napapiirin-pintaa-syvemmalta-tentti", "suomen-ateena-jyvaskyla-tietovisa", "kuopio-viantaen-syvalta-savosta", "espoo-viiden-keskustan-kaupunki"],
  },
  /* Kokoelmassa on vain henkilövisoja: tunnetuimmat eri aloilta, ei samaa alaa peräkkäin. */
  "tunnetut-henkilot": {
    ankkurit: ["urho-kekkonen", "kimi-raikkonen-radan-tyyni-mestari", "elvis-presley-rekankuljettajasta-rock-and-rollin-kuninkaaksi", "albert-einstein-fyysikko-ja-viulisti"],
    kohteet: [
      "teemu-selanne-suomalainen-salama", "armi-kuusela-muhokselta-maailman-huipulle", "tarja-halonen", "samuli-edelmann-mies-monelta-kantilta", "matti-nykanen-legenda-maelta", "sofi-oksanen-palkittu-kirjailija-oopperalibretisti",
      "jari-litmanen-lahden-taituri", "charlie-chaplin-naurua-valkokankaalla", "sanna-marin-nuori-paaministeri", "paul-mccartney-legenda-tunnetuksi",
    ],
  },
  luonto: { ankkurit: ["suomen-elaimet-visa", "suomen-linnut-visa", "suomen-marjat-visa", "suomen-kansallispuistot-visa"] },
  historia: { ankkurit: ["suomen-historia-lapileikkaus", "talvisota-visa", "suomen-itsenaistyminen-visa", "historian-sekavisa"] },
  tiede: { ankkurit: ["tiedemyyttien-tarkastus-visa", "kehosi-katketyt-kummallisuudet", "nerokkaita-oivalluksia-ja-onnekkaita-sattumia", "tieteen-sekavisa"] },
  kulttuuri: { ankkurit: ["suomalaisen-kirjallisuuden-klassikot", "suomen-tunnetuimmat-taideteokset", "suomalainen-design-tunnetko-klassikot", "kulttuurin-sekavisa"] },
  matkakohteet: {
    ankkurit: ["maantiedon-sekavisa", "maailman-korkeimmat-rakennukset-visa", "valimeren-saaret-visa-tunnetko-saaristot", "maailman-syrjaisimmat-paikat"],
    kohteet: ["kanariansaaret-tiedatko-tarpeeksi", "tiedatko-lontoosta-kaiken", "tallinna-tietovisa", "rooma-ikuinen-kaupunki", "new-york-big-apple"],
  },
  vaalit: {
    ankkurit: ["eduskuntavaalit-perusasiat-visa", "suomen-presidentit-visa", "punakynasta-aaniharavaan-eduskuntavaalien-historia", "suomen-hallitukset-ennatyksia-lempinimia-ja-kriiseja"], lisa: ["suomen-presidentit-visa"],
  },
  nostalgia: { ankkurit: ["nostalgiavisa-80-ja-90-luku", "suomi-1980-luvulla", "90-luvun-suomi-arki-ja-ilmiot", "markka-ajan-suomi"] },
  /* Ankkurit kauden mukaan (juhlienAnkkurit). */
  juhlat: { ankkurit: [] },
};

const YMPARI_VUODEN = "ympari-vuoden", JUHLAN_ANKKUREITA = 4;
/** Juhlien visat kalenterin järjestyksessä: kauden juhla, sitä seuraavat ja juuri ennen loppua ympäri vuoden sopivat. Joululista ei sovi juhannukseen. */
export function juhlatJarjestyksessa(visat: Visarivi[], iso: string): { ankkurit: Visarivi[]; muut: Visarivi[] } {
  const [v, kk, pv] = iso.split("-").map(Number);
  const slugilla = new Map(visat.map((x) => [x.slug, x]));
  const aina = visat.filter((x) => x.section_tags?.includes(YMPARI_VUODEN));
  /* Yksi visa juhlaa kohti kierroksella, jotta seuraava iso juhla ei täytä riviä yksin. */
  const juhlat = juhlaKalenteri(pvm(v, kk, pv), new Set(slugilla.keys() as Iterable<string>)).map((j) => j.julkaistut.flatMap((s) => slugilla.get(s) ?? [])).filter((l) => l.length);
  const tulevat: Visarivi[] = [];
  for (let i = 0; juhlat.some((l) => l[i]); i++) for (const l of juhlat) if (l[i] && !tulevat.includes(l[i])) tulevat.push(l[i]);
  const kausi = tulevat.filter((x) => !aina.includes(x));
  const ankkurit = [...kausi.slice(0, JUHLAN_ANKKUREITA - Math.min(2, aina.length)), ...aina.slice(0, 2)];
  return { ankkurit, muut: visat.filter((x) => !ankkurit.includes(x)).sort((a, b) => jarj(kausi, a) - jarj(kausi, b)) };
}
const jarj = (l: Visarivi[], v: Visarivi) => { const i = l.indexOf(v); return i < 0 ? l.length : i; };

const tagissa = (v: Visarivi, ...t: string[]) => !!v.section_tags?.some((x) => t.includes(x));
/** Jalkapalloa on kannassa myös urheilun alla: Mestarien liiga, suurseurat ja suomalaisseurat Euroopassa. */
const onJalkapalloa = (v: Visarivi) => visanKoti(v).key === "jalkapallo" || v.slug === "jalkapallon-sekavisa" || tagissa(v, "mestarien-liiga", "suurseurat", "suomalaiset-euroopassa");

/** Kuuluuko visa aiheeseen. Nostalgian visat kuuluvat myös alkuperäiseen aiheeseensa (Kummeli on tv-sarja). */
export function kuuluuAiheeseen(v: Visarivi, kokoelma: string): boolean {
  if (ANKKURIT[kokoelma]?.lisa?.includes(v.slug ?? "")) return true;
  const koti = visanKoti(v).key;
  switch (kokoelma) {
    case "jalkapallo": return onJalkapalloa(v);
    case "urheilu": return koti === "urheilu" && !onJalkapalloa(v);
    case "jaakiekko": return koti === "jaakiekko" || tagissa(v, "leijonat");
    case "nostalgia": return koti === "nostalgia" || tagissa(v, "nostalgia");
    case "euroviisut": return v.slug === "euroviisujen-sekavisa" || !!v.section_tags?.some((t) => t.startsWith("euroviisu"));
    case "tv": return koti === "tv" || v.category === "tv-sarjat";
    case "elokuvat": return koti === "elokuvat" || v.category === "elokuvat";
    case "musiikki": return koti === "musiikki" || v.category === "musiikki";
    default: return koti === kokoelma;
  }
}
