// PELIMUOTOREKISTERI (S4, runko §3 V6 — 19.10.2026). Yksi lista: jokainen pelimuoto ilmoittaa,
// mitä kokoelmia se palvelee (serves). Kokoelmasivun "Pelit tässä kokoelmassa" (V6) ja pelien
// tulosnäkymän "Seuraava peli" (K4) hakevat pelit täältä — kokoelman asetuksessa ei ole pelilistaa.
// Uusi pelimuoto tai Tupla tai kuitin aihe ilmestyy oikeille sivuille itsestään.
import { SN_NIMI } from "@/lib/saaniekka/nimet";
import { MM_JULKAISU } from "./vihjepeli/mikamaa";
import { KK_JULKAISU } from "./kelikamera/kelikamera";
import { EUROVIISUT_JULKAISTU } from "./euroviisutJulkaisu";
import { HARRY_POTTER_JULKAISTU } from "./harryPotterJulkaisu";
import { TEEMAT, TUPLA_SIVU } from "./tuplaTaiKuitti";
import { AIHEET as KUMPI_AIHEET } from "./kumpi15/aiheet";
import { PAKAT, pakkaHref } from "./jarjesta/pakat";
import { helsinginPaiva } from "./aika";
import { kaudella, type Kausi } from "./kausi";
import { JOULUKAUSI, JOULUPELIT_JULKAISTU } from "./jouluJulkaisu";
import { VIIKON_REITIT, maanantai, viikonReitti, viikonSiemen } from "./reittipeli/viikonReitit";
import { NOSTALGIA_JULKAISTU } from "./nostalgiaJulkaisu";

/** Kumpi?-teemat, jotka palvelevat kokoelmia (Heikki 20.12.2026). Teeman slug = /kumpi/<slug>. */
export const KUMPI_KOKOELMIIN: Array<{ teema: string; nimi: string; kuvaus: string; serves: string[]; kuva: string; href?: string; julkaistu?: boolean }> = [
  { teema: "suomikiekon-legendat", nimi: "Suomikiekon legendat", kuvaus: "Kummalla enemmän NHL-pisteitä, kumpi voitti MM-kultaa?", serves: ["jaakiekko"], kuva: "/20/rivi/kokoelma-jaakiekko.webp" },
  { teema: "liiga", nimi: "Liiga", kuvaus: "Kumpi teki enemmän maaleja, kumpi seura voitti ensin?", serves: ["jaakiekko"], kuva: "/20/rivi/kumpi-liiga.webp" },
  { teema: "oma-seura", nimi: "Oma seura", kuvaus: "Valitse Liiga-seura ja vertaa sen pelaajia.", serves: ["jaakiekko"], kuva: "/20/rivi/kumpi-oma-seura.webp", href: "/kumpi/seura" },
  { teema: "urheilu", nimi: "Urheilu", kuvaus: "Kummalla enemmän olympiamitaleita, kummalla enemmän F1-voittoja?", serves: ["urheilu"], kuva: "/20/rivi/kumpi-urheilu.webp" },
  { teema: "suomi", nimi: "Suomi", kuvaus: "Kummassa kaupungissa asuu enemmän, kumpi on vanhempi?", serves: ["kaupungit"], kuva: "/20/rivi/kokoelma-kaupungit.webp" },
  { teema: "maailma", nimi: "Maailma", kuvaus: "Kumpi vuori on korkeampi, kummassa maassa asuu enemmän?", serves: ["matkakohteet"], kuva: "/20/rivi/kumpi-vuoret.webp" },
  { teema: "ihmiset", nimi: "Ihmiset", kuvaus: "Kumpi on vanhempi, kumpi oli pidempään pääministerinä?", serves: ["tunnetut-henkilot"], kuva: "/20/rivi/kokoelma-tunnetut-henkilot.webp" },
  { teema: "historia", nimi: "Historia", kuvaus: "Kumpi tapahtui ensin?", serves: ["historia"], kuva: "/20/rivi/kokoelma-historia.webp" },
  { teema: "suomen-historia", nimi: "Suomen historia", kuvaus: "Kumpi tapahtui Suomessa ensin?", serves: ["historia"], kuva: "/20/rivi/kumpi-suomen-historia.webp" },
  { teema: "musiikki", nimi: "Musiikki", kuvaus: "Kumpaa kuunneltiin enemmän, kumpi yhtye on vanhempi?", serves: ["musiikki"], kuva: "/20/rivi/kumpi-musiikki.webp" },
  { teema: "nostalgia", nimi: "Nostalgia", kuvaus: "Kumpi sarja tai tapahtuma oli ensin?", serves: ["nostalgia"], kuva: "/20/rivi/kumpi-nostalgia.webp", julkaistu: NOSTALGIA_JULKAISTU },
  { teema: "tiede", nimi: "Tiede", kuvaus: "Kumpi keksittiin aiemmin?", serves: ["tiede"], kuva: "/20/rivi/kumpi-tiede.webp" },
  { teema: "kirjat", nimi: "Kirjat", kuvaus: "Kumpi klassikko ilmestyi ensin?", serves: ["kulttuuri"], kuva: "/20/rivi/kumpi-kirjat.webp" },
  { teema: "tv-sarjat", nimi: "TV-sarjat", kuvaus: "Kumpi sarja alkoi aiemmin, kummalla on enemmän kausia?", serves: ["tv"], kuva: "/20/rivi/kokoelma-tv.webp" },
  { teema: "elokuvat", nimi: "Elokuvat", kuvaus: "Kumpi ilmestyi ensin, kumpi voitti enemmän Oscareita?", serves: ["elokuvat"], kuva: "/20/rivi/kokoelma-elokuvat.webp" },
  { teema: "jalkapallo", nimi: "Jalkapallo", kuvaus: "Kummalla enemmän maaotteluita, kummalla enemmän mestaruuksia?", serves: ["jalkapallo"], kuva: "/20/rivi/kokoelma-jalkapallo.webp" },
  { teema: "politiikka", nimi: "Politiikka", kuvaus: "Kumpi oli pidempään pääministerinä, kumpi tuli eduskuntaan ensin?", serves: ["vaalit"], kuva: "/20/rivi/kokoelma-vaalit.webp" },
];

/** Yhdistä-kortin kuva, kun saman kokoelman Kumpi?-kortti käyttää jo kokoelman kuvaa: ehdotusrivillä ei ole samaa kuvaa kahdesti. */
const YHDISTAN_KUVA: Record<string, Pelimuoto["kuva"]> = {
  jaakiekko: { src: "/20/rivi/kumpi-suomikiekon-legendat.webp" },
  historia: { src: "/20/rivi/kumpi-suomen-historia.webp" },
  kaupungit: { src: "/20/pieni/360/kaupungit/helsinki.webp" },
  "tunnetut-henkilot": { src: "/20/teema-tunnetut-henkilot-kollaasi-800.webp" },
  tv: { src: "/20/nostalgia/jarjesta-nostalgia-tv-sarjat.webp" },
  elokuvat: { src: "/20/tupla/ikoni-popcorn.webp", contain: true },
  jalkapallo: { src: "/20/jalkapallo/cl-suomalaiset.webp" },
  vaalit: { src: "/20/vaalit/hero-kortti-600.webp" },
};

export type PeliIkoni = "yhdista" | "kuva" | "aani" | "ika" | "jarjestys" | "kartta" | "tupla" | "kumpi" | "ketju";

export type Pelimuoto = {
  slug: string;
  /** Pelin oma nimi otsikkona ("Tupla tai kuitti: Jääkiekko"). */
  nimi: string;
  ikoni: PeliIkoni;
  /** Yksi rivi. */
  kuvaus: string;
  href: string;
  tila: "pelattava" | "tulossa";
  /** Kokoelmat (kokoelmasivun slug), joita peli palvelee. */
  serves: string[];
  /** Pelin oma kuva kokoelmasivun pelikorttiin ikonin tilalle (P6, Heikki 21.10.2026; toistaiseksi Luonnon pelit).
   *  contain = kuvitus läpinäkyvällä taustalla kokonaisena (Tupla tai kuitin aiheikonit). */
  kuva?: { src: string; contain?: boolean; /** Neliömäinen versio kokoelmasivun 64–80 px:n kuvaan (reittipelit). */ ruutu?: string };
  /** Saman pelimuodon variantit (Rajanaapurit: Maailma / Yhdysvallat, CD-handoff 1.11.2026 7a): Maantieto-kortissa
   *  kahtia jaettu kuva ja varianttirivit. Kuva ja liput täydentyvät viikon reitistä (viikonKuvat). */
  variantit?: Array<{ slug: keyof typeof VIIKON_REITIT; nimi: string; href: string; kuva?: string; liput?: [string, string] | null }>;
  /** false = ei vielä julkaistu: näkyy vain oman kokoelmansa sivulla (joka itsekin on vielä vain esikatselussa), ei
   *  muiden pelien "Pelaa seuraavaksi" -ehdotuksissa. */
  julkaistu?: boolean;
  /** Kausipeli (joulu): kokoelmasivuilla ja ehdotuksissa vain kauden aikana (lib/kausi.ts). */
  kausi?: Kausi;
};

/** Tupla tai kuitin aihe → kokoelma. Kausipainokset (Halloween, joulu) palvelevat Juhlia. */
const TUPLA_KOKOELMA: Record<string, string> = {
  "sm-liiga": "jaakiekko",
  "suomen-kaupungit": "kaupungit",
  luonto: "luonto",
  musiikki: "musiikki",
  kulttuuri: "kulttuuri",
  "tv-ja-suoratoisto": "tv",
  historia: "historia",
  maantieto: "matkakohteet",
};

export const PELIMUODOT: Pelimuoto[] = [
  ...TEEMAT.map((t) => ({
    slug: `tupla-${t.slug}`,
    nimi: `Tupla tai kuitti: ${t.nimi}`,
    ikoni: "tupla" as const,
    kuvaus: "Tuplaa potti tai kuittaa ajoissa.",
    href: `${TUPLA_SIVU}/${t.slug}`,
    tila: "pelattava" as const,
    serves: [TUPLA_KOKOELMA[t.slug] ?? (t.painos ? "juhlat" : "")].filter(Boolean),
    /* Pelin oma kuva kaikissa korteissa (pelimuotojen kehys, Heikki 25.10.2026): teeman 3D-palkintoikoni. */
    kuva: { src: t.kuva, contain: true },
  })),
  /* Reittipelien kuvat: viikon reitin lähtö ja maali vaalealla kartalla (malli 6c, app/og/reitti), viikko lisätään viikonKuvat-apurissa. */
  { slug: "kuntaliitos", nimi: "Kuntaliitos", ikoni: "ketju", kuvaus: "Rakenna reitti naapurikuntien kautta.", href: "/peli/kuntaliitos", tila: "pelattava", serves: ["kaupungit", "matkakohteet"], kuva: { src: "/og/reitti/kuntaliitos/kortti" } },
  { slug: "rajanaapurit", nimi: "Rajanaapurit", ikoni: "ketju", kuvaus: "Rakenna reitti rajanaapureiden kautta.", href: "/peli/rajanaapurit", tila: "pelattava", serves: ["matkakohteet"], kuva: { src: "/og/reitti/rajanaapurit/kortti" },
    variantit: [
      { slug: "rajanaapurit", nimi: "Maailma", href: "/peli/rajanaapurit" },
      { slug: "osavaltiot", nimi: "Yhdysvallat", href: "/peli/rajanaapurit/osavaltiot" },
    ] },
  { slug: "vaalipiiriketju", nimi: "Vaalipiiriketju", ikoni: "ketju", kuvaus: "Kulje vaalipiiristä toiseen kansanedustajien kautta.", href: "/peli/vaalipiiriketju", tila: "pelattava", serves: ["vaalit"], kuva: { src: "/20/vaalit/vaalipiiriketju-kortti.webp" } },
  { slug: "ikajarjestys", nimi: "Ikäjärjestys", ikoni: "ika", kuvaus: "Järjestä tunnetut suomalaiset iän mukaan.", href: "/peli/jarjesta/tunnetut-suomalaiset", tila: "pelattava", serves: ["tunnetut-henkilot"], kuva: { src: "/20/pelit/k/ikajarjestys.webp" } },
  /* Viikon kuvavisa (15 kuvaa, vaihtuu maanantaisin) — entinen "Tämän viikon visa" -kaista Kuvavisat-sivulla. */
  { slug: "kuvavisa-viikko", nimi: "Viikon kuvavisa", ikoni: "kuva", kuvaus: "15 kuvaa, uusi visa joka maanantai.", href: "/kuvavisa/viikko", tila: "pelattava", serves: ["kuvavisat"], kuva: { src: "/20/pelit/k/kuvavisat.webp" } },
  { slug: "kuvavisat", nimi: "Kuvavisat", ikoni: "kuva", kuvaus: "Tunnista liput, vaakunat, eläimet ja maalaukset kuvasta.", href: "/kokoelma/kuvavisat", tila: "pelattava", serves: ["matkakohteet"], kuva: { src: "/20/pelit/k/kuvavisat.webp" } },
  /* Kaksi totta ja Kumpi? Luonto (Heikki 14.12.2026): Luonto-sivulla pelikortteina (lib/luontopelit.ts), täältä ehdotuksiin.
     Ennen ääni- ja kuvavisoja, jotta luontopelien jälkeen ehdotetaan ensin eri pelimuotoa. */
  { slug: "kaksi-totta-luonto", nimi: "Kaksi totta, yksi tarua: Luonto", ikoni: "kumpi", kuvaus: "Kolme väitettä luonnosta, yksi on tarua.", href: "/peli/kaksi-totta/luonto", tila: "pelattava", serves: ["luonto"], kuva: { src: "/20/luonto/k/naali-tunturien-salaperainen-kettu.webp" } },
  { slug: "kumpi-luonto", nimi: "Kumpi? Luonto", ikoni: "kumpi", kuvaus: "Kumpi on suurempi, kumpi elää vanhemmaksi?", href: "/kumpi/luonto", tila: "pelattava", serves: ["luonto"], kuva: { src: "/20/kumpi/studio-800.webp" } },
  { slug: "aanivisat", nimi: "Äänivisa: Suomen linnut", ikoni: "aani", kuvaus: "Tunnista lintu laulusta.", href: "/aanivisa/suomen-linnut", tila: "pelattava", serves: ["luonto"], kuva: { src: "/20/pelit/k/aanivisat.webp" } },
  /* Luonnon kuvavisat omina peleinään (runko vaihe 3, 20.10.2026: Luonto-sivun "Valitse pelimuoto" -kortit → V6). */
  { slug: "kuvavisa-linnut", nimi: "Kuvavisa: Suomen linnut", ikoni: "kuva", kuvaus: "Siivet, nokat ja höyhenpuvut lähikuvassa.", href: "/kuvavisa/linnut", tila: "pelattava", serves: ["luonto"], kuva: { src: "/20/pelit/k/kuvavisa-linnut.webp" } },
  { slug: "kuvavisa-elaimet", nimi: "Kuvavisa: Suomen eläimet", ikoni: "kuva", kuvaus: "Pedot, sorkkaeläimet, kalat ja matelijat kuvasta.", href: "/kuvavisa/elaimet?alue=suomi", tila: "pelattava", serves: ["luonto"], kuva: { src: "/20/pelit/k/kuvavisa-elaimet.webp" } },
  { slug: "kuvavisa-kasvit", nimi: "Kuvavisa: Suomen kasvit ja puut", ikoni: "kuva", kuvaus: "Lehti, kukka ja kaarna tunnistettavina.", href: "/kuvavisa/kasvit", tila: "pelattava", serves: ["luonto"], kuva: { src: "/20/pelit/k/kuvavisa-kasvit.webp" } },
  /* Suomen kaupungit -megavisa — entisen Kaupungit-sivun nosto (runko vaihe 3, 20.10.2026). Rekisteri on staattinen,
     joten kuvauksissa ei ole kysymysmääriä (Heikki 20.10.: luvut datasta) — määrä näkyy megan omalla sivulla. */
  { slug: "mega-suomen-kaupungit", nimi: "Megavisa: Suomen kaupungit", ikoni: "jarjestys", kuvaus: "Suomen kaupungit yhdessä pelihetkessä.", href: "/peli?mega=suomen-kaupungit-mega", tila: "pelattava", serves: ["kaupungit"], kuva: { src: "/20/pelit/k/megavisat.webp" } },
  /* Mikä maa? Maantieto-kokoelmaan (Heikki 24.12.2026). */
  { slug: "mika-maa", nimi: "Mikä maa?", ikoni: "kartta", kuvaus: "Tunnista päivän maa vihjeistä.", href: "/peli/mika-maa", tila: "pelattava", serves: ["matkakohteet"], kuva: { src: "/20/mika-maa/tunnus.webp" } },
  /* Mikä maa? Euroviisut (Heikki 5.12.2026): paikka alkuun vain Euroviisut-kokoelmassa, julkaistaan kokoelman kanssa.
     Ennen Järjestä-pakkoja, jotta se on kokoelman pelirivin ensimmäinen (Heikki 5.12.2026). */
  /* Kelikamera (CC-brief 11.12.2026): "Pelaa seuraavaksi" -ehdotuksiin julkaisupäivästä alkaen. */
  { slug: "kelikamera", nimi: "Kelikamera", ikoni: "kartta", kuvaus: "Kelikamerapeli: tunnista paikka tiekameran kuvasta.", href: "/peli/kelikamera", tila: "pelattava", serves: ["matkakohteet", "kaupungit"], kuva: { src: "/20/maantieto/kelikamera.webp" }, get julkaistu() { return helsinginPaiva().iso >= KK_JULKAISU; } },
  /* Sääniekka (Heikki 14.12.2026): päivän sää kartalla; pääpeli sääpelien hubissa /saaniekka. */
  { slug: "saaniekka", nimi: SN_NIMI, ikoni: "kartta", kuvaus: "Arvaa kartalta, missä Suomessa oli kylmintä, tuulisinta tai lumisinta.", href: "/peli/saaniekka", tila: "pelattava", serves: ["luonto", "matkakohteet"], kuva: { src: "/20/saaniekka/kortti.webp" } },
  { slug: "mika-maa-euroviisut", nimi: "Mikä maa? Euroviisut", ikoni: "kartta", kuvaus: "Tunnista päivän maa sen euroviisuhistoriasta.", href: "/peli/mika-maa/euroviisut", tila: "pelattava", serves: ["euroviisut"], kuva: { src: "/20/mika-maa/tunnus.webp" }, julkaistu: EUROVIISUT_JULKAISTU },
  /* Kaksi totta, yksi tarua (Heikki 5.12.2026): Euroviisut ensin, vain Euroviisut-kokoelmassa, julkaistaan kokoelman kanssa.
     Kuva: Brotherhood of Man, Haag 1976 (Heikki valitsi 8.12.2026 vaihtoehdon C, CC0, lähde kuvalahteet.ts). */
  { slug: "kaksi-totta-euroviisut", nimi: "Kaksi totta, yksi tarua: Euroviisut", ikoni: "kumpi", kuvaus: "Kolme väitettä Euroviisuista, yksi on tarua.", href: "/peli/kaksi-totta/euroviisut", tila: "pelattava", serves: ["euroviisut"], kuva: { src: "/20/musiikki/kaksi-totta-euroviisut.webp" }, julkaistu: EUROVIISUT_JULKAISTU },
  /* Yhdistä (Heikki 29.12.2026): jokaisen kokoelman oma aihe. Ennen Järjestä-pakkoja, koska kortti tuli niiden paikalle. */
  ...KUMPI_AIHEET.flatMap((a) => (a.kokoelma ? [{
    slug: `yhdista-${a.slug}`,
    nimi: `Yhdistä: ${a.nimi}`,
    ikoni: "yhdista" as const,
    kuvaus: "Yhdistä 15 paria ja kerää mitalit.",
    href: `/yhdista/${a.slug}`,
    tila: "pelattava" as const,
    serves: [a.kokoelma],
    kuva: YHDISTAN_KUVA[a.slug] ?? { src: `/20/rivi/kokoelma-${a.slug}.webp` },
  }] : [])),
  /* Laita järjestykseen -pakat (julkaistut, lib/jarjesta/pakat.ts) palvelevat oman kokoelmansa sivua
     (runko vaihe 3, 20.10.2026: Vaalit-hubin pakkakortit → V6). */
  /* Esikatselupakat (Euroviisut) mukana julkaisemattomina: vain oman kokoelmansa sivulla. */
  ...PAKAT.filter((p) => p.julkaistu || p.esikatselu).map((p) => ({
    slug: `jarjesta-${p.slug}`,
    nimi: `Laita järjestykseen: ${p.kortti.otsikko}`,
    ikoni: "jarjestys" as const,
    kuvaus: p.kortti.meta,
    href: pakkaHref(p),
    tila: "pelattava" as const,
    serves: [p.collection.slug],
    /* Pakan oma korttikuva (pakat.ts korttikuva; kevyet kopiot, lähteet kuvalahteet.ts). */
    kuva: { src: p.korttikuva },
    ...(p.julkaistu ? {} : { julkaistu: false }),
    kausi: p.kausi,
  })),
  /* Valioliigan megavisa Jalkapallo-kokoelmaan (Heikki 24.12.2026). Järjestä-pakkojen jälkeen: ehdotuksiin
     tulee yksi peli per kuvake, ja saman aiheen Järjestä-pakka on ensin. */
  { slug: "mega-valioliiga", nimi: "Megavisa: Valioliiga", ikoni: "jarjestys", kuvaus: "Valioliiga yhdessä pelihetkessä.", href: "/peli?mega=valioliiga-megavisa", tila: "pelattava", serves: ["jalkapallo"], kuva: { src: "/20/rivi/mega-valioliiga-megavisa.webp" } },
  /* Kumpi? Euroviisut (Heikki 28.11.2026): Euroviisut-kokoelman ensimmäinen pelimuoto. Julkaistaan kokoelman kanssa. */
  { slug: "kumpi-euroviisut", nimi: "Kumpi? Euroviisut", ikoni: "kumpi", kuvaus: "Kumpi sijoittui paremmin, kumpi voitti aiemmin?", href: "/kumpi/euroviisut", tila: "pelattava", serves: ["euroviisut"], kuva: { src: "/20/kumpi/studio-800.webp" }, julkaistu: EUROVIISUT_JULKAISTU },
  /* Kumpi? Harry Potter (Heikki 12.12.2026): Elokuvat-kokoelman pelihyllyyn; kuva sama kuin Harry Potter -visan. */
  { slug: "kumpi-harry-potter", nimi: "Kumpi? Harry Potter", ikoni: "kumpi", kuvaus: "Kumpi ilmestyi ensin, kumpi elokuva on pidempi?", href: "/kumpi/harry-potter", tila: "pelattava", serves: ["elokuvat"], kuva: { src: "/20/elokuvat/harry-potter-elokuvavisa.webp" }, julkaistu: HARRY_POTTER_JULKAISTU },
  /* Joulupelit (Heikki 13.12.2026): Juhlat-kokoelmassa Joulu-osion rivinä (lib/joulupelit.ts), ei pelihyllyssä. */
  { slug: "kaksi-totta-joulu", nimi: "Kaksi totta, yksi tarua: Joulu", ikoni: "kumpi", kuvaus: "Kolme väitettä joulusta, yksi on tarua.", href: "/peli/kaksi-totta/joulu", tila: "pelattava", serves: ["juhlat"], kuva: { src: "/20/juhlat/joulun-tarinat-800.webp" }, julkaistu: JOULUPELIT_JULKAISTU, kausi: JOULUKAUSI },
  { slug: "kumpi-joulu", nimi: "Kumpi? Joulu", ikoni: "kumpi", kuvaus: "Kumpi joululaulu ilmestyi ensin, kumpi elokuva keräsi enemmän?", href: "/kumpi/joulu", tila: "pelattava", serves: ["juhlat"], kuva: { src: "/20/juhlat/joulu-maailmalla-800.webp" }, julkaistu: JOULUPELIT_JULKAISTU, kausi: JOULUKAUSI },
  /* Kumpi?-teemat kokoelmiin (Heikki 20.12.2026: valmiit teemat käyttöön ennen Kokoelmat 2.0 -uudistuksia). Laatuportti
     scripts/kumpi-laatu.ts 20.12.2026: kaikki alla olevat ok, 299–500 kysymystä. Kuvat = Kumpi?-hubin rivikuvat (288 × 216,
     RIVIKUVAT), kortissa 64–80 px. Vaalit ei saa Ihmiset-teemaa (se sekoittaa poliitikot muihin tunnettuihin) vaan
     oman Politiikan. TV-sarjat, Elokuvat, Jalkapallo ja Politiikka lisätty 24.12.2026. */
  ...KUMPI_KOKOELMIIN.map((k) => ({
    slug: `kumpi-${k.teema}`,
    nimi: `Kumpi? ${k.nimi}`,
    ikoni: "kumpi" as const,
    kuvaus: k.kuvaus,
    href: k.href ?? `/kumpi/${k.teema}`,
    tila: "pelattava" as const,
    serves: k.serves,
    kuva: { src: k.kuva },
    ...(k.julkaistu === false ? { julkaistu: false } : {}),
  })),
  { slug: "megavisat", nimi: "Megavisat", ikoni: "jarjestys", kuvaus: "Pitkät visat yhdellä istumalla.", href: "/megavisat", tila: "pelattava", serves: [], kuva: { src: "/20/pelit/k/megavisat.webp" } },
];

/** Kokoelman pelit: pelattavat ensin, sitten tulossa olevat. */
/** Reittipelien kuvat ja liput viikon reitistä: /og/reitti/<peli>/kortti → ?reitti=viikko-<ma> (CDN-välimuisti vaihtuu
 *  maanantaina), varianttirivien liput = viikon reitin lähtö ja maali (7a). Muut pelit sellaisenaan. */
const LIPPU = (peli: keyof typeof VIIKON_REITIT, k: string) => `/20/rajanaapurit/liput/${peli === "osavaltiot" ? "us-" : ""}${k.toLowerCase()}.webp`;
export function viikonKuvat(p: Pelimuoto, paivaIso = helsinginPaiva().iso): Pelimuoto {
  if (!p.kuva?.src.startsWith("/og/reitti/")) return p;
  const viikko = maanantai(paivaIso);
  const q = `?reitti=${viikonSiemen(viikko)}`;
  return {
    ...p,
    kuva: { ...p.kuva, src: p.kuva.src + q, ruutu: p.kuva.src.replace(/\/kortti$/, "/ruutu") + q },
    variantit: p.variantit?.map((v) => {
      const r = viikonReitti(v.slug, viikko)?.reitti;
      return { ...v, kuva: `/og/reitti/${v.slug}/puolikas${q}`, liput: r ? [LIPPU(v.slug, r[0]), LIPPU(v.slug, r[r.length - 1])] : null };
    }),
  };
}

/** Julkaisematon peli (julkaistu: false) näkyy kokoelmasivulla vain esikatselussa (Kumpi? Harry Potter julkaistussa
 *  Elokuvat-kokoelmassa). Kutsutaan palvelimella (lib/kokoelmat/data.ts). */
export const kokoelmanPelimuodot = (kokoelma: string) =>
  PELIMUODOT.filter((p) => p.serves.includes(kokoelma) && kaudella(p.kausi) && (p.julkaistu !== false || process.env.VERCEL_ENV !== "production")).sort((a, b) => Number(a.tila === "tulossa") - Number(b.tila === "tulossa")).map((p) => viikonKuvat(p));

/** K4 "Seuraava peli" (§4): 2–3 peliä rekisteristä, saman kokoelman pelit ensin, nykyinen peli pois.
 *  Ensin eri pelimuodot (yksi per ikoni), sitten täydennys. */
export function seuraavatPelit(nykyinen: string, koti?: string, n = 3): Pelimuoto[] {
  // Kumpi?-pelistä ei ehdoteta toista Kumpi?-teemaa eikä Yhdistä-pelistä toista Yhdistä-aihetta: ensin eri pelimuodot (kokoelmien Kumpi?-kortit 20.12.2026).
  const kumpista = nykyinen === "kumpi" || nykyinen.startsWith("kumpi-");
  const samaPeli = (p: Pelimuoto) => (kumpista && p.href.startsWith("/kumpi")) || (nykyinen === "yhdista" && p.ikoni === "yhdista");
  const ehdokkaat = PELIMUODOT.filter((p) => p.slug !== nykyinen && !samaPeli(p) && p.tila === "pelattava" && p.julkaistu !== false && kaudella(p.kausi));
  const kotona = (p: Pelimuoto) => !!koti && p.serves.includes(koti);
  const jarj = [...ehdokkaat.filter(kotona), ...ehdokkaat.filter((p) => !kotona(p))];
  const valitut: Pelimuoto[] = [];
  for (const p of jarj) if (valitut.length < n && !valitut.some((v) => v.ikoni === p.ikoni)) valitut.push(p);
  for (const p of jarj) if (valitut.length < n && !valitut.includes(p)) valitut.push(p);
  return valitut.map((p) => viikonKuvat(p));
}

/* ── ETUSIVUN "VALITSE PELI" (etusivu v5, 28.10.2026) ─────────────────────────────────────────────────────
   Pelimuodot ryhmittäin. Tulossa-sääntö: tila "tulossa" näkyy vain, jos julkaisu on enintään
   TULOSSA_PAIVAA päivän päässä; ryhmä, jossa on pelkkiä Tulossa-kortteja, piilotetaan. Uusi pelimuoto
   syttyy vaihtamalla tila = "pelattava" — etusivua ei muuteta. Kicker-määrä lasketaan näkyvistä korteista. */
export type EtusivuRyhma = "tietovisat" | "alypelit" | "kuva-aani" | "kartta" | "jarjesta";
export const ETUSIVU_RYHMAT: Array<{ avain: EtusivuRyhma; nimi: string; kaikki?: { href: string; teksti: string } }> = [
  { avain: "tietovisat", nimi: "Tietovisat" },
  /* Näkyy vasta Kerrostalokyttääjän avauduttua (lib/etusivu5.ts, Heikki 22.12.2026). */
  { avain: "alypelit", nimi: "Älypelit", kaikki: { href: "/peli/alypelit", teksti: "Kaikki älypelit" } },
  { avain: "kuva-aani", nimi: "Kuva- ja äänivisat" },
  { avain: "kartta", nimi: "Karttapelit", kaikki: { href: "/peli/karttapelit", teksti: "Kaikki karttapelit" } },
  { avain: "jarjesta", nimi: "Järjestä ja Kumpi?" },
];
/** Ryhmän nimi näkyvien korttien lajeista (Heikki 28.10.: "Järjestä ja Kumpi?" ilman Kumpi?-korttia → "Järjestä").
 *  Kaksi "-visat"-osaa yhdistetään: Kuvavisat + Äänivisat → "Kuva- ja äänivisat". */
const LAJI_RYHMASSA: Record<string, string> = {
  Tietovisa: "Tietovisat", Visapeli: "Tietovisat", Kuvavisa: "Kuvavisat", "Äänivisa": "Äänivisat", Karttapeli: "Karttapelit", "Päivän peli": "Karttapelit",
  "Järjestä": "Järjestä", "Järjestyspeli": "Järjestä", "Kumpi?": "Kumpi?", "Älypeli": "Älypelit",
};
export function ryhmanNimi(kortit: Array<Pick<EtusivunPelimuoto, "laji">>, oletus: string): string {
  const osat = [...new Set(kortit.map((k) => LAJI_RYHMASSA[k.laji] ?? k.laji))];
  if (!osat.length) return oletus;
  if (osat.length === 1) return osat[0];
  const [a, b] = [osat.slice(0, -1).join(", "), osat[osat.length - 1]];
  if (osat.length === 2 && a.endsWith("visat") && b.endsWith("visat")) return `${a.slice(0, -5)}- ja ${b.toLowerCase()}`;
  return `${a} ja ${b}`;
}
export type EtusivunPelimuoto = {
  slug: string;
  ryhma: EtusivuRyhma;
  /** Pieni yläotsikko kortissa ("Tietovisa", "Karttapeli"). */
  laji: string;
  nimi: string;
  /** Mobiilikortin katkaisukohdat yhdyssanarajoille ("Kunta|liitos" → U+00AD). Vain yli 9-kirjaimisille sanoille. */
  tavut?: string;
  /** Yksi rivi kuvausta (etusivu_rivi). {visat} korvataan sivuston visamäärällä ("800+"). */
  etusivu_rivi: string;
  href: string;
  kuva: string | null;
  kuvaPos?: string;
  /** Lajin väri (piste kortissa). */
  aksentti: string;
  tila: "pelattava" | "tulossa";
  /** Julkaisupäivä (YYYY-MM-DD) Tulossa-kortille; null = ei näytetä ennen julkaisua. */
  julkaisu: string | null;
  /** Banneri: kortti koko ryhmän levyisenä (Junankuljettaja, CD kierros 1 kohta 6). */
  leve?: boolean;
};
export const TULOSSA_PAIVAA = 35;
const TIETO = "#F0A24B", KUVA = "#22D3EE", KARTTA = "#4ADE80", JARJ = "#C4A1FF", MAA = "#B4532A";
const ALY = "#C6A9FF";
export const ETUSIVUN_PELIMUODOT: EtusivunPelimuoto[] = [
  { slug: "tupla", ryhma: "tietovisat", laji: "Visapeli", nimi: "Tupla tai kuitti", etusivu_rivi: "Tuplaa pottisi tai ota kuitti", href: "/peli/tupla-tai-kuitti", kuva: "/20/tupla/banneri-desk.webp", kuvaPos: "64% 38%", aksentti: TIETO, tila: "pelattava", julkaisu: null },
  /* Kumpi? 2.0 (Heikki 20.11.2026): Tietovisat-ryhmään toiseksi Tupla tai kuitin jälkeen, kuvana hubin studiokuva. */
  { slug: "kumpi", ryhma: "tietovisat", laji: "Visapeli", nimi: "Kumpi?", etusivu_rivi: "Kaksi vaihtoehtoa, vain toinen on oikein", href: "/kumpi", kuva: "/20/kumpi/studio-800.webp", kuvaPos: "50% 30%", aksentti: TIETO, tila: "pelattava", julkaisu: null },
  { slug: "megavisat", ryhma: "tietovisat", laji: "Tietovisa", nimi: "Megavisat", etusivu_rivi: "Laajat teemavisat yhdellä istumalla", href: "/megavisat", kuva: "/20/megavisat/mikko-hero-900.webp", kuvaPos: "50% 22%", aksentti: TIETO, tila: "pelattava", julkaisu: null },
  { slug: "klassinen", ryhma: "tietovisat", laji: "Tietovisa", nimi: "Klassinen visa", etusivu_rivi: "{visat} visaa kaikista aiheista", href: "/kokoelmat", kuva: "/20/hero-mikko-laura.webp", kuvaPos: "70% 24%", aksentti: TIETO, tila: "pelattava", julkaisu: null },
  { slug: "pikapeli", ryhma: "tietovisat", laji: "Tietovisa", nimi: "Pikapeli", etusivu_rivi: "Vastaa ennen kuin aika loppuu", href: "", kuva: null, aksentti: TIETO, tila: "tulossa", julkaisu: null },
  /* Älypelit omana ryhmänään (Heikki 22.12.2026): neljä peliä, loput hubin linkistä. */
  { slug: "kerrostalokyttaaja", ryhma: "alypelit", laji: "Älypeli", nimi: "Kerrostalokyttääjä", tavut: "Kerrostalo|kyttääjä", etusivu_rivi: "Rakenna talot naapurien katseilta piiloon", href: "/peli/alypelit/kerrostalokyttaaja", kuva: "/20/kerrostalo/mikko-kurkkii.webp", kuvaPos: "50% 22%", aksentti: ALY, tila: "pelattava", julkaisu: null },
  { slug: "sanasokkelo", ryhma: "alypelit", laji: "Älypeli", nimi: "Sanasokkelo", tavut: "Sana|sokkelo", etusivu_rivi: "Kulje yhdyssanoja pitkin lähdöstä maaliin", href: "/peli/alypelit/sanasokkelo", kuva: "/20/alypelit/isles-1200.webp", aksentti: ALY, tila: "pelattava", julkaisu: null },
  { slug: "etsi-virhe", ryhma: "alypelit", laji: "Älypeli", nimi: "Etsi virhe", etusivu_rivi: "Löydä rivistä väärässä paikassa oleva", href: "/peli/alypelit/etsi-virhe", kuva: "/20/alypelit/nostalgia-1200.webp", aksentti: ALY, tila: "pelattava", julkaisu: null },
  { slug: "loyda-yhteys", ryhma: "alypelit", laji: "Älypeli", nimi: "Löydä yhteys", etusivu_rivi: "Ryhmittele kohteet, jotka kuuluvat yhteen", href: "/peli/alypelit/loyda-yhteys", kuva: "/20/alypelit/animal-1200.webp", aksentti: ALY, tila: "pelattava", julkaisu: null },
  { slug: "kuvavisat", ryhma: "kuva-aani", laji: "Kuvavisa", nimi: "Kuvavisat", etusivu_rivi: "Tunnista kuvista maiden liput, maakuntien vaakunat, eläimiä, lintuja ja monta muuta aihetta", href: "/kokoelma/kuvavisat", kuva: "/20/kuvavisat/hero-800.webp", aksentti: KUVA, tila: "pelattava", julkaisu: null },
  /* Viikon kuvavisa pois etusivulta (CD v8, 30.10.2026): Kuvavisat-kortti kattaa sen. */
  { slug: "aanivisat", ryhma: "kuva-aani", laji: "Äänivisa", nimi: "Äänivisat", etusivu_rivi: "Tunnista lintu laulusta", href: "/aanivisa/suomen-linnut", kuva: "/20/pelit/k/aanivisat.webp", aksentti: KUVA, tila: "pelattava", julkaisu: null },
  /* Etusivun korjaukset (Heikki 11.11.2026): Karttapelit-ryhmässä samat neljä peliä kuin /peli/karttapelit-sivulla, Mikä maa?
     ensin. Lajimerkit: Mikä maa? "Päivän peli", Tupla tai kuitti "Visapeli", Järjestä "Järjestyspeli" (ei "Tietovisa"). */
  { slug: "mika-maa", ryhma: "kartta", laji: "Päivän peli", nimi: "Mikä maa?", etusivu_rivi: "Tunnista maa vihjeistä ja siluetista", href: "/peli/mika-maa", kuva: null, aksentti: MAA, tila: "tulossa", julkaisu: MM_JULKAISU },
  /* Karttapelit omina kortteinaan (Heikki 1.11.2026): yksi kortti jätti tilaa käyttämättä; koonti ryhmän otsikon linkissä. */
  { slug: "rajanaapurit", ryhma: "kartta", laji: "Karttapeli", nimi: "Rajanaapurit", tavut: "Raja|naapurit", etusivu_rivi: "Järjestä maat ketjuksi, jossa jokainen maa rajautuu seuraavaan", href: "/peli/rajanaapurit", kuva: "/20/rajanaapurit/banneri-kartta.webp", aksentti: KARTTA, tila: "pelattava", julkaisu: null },
  { slug: "kuntaliitos", ryhma: "kartta", laji: "Karttapeli", nimi: "Kuntaliitos", tavut: "Kunta|liitos", etusivu_rivi: "Järjestä kunnat ketjuksi, jossa jokainen kunta rajautuu seuraavaan", href: "/peli/kuntaliitos", kuva: "/20/kuntaliitos/palapeli.webp", aksentti: KARTTA, tila: "pelattava", julkaisu: null },
  /* Yhdysvallat (CD "Rajanaapurit Yhdysvallat etusivun bannerit" 8b): kuvitus PeliKuvitus, kuva jakokuville. */
  { slug: "rajanaapurit-yhdysvallat", ryhma: "kartta", laji: "Karttapeli", nimi: "Osavaltionaapurit", tavut: "Osavaltio|naapurit", etusivu_rivi: "Rakenna reitti lähdöstä maaliin osavaltio kerrallaan", href: "/peli/rajanaapurit/osavaltiot", kuva: "/20/rajanaapurit/banneri-kartta.webp", aksentti: KARTTA, tila: "pelattava", julkaisu: null },
  /* Junankuljettaja (CD kierros 1, Heikki 20.11.2026): neljäs reittipeli. Etusivulla banneri koko ryhmän levyisenä
     neljän karttapelikortin alla (CD kohta 6), kuvitus PeliKuvitus "junankuljettaja". */
  { slug: "junankuljettaja", ryhma: "kartta", laji: "Karttapeli", nimi: "Junankuljettaja", tavut: "Junan|kuljettaja", etusivu_rivi: "Järjestä asemat radan varrelle lähdöstä määränpäähän", href: "/peli/junankuljettaja", kuva: null, aksentti: KARTTA, tila: "pelattava", julkaisu: null, leve: true },
  /* Sääniekka (CD B3, Heikki 14.12.2026): koko ryhmän levyinen kuten Junankuljettaja, jotta neljän kortin ruudukko pysyy ehjänä. */
  { slug: "saaniekka", ryhma: "kartta", laji: "Päivän peli", nimi: SN_NIMI, etusivu_rivi: "Arvaa kartalta, missä Suomessa oli kylmintä tai tuulisinta", href: "/saaniekka", kuva: null, aksentti: "#8CCBFF", tila: "pelattava", julkaisu: null, leve: true },
  /* CD "TN Etusivu Järjestä-kortti" (Heikki 31.10.2026): Laita järjestykseen ja Ikäjärjestys yhdeksi Järjestä-kortiksi → hub.
     Kuvitus PeliKuvitus "jarjesta". 11.11.: lajimerkki ja kuvaus kuten muissa korteissa; pakat (lib/jarjesta) = henkilöt
     syntymävuoden mukaan, presidentit, pääministerit, kansanedustajat, eduskuntaryhmät ja puolueet sekä tunturit, vuoret,
     järvet, kaupungit, maakunnat ja kansallispuistot koon mukaan. */
  { slug: "jarjesta", ryhma: "jarjesta", laji: "Järjestyspeli", nimi: "Järjestä", etusivu_rivi: "Laita ihmiset, paikat ja puolueet oikeaan järjestykseen", href: "/peli/jarjesta", kuva: null, aksentti: "#F0A24B", tila: "pelattava", julkaisu: null },
  { slug: "vaalipiiriketju", ryhma: "jarjesta", laji: "Järjestä", nimi: "Vaalipiiriketju", tavut: "Vaali|piiri|ketju", etusivu_rivi: "Ketjuta kansanedustajat vaalipiireittäin", href: "/peli/vaalipiiriketju", kuva: "/20/vaalit/vaalipiiriketju.webp", aksentti: JARJ, tila: "pelattava", julkaisu: null },
];

/** Pelimuoto tänään: Tulossa-kortti, jolla on osoite, syttyy pelattavaksi julkaisupäivänä ilman käsin vaihtoa
 *  (Mikä maa? julkaistu 7.11.2026). Esikatselussa ja paikallisesti julkaisupäivää ei odoteta, jotta kortin voi testata etukäteen. */
export function pelimuotoTanaan(p: EtusivunPelimuoto, tanaan: string): EtusivunPelimuoto {
  const esikatselu = typeof window === "undefined" && process.env.VERCEL_ENV !== "production";
  return p.tila === "tulossa" && p.julkaisu && p.href && (tanaan >= p.julkaisu || esikatselu) ? { ...p, tila: "pelattava" } : p;
}

/** Näkyykö pelimuoto etusivulla tänään (Tulossa-sääntö). tanaan = YYYY-MM-DD. */
export function nakyyEtusivulla(p: EtusivunPelimuoto, tanaan: string): boolean {
  if (p.tila === "pelattava") return true;
  if (!p.julkaisu) return false;
  const ero = (Date.parse(p.julkaisu) - Date.parse(tanaan)) / 864e5;
  return ero >= 0 && ero <= TULOSSA_PAIVAA;
}
