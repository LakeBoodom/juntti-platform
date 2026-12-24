// JUHLAT-KOKOELMAN osiot (20.10.2026, kokoelmarunko 3 24.12.2026). Osiot rakennetaan päivästä: meneillään olevan kauden
// juhla ensin, sitten juhlat lähimmästä vuoden eteenpäin (lib/juhlat.ts juhlaKalenteri), lopuksi "Ympäri vuoden". Visat
// osioihin quizzes.section_tags-tagista (= juhlan slug, migraatio 20261119_juhlat_tagit); yhteinen visa näkyy vain
// lähimmässä juhlassa.
import type { Kokoelma, KokoelmaOsio } from "./tyypit";
import { kokoelmaKortti } from "./rekisteri";
import { lyhyt, type Esiintyma } from "@/lib/juhlat";

/** Juhlan pääkuvan 800 px versio (public/20/juhlat/<nimi>-800.webp). */
const kevyt = (src: string) => src.replace(/(?<!-800)\.webp$/, "-800.webp");

export const YMPARI_VUODEN = "ympari-vuoden";
/** Isän- ja äitienpäivällä on yhteinen visa. */
const osionNimi = (o: Esiintyma) => (o.slug === "isanpaiva" || o.slug === "aitienpaiva" ? "Äiti- ja isänpäivä" : o.nimi);

/** @param kausi Meneillään olevan kauden juhla (slug), jonka osio tulee ensimmäiseksi. */
export function juhlatKokoelma(kalenteri: Esiintyma[], kausi: string | null): Kokoelma {
  /* Joulun aikaan sama juhla voi olla kalenterissa kahdesti (tämä ja ensi vuosi): lähin jää. */
  const juhlat = kalenteri.filter((o, i) => kalenteri.findIndex((x) => x.slug === o.slug) === i);
  const sections: KokoelmaOsio[] = [...juhlat.filter((o) => o.slug === kausi), ...juhlat.filter((o) => o.slug !== kausi)]
    .map((o) => ({ slug: o.slug, title: osionNimi(o), vuodet: lyhyt(o.alku) }));
  const { mastery } = kokoelmaKortti("juhlat")!;
  return {
    slug: "juhlat",
    nimi: "Juhlat ja pyhät",
    eyebrow: "",
    title: "Juhlat ja ", highlight: "pyhät",
    ingress: "Joulusta vappuun, halloweenista itsenäisyyspäivään – tiedät, milloin juhlitaan, mutta tiedätkö miksi?",
    accent: mastery.color,
    hero: { image: "/20/kokoelmakortit/juhlat.webp", alt: "Juhlat" },
    cta: "suosituin",
    osiotNimi: "Juhlat",
    sections: [...sections, { slug: YMPARI_VUODEN, title: "Juhlia ympäri vuoden" }],
    uniikitOsiot: true,
    lapset: true,
    /* Korttikuvat: juhlakuvien valmiit 800 px versiot (1600 px alkuperäiset painoivat 1,8 Mt, 20.10.2026). */
    kuvaKevyt: (src) => (src.startsWith("/20/juhlat/") ? kevyt(src) : src),
    related: ["kulttuuri", "historia", "tv"],
    mastery: { name: mastery.name, icon: "juhla" },
    haku: { collection: "juhlat" },
  };
}
