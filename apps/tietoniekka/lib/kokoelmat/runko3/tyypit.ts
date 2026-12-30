// KOKOELMARUNKO 3 — asetusmalli (CC_BRIEF_KOKOELMARUNKO_MUSIIKKI_PILOTTI, Heikki 24.12.2026). Yksi runko kaikille
// kokoelmille: uusi kokoelma on uusi asetustiedosto, ei uutta sivukoodia. Visat ja osioiden jäsenyydet tulevat
// nykyisestä kokoelma-asetuksesta (Kokoelma, lib/kokoelmat/<slug>.ts); tässä on vain uuden rungon oma sisältö.
import type { Kausi } from "@/lib/kausi";
import type { PelimuotoKortti } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import type { SeuranTiedot } from "@/lib/jaakiekko";
import type { RyhmaKey } from "@/lib/henkiloRyhmat";
import type { UlkoinenKohde } from "../data";
import type { Karttapeli, KuvavisaAvain } from "@/lib/promo/data";
import type { Pelipromo } from "@/lib/promo/tyypit";
import type { Kokoelma } from "../tyypit";
import type { AjankohtaistaRivi, SisaanheittoVisa } from "./data";
import type { PromoAvain } from "./promot";

export type Lahtolaskenta = {
  /** Tapahtuman päivä "2027-02-20". Rivi poistuu, kun päivä on mennyt. */
  pvm: string;
  /** "UMK-finaaliin: lämmittele Euroviisuilla" (luku ja "päivää" tulevat eteen). */
  teksti: string;
  /** Teksti tapahtumapäivänä, kun edessä lukee "Tänään". */
  tanaan: string;
  href: string;
};
/** Iso laskuri heron koukun alla, esim. vaaleihin. Poistuu, kun päivä on mennyt. */
export type Laskuri = Pick<Lahtolaskenta, "pvm" | "teksti" | "tanaan">;
export type Kausirivi = { kausi: Kausi; /** "Joulu" */ merkki: string; teksti: string; href: string };

/** Joka vuosi samana päivänä toistuva päivä (liputuspäivä). Näkyy 7 päivän ikkunassa ja vie päivään sopivaan visaan. */
export type Juhlapaiva = { kk: number; pv: number; teksti: string; /** Visan slug; julkaisematon → riviä ei näytetä. */ visa: string };
/** Henkilöryhmä, tarvittaessa rajattuna lajiin (media + elokuva = ohjaajat). */
export type SynttariRyhma = { ryhma: RyhmaKey; laji?: string };

/** Laura ja Mikko suosittelevat: visa toisesta kokoelmasta (nimi ja kuva datasta) tai peli. */
export type Suositus = { visa: string } | { merkki: string; vari: string; nimi: string; href: string; kuva: string; kuvaPos?: string };

/** Sijoitusnauhan vuosi. `arvo` = "11." tai "–", `kuvaus` ruudunlukijalle, `visat` = vuoden visat tärkein ensin (slug). */
export type Sijoitus = { vuosi: number; arvo: string; kuvaus: string; taso?: "voitto" | "karki" | "poissa"; visat: string[] };

/** Asetus, tai päivästä laskettu asetus (Juhlat: kausi vaihtaa heron, haasteen ja sisäänheiton). null = ei tietokantayhteyttä. */
export type AsetusTaiPaivasta = Runko3Asetus | ((iso: string) => Promise<Runko3Asetus | null>);

export type Runko3Asetus = {
  kokoelma: Kokoelma;
  /** Kokoelman oma tietolähde, kun kortit eivät tule suoraan visataulusta (Vaalit: visat ja henkilöt). */
  kohteet?: () => Promise<UlkoinenKohde[]>;
  /** Yläotsikon ja aksentin väri tummalla pohjalla (≥ 4,5:1). */
  aksentti: string;
  /** h1:n koukku; aihesana (kokoelma.nimi) on samassa h1:ssä yläotsikkona. */
  koukku: string;
  laskuri?: Laskuri;
  /** Haastepalkki koukun alla ("Joulun haaste 3/13"): osion visat ja niistä tässä selaimessa pelatut. */
  haaste?: { nimi: string; osio: string };
  /** Upotetun visan slug, tai valmis visa, jota ei ole visataulussa (Tähdet: Kuka kuvassa?). */
  sisaanheitto: string | (() => Promise<SisaanheittoVisa | null>);
  /** Tunnusosa heti sisäänheiton alla: haku sivun henkilökorteista (sirut rajaavat ryhmään) tai visakorteista (sirut ovat linkkejä). */
  haku?: { nimi: string; mista: "henkilot" } | { nimi: string; mista: "visat"; linkit: { nimi: string; href: string }[] };
  /** Sivun alkuosa pysyy kokoelman aiheessa (Heikki 30.12.2026): sisäänheitto → ensimmäinen osio → valitsin → pelit → toinen osio →
   *  Ajankohtaista → loput osiot ja promot. Numerot ovat osioita sivun järjestyksessä: 1 = toisen osion jälkeen (oletus). */
  jarjestys?: { ajankohtaista?: number; /** Ensimmäinen toisen aiheen promo. */ promot?: number; /** Tämä promo on aina ensimmäisessä promopaikassa. */ ekaPromo?: PromoAvain };
  /** Ensimmäinen osio, kun se on muu kuin `osiot`-järjestyksen ensimmäinen (Heikki 25.12.2026).
   *  Osio ei näy alempana toista kertaa. `kaudet` vaihtaa osion päivän mukaan itsestään, ensimmäinen osuva voittaa. */
  karki?: { osio: string; kaudet?: { kausi: Kausi; osio: string }[] };
  /** Tunnusosa kärkiosion ja pelien välissä: seuravalitsin. Ryhmä = kokoelman osio, jonka visat ovat seuravisoja (jäsenyys kannan
   *  tagista); osio ei silloin ole sivulla toista kertaa kortteina. Nimet ja värit visan slugista. */
  seurat?: { nimi: string; ryhmat: { osio: string; nimi: string }[]; tiedot: (visanSlug: string) => SeuranTiedot | null };
  /** Tunnusosa kärkiosion ja pelien välissä: lajivalitsin. Lajit = sivun osiot; omatSivut = lajit, joilla on oma kokoelmasivu
   *  (nuoli, vie sinne). Kuvake slugista (Lajivalitsin.tsx). */
  lajit?: { nimi: string; omatSivut: { slug: string; nimi: string; href: string }[] };
  /** Viimeinen osio: lajin henkilöt henkilökortteina, tunnetuimmat ensin (sama data kuin Tähdet ja legendat). */
  henkilot?: { otsikko: string; lajit: string[] };
  /** Visan id → kortin nimi ja osoite, kun kortti vie visan omalle aihesivulle (Kaupungit: kaupunkisivu). Sisäänheiton
   *  jatkot pelaavat silti itse visan, ja sisäänheittovisan kortti pysyy osiossaan. */
  kortit?: () => Promise<Map<string, { nimi?: string; href: string }>>;
  pelit: {
    otsikko: string;
    /* Pelirivin pelit (brief 27.12.2026). Jokainen yksittäinen peli on kortti (lib/promo/data.ts); järjestys rivillä on tämä. */
    /** Sivun omat pelit valmiina promoina (Tähdet). */
    omat?: Pelipromo[];
    /** Valmiiksi haetut päivän haasteet (Juhlat: joulupelit). */
    haasteet?: PelimuotoKortti[];
    /** Mikä maa? kokoelman omasta aiheesta. */
    mikaMaa?: "euroviisut";
    karttapelit?: Karttapeli[];
    /** Kumpi?-teemat: kortissa yksi, vaihtuu päivittäin. */
    kumpi?: string[];
    /** Järjestä-pakat, joista jokainen on kortti. */
    jarjesta?: string[];
    /** Tupla tai kuitti -teema. */
    tupla?: string;
    /** Älypeli ja sen aihe. */
    alypeli?: { peli: AlyPeli; aihe?: string };
    /** Kumpi? omasta seurasta (seuravalinta). */
    omaSeura?: true;
    kuvavisat?: KuvavisaAvain[];
    /** Kauden visapaketti. */
    visapaketti?: { nimi: string; href: string };
    /** Listalinkit korttien alla ("Kaikki karttapelit"). Yksittäinen peli ei ole koskaan linkkinä. */
    linkit?: { nimi: string; href: string }[];
  };
  ajankohtaista: {
    /** Oletus "Ajankohtaista nyt". */
    otsikko?: string;
    /** Synttärit: henkilöryhmät, joiden julkaistut visat sopivat kokoelmaan. */
    synttarit?: SynttariRyhma[];
    /** Synttärien valinta henkilön slugista: pienin luku ensin, null = ei näytetä. Rivit ovat silti päiväjärjestyksessä. */
    synttariTaso?: (slug: string) => number | null;
    juhlapaivat?: Juhlapaiva[];
    /** Aikamatkan päivän vuosi tältä väliltä: vaihtuu päivittäin, sama kaikille. */
    aikamatka?: { alku: number; loppu: number };
    laskennat?: Lahtolaskenta[];
    kaudet?: Kausirivi[];
    /** Valmiit rivit (Luonto: vuodenajan visat). */
    rivit?: AjankohtaistaRivi[];
  };
  /** Tunnusosa ensimmäisen osion alla: vuosikymmenet, joilta Aikamatkassa on peli. */
  vuosikymmenet?: { alku: number; loppu: number };
  /** Tunnusosa heti sisäänheiton alla: päivän pelit promokortteina. Nämä pelit eivät ole sivulla mainospaikoissa. */
  paivanPelit?: { otsikko: string; pelit: PromoAvain[] };
  /** Tunnusosa osioiden yläpuolella: aikajana näistä osioista (sirun nimi ja vuodet kokoelman osiosta: chip, vuodet).
   *  Osiot ovat sivulla ensimmäisinä; muut osiot tulevat perään ilman sirua. */
  aikajana?: string[];
  /** Tunnusosa osioiden yläpuolella: vuodet ja sijoitukset, uusin ensin. Vuosi, jolla on sisältöä sivulla, on linkki. */
  sijoitukset?: { nimi: string; hae: (/** Sivun visat. */ slugit: string[]) => Promise<Sijoitus[]> };
  /** Aikajanan nimi ruudunlukijalle, oletus "Aikakaudet". */
  aikajananNimi?: string;
  /** Sisäänheiton jatkot osioiden järjestyksessä (Juhlat: lähin juhla ensin), osion sisällä suosituin ensin. Oletus: koko kokoelman suosituin. */
  jatkotOsioittain?: true;
  /** Sisäänheiton jatkot henkilöiden visoista, enintään näin monta. Oletus: henkilöosiot eivät ole jatkoissa. */
  henkilojatkot?: number;
  /** Kierto valitsee päivän promot tästä joukosta, ja ne ovat sivulla tämän listan järjestyksessä. Sivulla ei koskaan samaa kahdesti. */
  promot: PromoAvain[];
  /** Tietokoneen promokaistan pari vaakakortille, kun kokoelman omat promot eivät riitä: Kumpi?-teema, jota Pelaa-osiossa ei ole. */
  kaistapari?: { kumpi: string };
  /** Kokoelman megavisa (slug listasta MEGA_GRID): oma kortti pelien alla. */
  megavisa?: string;
  /** Tupla-promon aihe, kun kokoelman Pelaa-osiossa ei ole Tuplaa. Vain kokoelmaan kuuluva aihe. */
  tuplaPromo?: string;
  /** Osioiden järjestys ja otsikot; slug = kokoelman osio. Listaamattomat tulevat perään omilla nimillään. */
  osiot: { slug: string; otsikko?: string; /** Henkilökortit (pyöreä kuva ja nimi); kortti vie henkilösivulle. */ henkilot?: true }[];
  /** Kolme korttia muista aiheista Päivän visan lisäksi. Puuttuva → muiden kokoelmien suosituimmat visat. */
  suositukset?: Suositus[];
  muualla: { otsikko: string; linkit: { nimi: string; href: string }[] };
};
