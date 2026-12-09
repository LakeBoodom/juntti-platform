// KOKOELMAREKISTERI — kaikki kokoelmasivut yhdessä paikassa (runko §1, 19.10.2026).
// - MESTARUUDET: yksi kokoelmasivu = yksi mestaruus (Heikki 19.10.2026, 16 kpl). Metapelin tekninen
//   toteutus lukee jaon tästä, ei quizzes.collection-kentästä. Aktivoidaan vasta, kun pisteytys,
//   saavutukset ja rekisteröityminen otetaan käyttöön (METAPELI_ENABLED). Nimet, joita CD ei vielä
//   antanut, ovat työnimiä (tähtimerkintä poistettu näkyvistä nimistä 26.10.2026).
// - KORTIT: V7 "Lisää kokoelmia" -kortti (kuva 4/3, nimi, visamäärä) ja automaattisen naapurivalinnan
//   pohja (S6: sama pääteema, sitten suosituimmat; suosio = järjestysluku, 1 = suosituin).
import type { Pääteema } from "./tyypit";
import { EUROVIISUT_JULKAISTU } from "@/lib/euroviisutJulkaisu";
import { NOSTALGIA_JULKAISTU } from "@/lib/nostalgiaJulkaisu";

export type KokoelmaKortti = {
  slug: string;
  nimi: string;
  href: string;
  img: string;
  pos?: string;
  teema: Pääteema;
  suosio: number;
  /** Mestaruus: nimi, ikoni (merkkipohjan avain) ja väri. */
  mastery: { name: string; icon: string; color: string };
  /** false = sivu ei vielä auki (alle 3 julkaistua visaa) → ei V7-naapuriksi. */
  avoin?: boolean;
};

export const KOKOELMA_KORTIT: KokoelmaKortti[] = [
  { slug: "tunnetut-henkilot", nimi: "Tunnetut henkilöt", href: "/kokoelma/tunnetut-henkilot", img: "/20/etusivu/aihe-tunnetut-henkilot.webp", teema: "viihde", suosio: 1, mastery: { name: "Henkilöniekka", icon: "henkilo", color: "#C9A96A" } },
  { slug: "urheilu", nimi: "Urheilu", href: "/kokoelma/urheilu", img: "/20/etusivu/aihe-urheilu.webp", teema: "urheilu", suosio: 2, mastery: { name: "Urheiluniekka", icon: "urheilu", color: "#B6FF3C" } },
  { slug: "tv", nimi: "TV ja suoratoisto", href: "/kokoelma/tv", img: "/20/etusivu/aihe-tv.webp", teema: "viihde", suosio: 3, mastery: { name: "Sarjaniekka", icon: "tv", color: "#FF3D9E" } },
  { slug: "elokuvat", nimi: "Elokuvat", href: "/kokoelma/elokuvat", img: "/20/etusivu/aihe-elokuvat.webp", teema: "viihde", suosio: 4, mastery: { name: "Elokuvaniekka", icon: "elokuva", color: "#FF5C3D" } },
  { slug: "musiikki", nimi: "Musiikki", href: "/kokoelma/musiikki", img: "/20/etusivu/aihe-musiikki.webp", teema: "viihde", suosio: 5, mastery: { name: "Musiikkiniekka", icon: "musiikki", color: "#A855F7" } },
  { slug: "historia", nimi: "Historia", href: "/kokoelma/historia", img: "/20/etusivu/aihe-historia.webp", teema: "tieto", suosio: 6, mastery: { name: "Historianiekka", icon: "historia", color: "#E8A320" } },
  { slug: "jaakiekko", nimi: "Jääkiekko", href: "/kokoelma/jaakiekko", img: "/20/etusivu/aihe-jaakiekko.webp", teema: "urheilu", suosio: 7, mastery: { name: "Kiekkoniekka", icon: "kiekko", color: "#4FD1F5" } },
  { slug: "jalkapallo", nimi: "Jalkapallo", href: "/kokoelma/jalkapallo", img: "/20/etusivu/aihe-jalkapallo.webp", teema: "urheilu", suosio: 8, mastery: { name: "Futisniekka", icon: "pallo", color: "#35D6A0" } },
  { slug: "kaupungit", nimi: "Suomen kaupungit", href: "/kokoelma/kaupungit", img: "/20/etusivu/aihe-kaupungit.webp", teema: "tieto", suosio: 9, mastery: { name: "Kaupunkiniekka", icon: "kaupunki", color: "#E8A320" } },
  { slug: "matkakohteet", nimi: "Maantieto", href: "/kokoelma/matkakohteet", img: "/20/maantieto/suomen-majakat-kortti.webp", pos: "56% 50%", teema: "tieto", suosio: 10, mastery: { name: "Maantietoniekka", icon: "kompassi", color: "#46D6C8" } },
  { slug: "luonto", nimi: "Luonto", href: "/kokoelma/luonto", img: "/20/etusivu/aihe-luonto.webp", teema: "tieto", suosio: 11, mastery: { name: "Luontoniekka", icon: "luonto", color: "#3FBF7F" } },
  { slug: "kulttuuri", nimi: "Kulttuuri", href: "/kokoelma/kulttuuri", img: "/20/etusivu/aihe-kulttuuri.webp", teema: "viihde", suosio: 12, mastery: { name: "Kulttuuriniekka", icon: "kulttuuri", color: "#E8A320" } },
  { slug: "vaalit", nimi: "Vaalit ja politiikka", href: "/kokoelma/vaalit", img: "/20/vaalit/hero-kortti.webp", pos: "center 45%", teema: "tieto", suosio: 13, mastery: { name: "Vaaliniekka", icon: "vaalit", color: "#B4A5FF" } },
  { slug: "tiede", nimi: "Tiede ja teknologia", href: "/kokoelma/tiede", img: "/20/etusivu/aihe-tiede.webp", teema: "tieto", suosio: 14, mastery: { name: "Tiedeniekka", icon: "tiede", color: "#4FD1FF" } },
  { slug: "juhlat", nimi: "Juhlat ja pyhät", href: "/kokoelma/juhlat", img: "/20/etusivu/aihe-juhlat.webp", teema: "viihde", suosio: 15, mastery: { name: "Juhlaniekka", icon: "juhla", color: "#E8A320" } },
  { slug: "kuvavisat", nimi: "Kuvavisat", href: "/kokoelma/kuvavisat", img: "/20/kokoelmakortit/kuvavisat.webp", teema: "tieto", suosio: 16, mastery: { name: "Kuvaniekka", icon: "kuva", color: "#4C9AFF" } },
  /* Euroviisut (runko vaihe 2, 19.10.2026): ensimmäinen pelkästä asetuksesta syntynyt kokoelma. Avoin julkaisukytkimellä
     (julkaistu 8.12.2026, Heikki: myös etusivun Pelaa aiheittain -kortteihin, ei muita etusivunostoja ennen UMK:ta).
     Kortin kuva = kokoelman herokuva (Basel 2025) etusivun aihekortin kokoon. */
  { slug: "euroviisut", nimi: "Euroviisut", href: "/kokoelma/euroviisut", img: "/20/etusivu/aihe-euroviisut.webp", teema: "viihde", suosio: 17, mastery: { name: "Viisuniekka", icon: "viisut", color: "#FB7185" }, avoin: EUROVIISUT_JULKAISTU },
  /* Nostalgia – Muistojen Suomi (Heikki 9.12.2026): avoin vasta julkaisukytkimellä, esikatselussa aina (auki-lista).
     Kortin kuva toistaiseksi Aikamatkan 1980-luvun kuva (Hurriganes Kaivopuistossa), kunnes oma herokuva valmistuu. */
  { slug: "nostalgia", nimi: "Nostalgia", href: "/kokoelma/nostalgia", img: "/20/aikamatka/vuosikymmenet/1980-640.webp", teema: "viihde", suosio: 18, mastery: { name: "Muistoniekka", icon: "nostalgia", color: "#F0A24B" }, avoin: NOSTALGIA_JULKAISTU },
];

export const kokoelmaKortti = (slug: string) => KOKOELMA_KORTIT.find((k) => k.slug === slug) ?? null;

/** V7: asetuksen naapurit tai automaattinen valinta (S6): sama pääteema ensin, sitten suosituimmat. */
/** auki: kokoelmat, joiden avoin: false ohitetaan nyt (Euroviisut esikatselussa tai kun julkaistuja on ≥ 3). */
export function naapurit(slug: string, related?: string[], auki: string[] = []): KokoelmaKortti[] {
  const nakyy = (k: KokoelmaKortti) => k.avoin !== false || auki.includes(k.slug);
  if (related?.length) return related.map(kokoelmaKortti).filter((k): k is KokoelmaKortti => Boolean(k) && nakyy(k!)).slice(0, 3);
  const oma = kokoelmaKortti(slug);
  return KOKOELMA_KORTIT.filter((k) => k.slug !== slug && nakyy(k))
    .sort((a, b) => Number(b.teema === oma?.teema) - Number(a.teema === oma?.teema) || a.suosio - b.suosio)
    .slice(0, 3);
}
