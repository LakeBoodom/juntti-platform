// KOKOELMARUNKO 3 — asetusmalli (CC_BRIEF_KOKOELMARUNKO_MUSIIKKI_PILOTTI, Heikki 24.12.2026). Yksi runko kaikille
// kokoelmille: uusi kokoelma on uusi asetustiedosto, ei uutta sivukoodia. Visat ja osioiden jäsenyydet tulevat
// nykyisestä kokoelma-asetuksesta (Kokoelma, lib/kokoelmat/<slug>.ts); tässä on vain uuden rungon oma sisältö.
import type { Kausi } from "@/lib/kausi";
import type { PelimuotoKortti } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import type { RyhmaKey } from "@/lib/henkiloRyhmat";
import type { UlkoinenKohde } from "../data";
import type { Kokoelma } from "../tyypit";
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

/** Kerran päivässä tai useammin vaihtuva peli, joka näytetään isona kuvakorttina tuoreimmalla sisällöllään. */
export type PaivanPeli = "mika-maa" | "saaniekka" | "kelikamera";
/** Karttapeli tekstikorttina: viikon reitti tai päivän vuoro. */
export type Reittipeli = "rajanaapurit" | "osavaltiot" | "kuntaliitos" | "junankuljettaja";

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
  /** Upotetun visan slug. */
  sisaanheitto: string;
  pelit: {
    otsikko: string;
    /** Valmiiksi haetut päivän haasteet (Juhlat: joulupelit): Kaksi totta ensimmäisenä, muut omien pelimuotojensa joukkoon. */
    haasteet?: PelimuotoKortti[];
    /** Karttapelit, kortti kustakin (ensimmäisinä). */
    reitit?: Reittipeli[];
    /** Kokoelman oma peli tekstikorttina (reittien jälkeen). */
    omat?: { laji: string; kysymys: string; href: string }[];
    /** Kumpi?-teemat, kortti kustakin. */
    kumpi?: string[];
    /** Järjestä-pakat ja korttien tehtävät. */
    jarjesta?: { pakka: string; kysymys: string }[];
    /** Älypeli ja sen aihe. */
    alypeli?: { peli: AlyPeli; aihe?: string };
    /** Tupla tai kuitti -teema. */
    tupla?: string;
    /** Visapaketti tekstikorttina viimeisenä. */
    paketti?: { kysymys: string; href: string };
    /** Linkki korttien alla: loput pelit. */
    kaikki?: { nimi: string; href: string };
  };
  ajankohtaista: {
    /** Oletus "Ajankohtaista nyt". */
    otsikko?: string;
    /** Osio ennen pelejä (Juhlat kausien välissä). */
    ensin?: true;
    /** Synttärit: henkilöryhmät, joiden julkaistut visat sopivat kokoelmaan. */
    synttarit?: SynttariRyhma[];
    juhlapaivat?: Juhlapaiva[];
    /** Aikamatkan päivän vuosi tältä väliltä: vaihtuu päivittäin, sama kaikille. */
    aikamatka?: { alku: number; loppu: number };
    laskennat?: Lahtolaskenta[];
    kaudet?: Kausirivi[];
  };
  /** Tunnusosa heti sisäänheiton alla: vuosikymmenet, joilta Aikamatkassa on peli. */
  vuosikymmenet?: { alku: number; loppu: number };
  /** Tunnusosa heti sisäänheiton alla: päivän pelit isoina kortteina. Nämä pelit eivät ole sivulla promoina. */
  paivanPelit?: { otsikko: string; pelit: PaivanPeli[] };
  /** Tunnusosa osioiden yläpuolella: aikajana näistä osioista (sirun nimi ja vuodet kokoelman osiosta: chip, vuodet).
   *  Osiot ovat sivulla ensimmäisinä; muut osiot tulevat perään ilman sirua. */
  aikajana?: string[];
  /** Aikajanan nimi ruudunlukijalle, oletus "Aikakaudet". */
  aikajananNimi?: string;
  /** Sisäänheiton jatkot osioiden järjestyksessä (Juhlat: lähin juhla ensin), osion sisällä suosituin ensin. Oletus: koko kokoelman suosituin. */
  jatkotOsioittain?: true;
  /** Promot kiertävät päivittäin tässä joukossa; sivulla ei koskaan samaa kahdesti. */
  promot: PromoAvain[];
  /** Tupla-promon aihe, kun kokoelman Pelaa-osiossa ei ole Tuplaa. Vain kokoelmaan kuuluva aihe. */
  tuplaPromo?: string;
  /** Osioiden järjestys ja otsikot; slug = kokoelman osio. Listaamattomat tulevat perään omilla nimillään. */
  osiot: { slug: string; otsikko?: string; /** Henkilökortit (pyöreä kuva ja nimi); kortti vie henkilösivulle. */ henkilot?: true }[];
  /** Suosittelevat-osion kuva: Laura ja Mikko kokoelman aiheessa (oma kopio public/-kansiossa). */
  juontajat: { src: string; pos?: string };
  /** Kolme korttia muista aiheista Päivän visan lisäksi. Puuttuva → muiden kokoelmien suosituimmat visat. */
  suositukset?: Suositus[];
  muualla: { otsikko: string; linkit: { nimi: string; href: string }[] };
};
