// JAKOKORTTIEN HENKILÖKUVAT (Jakotekstit v4 §4, 7.11.2026): "Jakokorteissa ei käytetä henkilökuvia." Visan oma kuva on
// usein valokuva tunnetusta ihmisestä (artisti lavalla, pelaaja, poliitikko). Jakokortti käyttää silloin teemavärin
// kuviota. Lähde: lib/kuvalahteet.ts:n kuvaus-kenttä; mukana kuvat, joiden kuvauksessa on nimetty henkilö tai
// tunnistettava henkilöryhmä. Uusi henkilökuva kuvalahteisiin → lisää slug tänne.
// Tekoälykuvat (ei krediittiä) eivät esitä oikeita ihmisiä, joten ne saavat näkyä.

import { KUVALAHTEET } from "@/lib/kuvalahteet";

/** Kansiot, joiden kaikki kuvat ovat henkilökuvia (kasvokuvat). */
const KASVOKANSIOT = ["/20/henkilot/", "/20/vaalit/kasvot/", "/20/ikajarjestys/"];

/** Kuvalähteiden slugit (= visan tai pakan slug), joiden kuvassa on nimetty henkilö. Musiikin kaikki valokuvat ovat
 *  artistikuvia, joten ne tulevat kuvalähteistä suoraan. */
const HENKILOKUVAT = new Set([
  // Jääkiekko: nimetyt pelaajat, valmentajat, tuomarit ja pomot
  "sm-liiga-stadin-derby-hifk-jokerit", "ilves-tampere-keltamustat-tietovisa", "tps-turku-jaakiekko-tietovisa",
  "karpat-tietovisa-legendat", "hifk-helsinki-punavalkoiset-tietovisa", "jyp-hippoksen-hurmaa-tietovisa",
  "kalpa-niiralan-montun-kovin-tietovisa", "pelicans-kolme-kertaa-hopealla-tietovisa", "saipa-saimaan-syketta-tietovisa",
  "kiekko-espoo-tuhkasta-liigaan-tietovisa", "leijonat-mm-2011-kulta", "suomalaiset-nhl-pioneerit",
  "suomalaiset-nhl-ennatykset", "sm-liiga-maalivahtilegendat", "sm-liiga-kaikkien-aikojen-pistekuninkaat",
  "sm-liiga-valmentajadraamat-tulisielut", "sm-liiga-ulkomaalaisvahvistukset", "sm-liigan-legendaariset-pomot-visa",
  "sm-liiga-ikonisimmat-maalitykit", "sm-liiga-jaahykuninkaat-kovanaamat", "sm-liiga-tuomarilegendat",
  "leijonat-olympiakulta-2022", "nuoret-leijonat-mm-2014-kulta", "nuoret-leijonat-mm-2016-kulta",
  "nuoret-leijonat-mm-2019-kulta", "suomalaiset-nhl-kuriositeetit",
  // Historia, vaalit ja politiikka
  "suomen-itsenaistyminen-visa", "kekkosen-suomi-kylma-sota-idansuhteet", "mannerheim-visa",
  "suomen-hallitukset-ennatyksia-lempinimia-ja-kriiseja", "eduskuntaryhmat", "puolueet-ika",
  // Ikäjärjestys
  "leonardo-dicaprio", "kimi-raikkonen", "taylor-swift", "sanna-marin",
  // Kulttuuri: kirjailijat, säveltäjät, arkkitehdit
  "suomalaisen-kirjallisuuden-klassikot", "tunnetko-suomalaiset-kirjailijat", "muumit-tove-jansson-visa",
  "jean-sibelius-saveltaja-ja-kansallinen-ikoni", "alvar-aalto-tiedatko-mestarin",
  // Urheilulajit: nimetyt pelaajat
  "salibandyn-tahdet-ja-legendat", "suomen-salibandynaiset", "koripallon-suomalaislegendat",
  "lentopallon-legendat-suomessa", "aktialiiga-kasipallon-paasarja", "kasipallon-tahdet-ja-legendat",
]);

const MUSIIKKI = new Set(KUVALAHTEET.filter((l) => l.kokoelma === "musiikki").map((l) => l.slug));

/** Onko visan tai pakan kuva henkilökuva, jota jakokortti ei näytä. slug = visan slug; kuva = kuvan polku. */
export function onHenkilokuva(slug: string | null | undefined, kuva?: string | null): boolean {
  if (kuva && KASVOKANSIOT.some((k) => kuva.startsWith(k))) return true;
  return !!slug && (MUSIIKKI.has(slug) || HENKILOKUVAT.has(slug));
}

/** Jakokortin kehyksen kuva. sovita = kuvake kokonaisena tummalla pohjalla, focalX = rajauksen kohta (0–1). */
export type Jakokuva = { src: string; sovita?: boolean; focalX?: number };

const EDUSKUNTATALO: Jakokuva = { src: "/20/vaalit/hero.webp" };
const MITALI: Jakokuva = { src: "/20/tupla/ikoni-mitali.webp", sovita: true };
const PALLO: Jakokuva = { src: "/20/tupla/ikoni-pallo.webp", sovita: true };

/** Järjestä-aiheet, joiden oma kuva on henkilökuva (tai aiheella ei ole kuvaa, tai rajaus tarvitsee kohdan): aiheeseen sopiva kuva ilman oikeita
 *  henkilöitä (Heikki 27.12.2026: kehys ei saa jäädä tyhjäksi). Muut aiheet käyttävät pakan omaa kuvaa. */
const JARJESTA: Record<string, Jakokuva> = {
  eduskuntaryhmat: EDUSKUNTATALO,
  "puolueet-ika": EDUSKUNTATALO,
  olympiamitalit: MITALI,
  "jalkapallo-maaottelut": { src: "/20/jalkapallo/cl-suomalaiset.webp" }, // tekoälykuva, pelaaja selin
  "jalkapallo-mestaruudet": PALLO,
  keksinnot: { src: "/20/tiede/nerokkaita-oivalluksia-ja-onnekkaita-sattumia.webp", focalX: 0.2 }, // rajaus hehkulamppuun
  urheilijat: { src: "/20/urheilulajit/historia-olympiastadion.webp" },
  muusikot: { src: "/20/teema-musiikki.webp" },
  nayttelijat: { src: "/20/kulttuuri/suomalaisen-teatterin-suuret-naytamot-ja-tekijat.webp" }, // Kansallisteatteri
  kirjailijat: { src: "/20/kulttuuri/kalevala-tunnetko-kansalliseepoksemme.webp", focalX: 0.62 }, // Sammon puolustus
  "tunnetut-suomalaiset": { src: "/20/teema-tunnetut-henkilot.webp" }, // tekoälykuva, ei oikeita ihmisiä
};

/** Järjestä-luettelon ja omien rivien kuva: korttirivi pöydällä (Tietopelit-hubin herokuva). */
export const JARJESTA_YLEISKUVA: Jakokuva = { src: "/20/tietopelit/hero-puhelin.webp" };

/** Aiheen jakokuva; null vain, jos aiheen oma kuva on henkilökuva eikä sille ole valittu tilalle muuta (kehys saa kuvion). */
export function jarjestaJakokuva(slug: string, omaKuva?: string | null): Jakokuva | null {
  const valittu = JARJESTA[slug];
  if (valittu) return valittu;
  return !omaKuva || onHenkilokuva(slug, omaKuva) ? null : { src: omaKuva };
}

/** Kumpi?-pelien jakokuvat (Heikki 27.12.2026). Hubi, Päivän Kumpi?, Putki ja Yleistieto: Kumpi?-studio. */
const KUMPI_STUDIO: Jakokuva = { src: "/20/kumpi/studio.webp" };
const KUMPI: Record<string, Jakokuva> = {
  suomi: { src: "/20/kaupungit/helsinki.webp" },
  luonto: { src: "/20/teema-luonto.webp" },
  urheilu: { src: "/20/urheilulajit/historia-olympiastadion.webp" },
  "suomikiekon-legendat": { src: "/20/jaakiekko/jk-hero-arena.webp" },
  liiga: { src: "/20/jaakiekko/jk-liiga-finaalidraamat.webp" },
  jalkapallo: { src: "/20/jalkapallo/cl-suomalaiset.webp" },
  maailma: { src: "/20/maantieto/maailman-korkeimmat-vuoret-visa.webp" },
  ihmiset: { src: "/20/teema-tunnetut-henkilot.webp" },
  politiikka: EDUSKUNTATALO,
  historia: { src: "/20/historia/hero-aikajana.webp" },
  "suomen-historia": { src: "/20/historia/suomen-kolme-legendaarista-linnaa.webp" },
  musiikki: { src: "/20/teema-musiikki.webp" },
  euroviisut: { src: "/20/euroviisut/hero.webp" },
  "tv-sarjat": { src: "/20/nostalgia/jarjesta-nostalgia-tv-sarjat.webp" },
  elokuvat: { src: "/20/tupla/ikoni-popcorn.webp", sovita: true },
  nostalgia: { src: "/20/nostalgia/kadonnut-suomi-arjen-muistot.webp" },
  "harry-potter": { src: "/20/elokuvat/harry-potter-elokuvavisa.webp" },
  yritykset: { src: "/20/historia/suomi-maailmalle-modernin-suomen-nousu.webp" },
  "suomalaiset-yritykset": { src: "/20/kulttuuri/suomalainen-design-tunnetko-klassikot.webp" },
  tiede: { src: "/20/tiede/nerokkaita-oivalluksia-ja-onnekkaita-sattumia.webp", focalX: 0.2 },
  kirjat: { src: "/20/kulttuuri/kalevala-tunnetko-kansalliseepoksemme.webp", focalX: 0.62 },
  joulu: { src: "/20/juhlat/adventti.webp" },
  /* Uuden Kumpi?-pelin ja Yhdistän aiheet (slug = kokoelma, lib/kumpi15/aiheet.ts). */
  kaupungit: { src: "/20/kaupungit/helsinki.webp" },
  jaakiekko: { src: "/20/jaakiekko/jk-hero-arena.webp" },
  matkakohteet: { src: "/20/maantieto/maailman-korkeimmat-vuoret-visa.webp" },
  "tunnetut-henkilot": { src: "/20/teema-tunnetut-henkilot.webp" },
  vaalit: EDUSKUNTATALO,
  tv: { src: "/20/nostalgia/jarjesta-nostalgia-tv-sarjat.webp" },
  kulttuuri: { src: "/20/kulttuuri/kalevala-tunnetko-kansalliseepoksemme.webp", focalX: 0.62 },
  juhlat: { src: "/20/juhlat/adventti.webp" },
};

/** avain = teeman slug tai "seura-<seuran slug>" (seuran oma tekoälykuva, pelaaja selin). */
export function kumpiJakokuva(avain: string): Jakokuva {
  const seura = avain.match(/^seura-(.+)$/)?.[1];
  return seura ? { src: `/20/jaakiekko/jk-${seura}.webp` } : KUMPI[avain] ?? KUMPI_STUDIO;
}
