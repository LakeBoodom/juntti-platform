// LAITA JÄRJESTYKSEEN — pakat (brief TOTEUTUSBRIEF_JARJESTA_JA_KARTTAPELI §2 3.10.2026 + vaalit-brief §2 5.10.2026).
//
// Pakka = konfiguraatio, ei kantataulu. Data tulee fact_entities + fact_attributes -tauluista
// (attrKey + scope). Peli EI riipu fact_attribute_defs.enabled-kytkimestä: se koskee vain
// Kumpi?-peliä. Siksi pakka kantaa itse arvontavälin (`vali`) ja yksikön.
//
// Kaikki pakat: `pick` kohdetta eri arvoilla (tasapelit sallitaan vain, jos muuten ei saada täyttä
// kierrosta), paljastuksessa display_value + lähteen verkkotunnus, kuvat joko kaikille tai ei kenellekään.
//
// Tämä tiedosto on tavallinen moduuli (ei "use server"), joten sitä voi käyttää sekä
// palvelimella (sivu, OG-kuva, sitemap, pelirekisteri) että clientillä.

import type { KasinKoukku } from "@/lib/koukku";
import { EUROVIISUT_JULKAISTU } from "@/lib/euroviisutJulkaisu";
import { JOULUKAUSI, JOULUPELIT_JULKAISTU } from "@/lib/jouluJulkaisu";
import type { Kausi } from "@/lib/kausi";
import { NOSTALGIA_JULKAISTU } from "@/lib/nostalgiaJulkaisu";
import { NOSTALGIA_ALKU, NOSTALGIA_LOPPU, NOSTALGIA_VUOTONIMET } from "@/lib/nostalgiaPelit";

/** Luettelosivun ryhmät. "luvut" = pakat, joissa järjestetään lukumäärän mukaan (Heikki 31.12.2026: oma ryhmänsä). */
export type PakkaRyhma = "politiikka" | "viihde" | "tiede" | "urheilu" | "luvut";

export type Pakka = {
  slug: string;
  /** false = konfiguraatio valmiina, mutta ei sivua/sitemapia/hubiriviä (odottaa hyväksyntää). */
  julkaistu: boolean;
  /** Julkaisematon pakka pelattavissa esikatselussa (ei tuotannossa): sivu ja kierrokset, ei hubia eikä sitemapia. */
  esikatselu?: boolean;
  /** Kausipakka (joulu): hubissa, "Seuraava rivi" -kierrossa ja sivukartassa vain kauden aikana (lib/kausi.ts). */
  kausi?: Kausi;
  /** Aloitussivun H1 (Heikki 25.12.2026): peruste ja suunta näkyvät otsikossa. Aika ja koko: "<Aihe> <mistä> <mihin>"
   *  ("Tunturit korkeimmasta matalimpaan"), määrä: "<Aihe>: eniten <mitä> ensin". Korttien lyhyt nimi on kortti.otsikko. */
  otsikko: string;
  /** <title> ilman sivuston nimeä. */
  seoTitle: string;
  /** Meta description ja aloitusnäkymän kuvaus. */
  kuvaus: string;
  /** Lähdedatan todellinen kattavuus, näytetään aina (brief §2). */
  rajaus: string;
  kind: string;
  /** Monen kindin pakka (tietomalli vaihe B): pooli = kaikki nämä kindit, `kind` ohitetaan.
   *  Esim. ["recurring_event", "attraction"] + attrKey "start_year". Puuttuu → pelkkä `kind`. */
  kinds?: string[];
  /** Vain tämän ryhmän entiteetit (fact_entities.group_key), esim. "festivaali". */
  groupKey?: string;
  attrKey: string;
  /** '' = koko ura / oletus; muuten esim. seura ('Tappara'). */
  scope: string;
  /** desc = suurin ylimpänä, asc = pienin (vanhin) ylimpänä. */
  direction: "asc" | "desc";
  /** Arvottavien kohteiden vähimmäisero, jotta järjestys on yksikäsitteinen. */
  vali: { tapa: "suhteellinen" | "absoluuttinen"; min: number };
  /** Lisätään pelkän luvun perään ("101" → "101 maaottelua"). */
  yksikko: string;
  /** Yksikkö, kun arvo on 1 ("1 voitto"). Puuttuu → `yksikko`. */
  yksikkoYksi?: string;
  /** Kysymys uudesta kortista ({n} = kohteen nimi) ja rivin päiden napit ({a} = reunimmaisen arvo), jos ne eivät ole
   *  oletukset "Ennen vuotta {a}" ja "Vuoden {a} jälkeen" tai "Enemmän kuin {a}" ja "Vähemmän kuin {a}". */
  rivi: { kysymys: string; ennen?: string; jalkeen?: string };
  pool?: {
    maxProminence?: 1 | 2 | 3;
    /** Vain tänä vuonna tai myöhemmin syntyneet (attr `birth`). Heikki 3.10.: Leijonat ja Tappara 1960+
     *  ≈ ura 1980-luvulta. Kohde, jolta syntymäaika puuttuu, pidetään mukana (ei pudoteta datan aukon takia). */
    syntynytVahintaan?: number;
    /** Vain nämä entiteetit nimen mukaan (esim. Suomen järvet maailman järvien joukosta). */
    vainNimet?: string[];
    /** Nämä pois (esim. Ukko-Koli on vaara, ei tunturi). */
    poisNimet?: string[];
    /** Vain entiteetit, joilla on tämä tagi (kunnat: "yleinen" = yleisiin peleihin, Cowork 26.11.2026). */
    tagi?: string;
    /** Vain entiteetit, joilla on jokin näistä tageista (tiede tai teknologia). */
    tagit?: string[];
    /** Entiteetit, joilla on jokin näistä tageista, pois (jouluelokuvat ovat omassa pakassaan). */
    poisTagit?: string[];
    /** Vain arvot, jotka eivät enää muutu (fact_attributes.volatility = stable): uransa lopettaneet urheilijat. */
    vainPysyvat?: boolean;
    /** Vain kohteet, joiden toinen attribuutti on enintään `max` (Euroviisut: tunnettuus ≤ 2). Puuttuva arvo → pois,
     *  paitsi `puuttuvaKelpaa` (ulkomaisilla tv-sarjoilla ei ole tunnettuutta: valittu kantaan tunnettuina). */
    attrEnintaan?: { attrKey: string; max: number; puuttuvaKelpaa?: boolean };
    /** Vain kohteet, joiden pakan arvo on välillä (Nostalgia 9.12.2026: vuodet 1960–2005). */
    arvoValilla?: { min: number; max: number };
  };
  /** Tekstikortit: ei kuvapaikkaa koskaan. Muuten kuvat näytetään vain, jos kaikilla on kuva. */
  piilotaKuva?: boolean;
  /** Näytä kortilla rooli ilman lajia ("kansallispuisto · Lappi" → "Lappi"). Muuten ei roolia. */
  naytaRooli?: boolean;
  /** Kortin rooli toisen attribuutin tekstiarvosta (esim. mp_party → "Kokoomus"). */
  rooliAttr?: string;
  collection: { slug: string; nimi: string };
  /** Kortin nimi ja peruste (promokortti, luettelosivu). */
  kortti: { otsikko: string; meta: string };
  /** Pelimuotokorttien kuva (public/, n. 720 px leveä). */
  korttikuva: string;
  /** Luettelosivun aiheryhmä. */
  ryhma: PakkaRyhma;
  /** Nimi luettelosivulla, jos kortin otsikko ei yksin kerro aihetta. */
  luettelonimi?: string;
  /** Pelin lause (CD 3d): peruste ja suunta. */
  pelilause: string;
  /** Esikatselukortin vertailukoukku (v4 §4, vaihe 4): kaksi pakan kohdetta aakkosjärjestyksessä. */
  koukku?: KasinKoukku;
  /** Jakokuvan taustakuva (public/). */
  kuva: string;
};

const VAALIT = { slug: "vaalit", nimi: "Vaalit ja politiikka" };
const VAALIT_KUVA = "/20/vaalit/hero.webp";
/** Eri arvot (epoch-sekunnit, vuodet, paikat): mikä tahansa ero kelpaa. */
const ERI = { tapa: "absoluuttinen", min: 0.001 } as const;
const EUROVIISUT = { slug: "euroviisut", nimi: "Euroviisut" };
const NOSTALGIA = { slug: "nostalgia", nimi: "Nostalgia" };
const JUHLAT = { slug: "juhlat", nimi: "Juhlat" };
const TV = { slug: "tv", nimi: "TV ja suoratoisto" };
const ELOKUVAT = { slug: "elokuvat", nimi: "Elokuvat" };
const TIEDE = { slug: "tiede", nimi: "Tiede ja teknologia" };
const URHEILU = { slug: "urheilu", nimi: "Urheilu" };
const JALKAPALLO = { slug: "jalkapallo", nimi: "Jalkapallo" };
/** Olympiamitalipakan urheilijat (Heikki 24.12.2026: vain tunnetuimmat). Kannan prominence ja tunnettuus puuttuvat
 *  henkilöiltä, joten rajaus on nimilista. Nimet kuten fact_entities.name. */
const OLYMPIATAHDET = [
  "Michael Phelps", "Larisa Latynina", "Marit Bjørgen", "Ole Einar Bjørndalen", "Ireen Wüst", "Bjørn Dæhlie",
  "Paavo Nurmi", "Mark Spitz", "Carl Lewis", "Nadia Comăneci", "Usain Bolt", "Shelly-Ann Fraser-Pryce", "Ville Ritola",
  "Clas Thunberg", "Eero Mäntyranta", "Marja-Liisa Kirvesniemi", "Veikko Hakulinen", "Gunde Svan", "Harri Kirvesniemi",
  "Mika Myllylä", "Thomas Alsgaard", "Aino-Kaisa Saarinen", "Alberto Tomba", "Emil Zátopek", "Hannes Kolehmainen",
  "Juha Mieto", "Matti Nykänen", "Samppa Lajunen", "Eliud Kipchoge", "Jesse Owens", "Kamil Stoch", "Kenenisa Bekele",
  "Lasse Virén", "Marjo Matikainen-Kallström", "Matti Hautamäki", "Michael Johnson", "Mo Farah", "Petter Northug",
  "Simon Ammann", "Hannu Manninen", "Jari Isometsä", "Lindsey Vonn", "Pertti Karppinen", "Seppo Räty", "Toni Nieminen",
  "Janne Ahonen", "Jani Soininen", "Tapio Rautavaara", "Tero Pitkämäki", "Tiina Lillak", "Pekka Vasala", "Tapio Korjus",
  "Tanja Poutiainen", "Jani Sievinen",
];
/** Kotimaiset ohjelmat, joilta puuttuu kannasta tagi "kotimainen" (tarkistettu 31.12.2026). */
const KOTIMAISET_ILMAN_TAGIA = [
  "Ivalo", "Karppi", "Sorjonen", "Putous", "Syke", "Tanssii tähtien kanssa", "Vain elämää", "Uuden Musiikin Kilpailu",
  "Selviytyjät Suomi", "Maajussille morsian", "Metsäkylän kaverit", "Muumilaakson tarinoita",
];
/** Tieteen käännekohdista pois: ohjelmistoversiot, yrityskaupat, lakkautukset ja muut, jotka eivät ole käännekohtia,
 *  vuosi nimessä sekä nimet, jotka eivät mahdu korttiin luettavina. */
const KAANNEKOHDAT_POIS = [
  "Telstar-satelliitti välitti ensimmäisen suoran tv-lähetyksen Atlantin yli",
  /* Yhtiöiden perustamiset ovat omassa pakassaan (Yhtiöt). */
  "Microsoft perustettiin", "Apple perustettiin", "Amazon perustettiin", "Netflix perustettiin", "Google perustettiin", "Facebook perustettiin",
  "Turun yliopisto perustettiin", "Linuxin versio 1.0 julkaistiin", "Windows 95 tuli myyntiin", "Windows 98 julkaistiin",
  "Windows XP tuli myyntiin", "Windows XP:n tuki päättyi", "Windows 7 julkaistiin", "Windows 10 julkaistiin",
  "Windows 11 julkaistiin", "Supernova 1987A havaittiin paljain silmin", "Google osti YouTuben",
  "Google Street View julkaistiin Suomessa", "Elon Musk osti Twitterin",
  "Australia kielsi sosiaalisen median alle 16-vuotiailta",
  "CrowdStriken päivitys kaatoi Windows-koneita ympäri maailmaa",
  "Oululainen tietoturvayhtiö löysi Heartbleed-haavoittuvuuden", "NMT-matkapuhelinverkko suljettiin Suomessa",
  "Viimeiset lankapuhelinliittymät lakkautettiin Suomessa",
  "Viimeinen luonnollisesti tarttunut isorokkotapaus todettiin Somaliassa",
  "Suomen ensimmäinen tietokone, Postisäästöpankin IBM 650, otettiin käyttöön",
  "Hymiötä :-) ehdotettiin ensimmäisen kerran käytettäväksi sähköisissä viesteissä",
  "IBM:n Deep Blue -tietokone voitti shakin maailmanmestari Garri Kasparovin", "Tiedekeskus Heureka avattiin Vantaalla",
  "Sikainfluenssa alkoi levitä maailmalla", "Kiinalainen luotain laskeutui ensimmäisenä Kuun pimeälle puolelle",
  "Supertietokone Lumi otettiin käyttöön Kajaanissa",
];
/** Urheiluhetkistä pois: nimi paljastaa järjestyksen toiseen tapahtumaan nähden tai on kortille liian pitkä. */
const URHEILUHETKET_POIS = [
  "Suomi voitti jääkiekon MM-hopeaa hävittyään finaalin Kanadalle rangaistuslaukauksin",
  "Koronan vuoksi siirretyt Tokion olympialaiset alkoivat",
  "Helsinki valittiin toisen kerran kesäolympialaisten isännäksi",
  "Leijonat hävisi kotikisojen MM-puolivälierän Ruotsille 5–6 johdettuaan 5–1",
  "Moskovan kesäolympialaiset järjestettiin länsimaiden boikotin varjossa",
  "Diego Maradona teki jalkapallon MM-kisoissa niin sanotun vuosisadan maalin",
  "Helsingin uusi monitoimiareena vihittiin käyttöön jääkiekon MM-kisojen alla",
  "Sabastian Sawe juoksi ensimmäisenä maratonin alle kahden tunnin virallisessa kilpailussa",
];
/** Nostalgiapakkojen tapahtumat, jotka sivuavat nostalgiavisojen kysymyksiä tai vastauksia (kanta 9.12.2026): pois. */
const NOSTALGIA_TAPAHTUMAT_POIS = [
  // Yli 72 merkkiä: ei mahdu kortille luettavasti (laatuportti)
  "Mika Häkkinen loukkaantui vakavasti ulosajossa Australian GP:n aika-ajoissa",
  "Suomi voitti jääkiekon MM-hopeaa hävittyään finaalin Kanadalle rangaistuslaukauksin",
  "Helsingin uusi monitoimiareena vihittiin käyttöön jääkiekon MM-kisojen alla",
  "Veikka Gustafsson nousi ensimmäisenä suomalaisena Everestille ilman lisähappea",
  "Eduskunta päätti, että presidentti valitaan jatkossa suoralla kansanvaalilla",
  "Soutaja Pertti Karppinen valittiin toisena vuonna peräkkäin vuoden urheilijaksi",
  "Presidentti Urho Kekkonen jäi sairauslomalle", "Uuno Turhapuron aviokriisi sai ensi-iltansa", "Helsingin metro avattiin",
  "Presidentti Mauno Koivisto täytti 60 vuotta", "Ensimmäiset yleisurheilun MM-kisat järjestettiin Helsingissä",
  "Suomen ensimmäinen koeputkilapsi syntyi", "Suomen ensimmäinen kaupallinen paikallisradio aloitti lähetykset",
  "Karhu valittiin Suomen kansalliseläimeksi", "Suomi liittyi EFTAn täysjäseneksi", "Urho Kekkosen museo avattiin Tamminiemessä",
  "Harri Holkerin hallitus aloitti", "Suomessa otettiin käyttöön uudet 10 ja 50 pennin kolikot", "Suomen markka devalvoitiin 12,3 prosentilla",
  "Esko Ahon hallitus aloitti", "Linux julkaistiin", "Suomen markka päästettiin kellumaan ja sen arvo romahti",
  "Presidentti Mauno Koivisto muutti uuteen Mäntyniemen virka-asuntoon", "Suomen Pankki laski liikkeelle uuden 20 markan setelin",
  "Carl Barks vieraili Suomessa Aku Ankan 60-vuotisjuhlien kunniaksi", "Euro otettiin Suomessa käyttöön tilivaluuttana",
  "Kummelin ensimmäinen jakso esitettiin televisiossa", "Kymppitonni-visailun ensimmäinen jakso esitettiin",
  "Suomeen tuli uusi 1000 markan seteli",
  /* Tv-sarjojen alut ovat omassa pakassaan (Kotimaiset tv-sarjat). */
  "Salatut elämät -sarja alkoi", "Vintiöt-sketsisarja alkoi MTV3:lla", "Kyllä isä osaa -komediasarja alkoi Yle TV2:lla",
];

export const PAKAT: Pakka[] = [
  // ── Vaalit ja politiikka (brief 5.10.2026 §2) ──
  {
    slug: "presidentit",
    julkaistu: true,
    otsikko: "Presidentit: kuka aloitti ensin?",
    seoTitle: "Presidentit: kuka aloitti ensin?",
    kuvaus: "Laita kuusi Suomen presidenttiä järjestykseen sen mukaan, milloin heidän kautensa alkoi.",
    rajaus: "Suomen tasavallan presidentit vuodesta 1919, järjestys virkakauden alkamispäivän mukaan.",
    kind: "person",
    attrKey: "pres_start",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Milloin {n} aloitti presidenttinä?" },
    collection: VAALIT,
    kortti: { otsikko: "Presidentit", meta: "Kuka aloitti ensin?" },
    kuva: VAALIT_KUVA,
    korttikuva: "/20/vaalit/pakat/presidentit.webp",
    pelilause: "Presidentit virkaanastumisen mukaan, ensimmäinen ensin.",
    koukku: { kysymys: "Kumpi aloitti presidenttinä ensin?", vaihtoehdot: ["L. K. Relander", "P. E. Svinhufvud"] },
    ryhma: "politiikka",
  },
  {
    slug: "paaministerit",
    julkaistu: true,
    otsikko: "Pääministerit: kuka aloitti ensin?",
    seoTitle: "Pääministerit: kuka aloitti ensin?",
    kuvaus: "Laita kuusi Suomen pääministeriä järjestykseen sen mukaan, milloin heidän pääministerikautensa alkoi.",
    rajaus: "Itsenäisen Suomen pääministerit vuodesta 1917. Usean kauden pääministereillä ratkaisee ensimmäisen kauden alku.",
    kind: "person",
    attrKey: "pm_start",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Milloin {n} aloitti ensimmäisen kerran pääministerinä?" },
    collection: VAALIT,
    kortti: { otsikko: "Pääministerit", meta: "Kuka aloitti ensin?" },
    kuva: VAALIT_KUVA,
    korttikuva: "/20/vaalit/pakat/paaministerit.webp",
    pelilause: "Pääministerit ensimmäisen kauden mukaan, varhaisin ensin.",
    koukku: { kysymys: "Kumpi oli pääministerinä ensin?", vaihtoehdot: ["Esko Aho", "Harri Holkeri"] },
    ryhma: "politiikka",
  },
  {
    slug: "eduskuntaryhmat",
    julkaistu: true,
    otsikko: "Eduskuntaryhmät suurimmasta pienimpään",
    seoTitle: "Laita järjestykseen: eduskuntaryhmät koon mukaan",
    kuvaus: "Laita kuusi eduskuntapuoluetta järjestykseen sen mukaan, montako kansanedustajaa niillä on.",
    rajaus: "Istuvan eduskunnan puolueet, kansanedustajien määrä eduskunnan avoimen datan mukaan.",
    kind: "party",
    attrKey: "party_seats",
    scope: "",
    direction: "desc",
    vali: ERI,
    yksikko: "kansanedustajaa",
    rivi: { kysymys: "Kuinka monta kansanedustajaa puolueella on?" },
    piilotaKuva: true,
    collection: VAALIT,
    kortti: { otsikko: "Eduskuntaryhmät", meta: "Paikkamäärä" },
    kuva: VAALIT_KUVA,
    korttikuva: "/20/vaalit/pakat/eduskuntaryhmat.webp",
    pelilause: "Eduskuntaryhmät koon mukaan, suurin ensin.",
    koukku: { kysymys: "Kumpi eduskuntaryhmä on suurempi?", vaihtoehdot: ["Perussuomalaiset", "Sosialidemokraatit"] },
    ryhma: "politiikka",
  },
  {
    slug: "puolueet-ika",
    julkaistu: true,
    otsikko: "Puolueet vanhimmasta nuorimpaan",
    seoTitle: "Laita järjestykseen: eduskuntapuolueet perustamisvuoden mukaan",
    kuvaus: "Laita kuusi eduskuntapuoluetta järjestykseen perustamisvuoden mukaan.",
    rajaus: "Istuvan eduskunnan puolueet, perustamisvuosi puolueen Wikipedia-artikkelin mukaan.",
    kind: "party",
    attrKey: "party_founded",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Milloin tämä puolue perustettiin?" },
    piilotaKuva: true,
    collection: VAALIT,
    kortti: { otsikko: "Puolueiden ikä", meta: "Perustamisvuosi" },
    kuva: VAALIT_KUVA,
    korttikuva: "/20/vaalit/pakat/puolueet-ika.webp",
    pelilause: "Puolueet perustamisvuoden mukaan, vanhin ensin.",
    koukku: { kysymys: "Kumpi puolue on vanhempi?", vaihtoehdot: ["Keskusta", "Kokoomus"] },
    ryhma: "politiikka",
  },

  // ── Kaupungit ──
  {
    slug: "kaupungit-asukasluku",
    julkaistu: true,
    otsikko: "Kaupungit asukasluvultaan suurimmasta pienimpään",
    seoTitle: "Järjestä: Suomen kaupungit asukasluvun mukaan",
    kuvaus: "Järjestä kuusi Suomen kaupunkia asukasluvun mukaan suurimmasta pienimpään.",
    rajaus: "Suomen kaupungit, asukasluku Tilastokeskuksen mukaan 31.12.2025.",
    kind: "city",
    attrKey: "population",
    scope: "",
    direction: "desc",
    vali: { tapa: "suhteellinen", min: 0.05 },
    yksikko: "asukasta",
    rivi: { kysymys: "Kuinka monta asukasta kaupungissa on?", ennen: "Enemmän kuin {a}", jalkeen: "Vähemmän kuin {a}" },
    // Kannassa kaikki 308 kuntaa; yleiseen pakkaan vain yleiset (81).
    pool: { tagi: "yleinen" },
    piilotaKuva: true,
    naytaRooli: true,
    collection: { slug: "kaupungit", nimi: "Suomen kaupungit" },
    kortti: { otsikko: "Kaupungit", meta: "Asukasluku" },
    kuva: "/20/kaupungit/helsinki.webp",
    korttikuva: "/20/kaupungit/k/helsinki.webp",
    pelilause: "Kaupungit asukasluvun mukaan, suurin ensin.",
    koukku: { kysymys: "Kummassa kaupungissa on enemmän asukkaita?", vaihtoehdot: ["Oulu", "Turku"] },
    ryhma: "luvut",
  },
  // ── Leijonat ja Tappara odottavat hyväksyntää ──
  {
    slug: "leijonat-maaottelut",
    julkaistu: false,
    otsikko: "Leijonat: eniten maaotteluita ensin",
    seoTitle: "Laita järjestykseen: eniten maaotteluita pelanneet Leijonat",
    kuvaus: "Järjestä kuusi Leijonien pelaajaa maaotteluiden määrän mukaan – eniten pelannut ylimmäksi.",
    rajaus: "Leijonien kaikkien aikojen pistepörssin kärki, 1960 tai myöhemmin syntyneet pelaajat.",
    kind: "player",
    attrKey: "nt_games",
    scope: "",
    direction: "desc",
    vali: { tapa: "suhteellinen", min: 0.04 },
    yksikko: "maaottelua",
    rivi: { kysymys: "Kuinka monta maaottelua {n} pelasi?" },
    pool: { syntynytVahintaan: 1960 },
    collection: { slug: "jaakiekko", nimi: "Jääkiekko" },
    kortti: { otsikko: "Leijonat", meta: "Maaottelut" },
    kuva: "/20/jaakiekko/jk-leijonat-mm2019-kuva.webp",
    korttikuva: "/20/jaakiekko/jk-leijonat-mm2019-kuva.webp",
    pelilause: "Leijonat maaottelujen mukaan, eniten pelannut ensin.",
    ryhma: "luvut",
  },
  {
    slug: "tappara-pisteet",
    julkaistu: false,
    otsikko: "Tapparan pelaajat: eniten pisteitä ensin",
    seoTitle: "Laita järjestykseen: Tapparan kaikkien aikojen pistepörssi",
    kuvaus: "Järjestä kuusi Tapparan pelaajaa SM-liigapisteiden mukaan – eniten pisteitä kerännyt ylimmäksi.",
    rajaus: "SM-liigan runkosarja 1975–, pisteet Tapparan paidassa. 1960 tai myöhemmin syntyneet pelaajat.",
    kind: "player",
    attrKey: "liiga_points",
    scope: "Tappara",
    direction: "desc",
    vali: { tapa: "suhteellinen", min: 0.04 },
    yksikko: "pistettä",
    rivi: { kysymys: "Kuinka monta pistettä {n} teki Tapparassa?" },
    pool: { syntynytVahintaan: 1960 },
    collection: { slug: "jaakiekko", nimi: "Jääkiekko" },
    kortti: { otsikko: "Tappara", meta: "Pistepörssi" },
    kuva: "/20/jaakiekko/jk-tappara-kuva.webp",
    korttikuva: "/20/jaakiekko/jk-tappara-kuva.webp",
    pelilause: "Tapparalaiset pisteiden mukaan, eniten tehnyt ensin.",
    ryhma: "luvut",
  },
  // ── Euroviisut (Heikki 3.12.2026): julkaistaan kokoelman kanssa (lib/euroviisutJulkaisu.ts), siihen asti esikatselussa ──
  {
    slug: "euroviisut-suomen-edustajat",
    luettelonimi: "Suomen euroviisuedustajat",
    julkaistu: EUROVIISUT_JULKAISTU,
    esikatselu: true,
    otsikko: "Suomen euroviisuedustajat ensimmäisestä viimeisimpään",
    seoTitle: "Laita järjestykseen: Suomen euroviisuedustajat aikajärjestyksessä",
    kuvaus: "Laita kuusi Suomen euroviisukappaletta järjestykseen sen mukaan, minä vuonna ne edustivat Suomea.",
    rajaus: "Suomen edustajat Euroviisuissa 1961–2026. Vuoden 2020 kilpailu peruttiin.",
    kind: "eurovision_entry",
    groupKey: "euroviisut",
    attrKey: "esc_year",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Minä vuonna tämä kappale edusti Suomea Euroviisuissa?" },
    piilotaKuva: true,
    collection: EUROVIISUT,
    kortti: { otsikko: "Suomen edustajat", meta: "Edustusvuosi" },
    kuva: "/20/euroviisut/hero.webp",
    korttikuva: "/20/musiikki/jarjesta-euroviisut-suomen-edustajat.webp",
    pelilause: "Suomen euroviisut edustusvuoden mukaan, varhaisin ensin.",
    koukku: { kysymys: "Kumpi edusti Suomea Euroviisuissa aiemmin?", vaihtoehdot: ["Kirka: Hengaillaan", "Lordi: Hard Rock Hallelujah"] },
    ryhma: "viihde",
  },
  {
    slug: "euroviisut-voittajat",
    julkaistu: EUROVIISUT_JULKAISTU,
    esikatselu: true,
    otsikko: "Euroviisujen voittajakappaleet vanhimmasta uusimpaan",
    seoTitle: "Laita järjestykseen: Euroviisujen voittajat aikajärjestyksessä",
    kuvaus: "Laita kuusi euroviisuvoittajaa järjestykseen voittovuoden mukaan, vanhin ylimmäksi.",
    rajaus: "Euroviisujen tunnetuimmat voittajakappaleet 1964–2026.",
    kind: "eurovision_entry",
    attrKey: "esc_win_year",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Milloin tämä kappale voitti Euroviisut?" },
    pool: { attrEnintaan: { attrKey: "tunnettuus", max: 2 } },
    piilotaKuva: true,
    rooliAttr: "esc_win_country",
    collection: EUROVIISUT,
    kortti: { otsikko: "Euroviisuvoittajat", meta: "Voittovuosi" },
    kuva: "/20/euroviisut/hero.webp",
    korttikuva: "/20/musiikki/jarjesta-euroviisut-voittajat.webp",
    pelilause: "Euroviisuvoittajat voittovuoden mukaan, vanhin ensin.",
    koukku: { kysymys: "Kumpi voitti Euroviisut aiemmin?", vaihtoehdot: ["ABBA: Waterloo", "Céline Dion: Ne partez pas sans moi"] },
    ryhma: "viihde",
  },
  // ── Nostalgia (Heikki 9.12.2026, CC-brief "Nostalgia-kokoelmasivu" §2): julkaistaan kokoelman kanssa ──
  {
    slug: "nostalgia-tv-sarjat",
    julkaistu: NOSTALGIA_JULKAISTU,
    esikatselu: true,
    otsikko: "Kotimaiset tv-sarjat vanhimmasta uusimpaan",
    seoTitle: "Laita järjestykseen: kotimaiset tv-sarjat aloitusvuoden mukaan",
    kuvaus: "Laita kuusi kotimaista tv-sarjaa järjestykseen sen mukaan, minä vuonna ne alkoivat.",
    rajaus: "Kotimaiset tv-sarjat ja -ohjelmat, jotka alkoivat 1960–2005.",
    kind: "tv_series",
    attrKey: "tv_start_year",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Minä vuonna tämä ohjelma alkoi televisiossa?" },
    /* Nostalgiavisoissa esiintyvät sarjat pois (lib/nostalgiaPelit.ts). */
    pool: { tagi: "kotimainen", arvoValilla: { min: NOSTALGIA_ALKU, max: NOSTALGIA_LOPPU }, poisNimet: [...NOSTALGIA_VUOTONIMET] },
    piilotaKuva: true,
    collection: NOSTALGIA,
    kortti: { otsikko: "Kotimaiset tv-sarjat", meta: "Alkamisvuosi" },
    kuva: "/20/nostalgia/jarjesta-nostalgia-tv-sarjat.webp",
    korttikuva: "/20/nostalgia/jarjesta-nostalgia-tv-sarjat.webp",
    pelilause: "Kotimaiset tv-sarjat alkamisvuoden mukaan, varhaisin ensin.",
    koukku: { kysymys: "Kumpi alkoi televisiossa aiemmin?", vaihtoehdot: ["Hyvät herrat", "Salatut elämät"] },
    ryhma: "viihde",
  },
  {
    slug: "nostalgia-80-ja-90-luvun-suomi",
    julkaistu: NOSTALGIA_JULKAISTU,
    esikatselu: true,
    otsikko: "80- ja 90-luvun tapahtumat vanhimmasta uusimpaan",
    seoTitle: "Laita järjestykseen: 80- ja 90-luvun Suomen tapahtumat aikajärjestyksessä",
    kuvaus: "Laita kuusi 1980- ja 1990-luvun Suomen tapahtumaa järjestykseen sen mukaan, minä vuonna ne tapahtuivat.",
    rajaus: "Suomen tunnetuimmat tapahtumat 1980–1999 Aikamatkan vuosikorteista.",
    kind: "event",
    groupKey: "historia",
    attrKey: "year",
    scope: "",
    direction: "asc",
    /* Vuoden erot muistoissa ovat arvausta. */
    vali: { tapa: "absoluuttinen", min: 2 },
    yksikko: "",
    rivi: { kysymys: "Minä vuonna tämä tapahtui?" },
    pool: { tagi: "suomi", arvoValilla: { min: 1980, max: 1999 }, attrEnintaan: { attrKey: "tunnettuus", max: 2 }, poisNimet: NOSTALGIA_TAPAHTUMAT_POIS },
    piilotaKuva: true,
    collection: NOSTALGIA,
    kortti: { otsikko: "80- ja 90-luvun Suomi", meta: "Vuosi" },
    kuva: "/20/nostalgia/jarjesta-nostalgia-80-ja-90-luvun-suomi.webp",
    korttikuva: "/20/nostalgia/jarjesta-nostalgia-80-ja-90-luvun-suomi.webp",
    pelilause: "Suomen tapahtumat vuoden mukaan, varhaisin ensin.",
    koukku: { kysymys: "Kumpi tapahtui aiemmin?", vaihtoehdot: ["Martti Ahtisaari valittiin presidentiksi", "Mauno Koivisto aloitti toisen presidenttikautensa"] },
    ryhma: "viihde",
  },
  // ── Joulu ja uusivuosi (Cowork + Heikki 13.12.2026): kausipakat, hubissa ja sivukartassa vain kauden aikana ──
  {
    slug: "joululaulut",
    julkaistu: JOULUPELIT_JULKAISTU,
    esikatselu: true,
    kausi: JOULUKAUSI,
    otsikko: "Joululaulut vanhimmasta uusimpaan",
    seoTitle: "Laita järjestykseen: joululaulut vanhimmasta uusimpaan",
    kuvaus: "Laita kuusi joululaulua järjestykseen julkaisuvuoden mukaan, vanhin ylimmäksi.",
    rajaus: "Suomalaisia ja kansainvälisiä joululauluja.",
    kind: "song",
    attrKey: "song_year",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Milloin tämä joululaulu ilmestyi?" },
    pool: { tagi: "joulu" },
    piilotaKuva: true,
    collection: JUHLAT,
    kortti: { otsikko: "Joululaulut", meta: "Julkaisuvuosi" },
    kuva: "/20/juhlat/adventti.webp",
    korttikuva: "/20/juhlat/adventti-800.webp",
    pelilause: "Joululaulut julkaisuvuoden mukaan, vanhin ensin.",
    koukku: { kysymys: "Kumpi on vanhempi?", vaihtoehdot: ["Jingle Bells", "José Feliciano: Feliz Navidad"] },
    ryhma: "viihde",
  },
  {
    slug: "jouluelokuvat",
    julkaistu: JOULUPELIT_JULKAISTU,
    esikatselu: true,
    kausi: JOULUKAUSI,
    otsikko: "Jouluelokuvat vanhimmasta uusimpaan",
    seoTitle: "Laita järjestykseen: jouluelokuvat vanhimmasta uusimpaan",
    kuvaus: "Laita kuusi jouluelokuvaa järjestykseen ensi-iltavuoden mukaan, vanhin ylimmäksi.",
    rajaus: "Tunnettuja jouluelokuvia 1940-luvulta nykypäivään.",
    kind: "film",
    attrKey: "film_year",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Milloin tämä jouluelokuva sai ensi-iltansa?" },
    pool: { tagi: "joulu" },
    piilotaKuva: true,
    collection: JUHLAT,
    kortti: { otsikko: "Jouluelokuvat", meta: "Ensi-iltavuosi" },
    kuva: "/20/juhlat/joulun-klassikot.webp",
    korttikuva: "/20/juhlat/joulun-klassikot-800.webp",
    pelilause: "Jouluelokuvat ensi-iltavuoden mukaan, vanhin ensin.",
    ryhma: "viihde",
  },
  {
    slug: "uusi-vuosi-alkaa",
    julkaistu: JOULUPELIT_JULKAISTU,
    esikatselu: true,
    kausi: JOULUKAUSI,
    otsikko: "Missä uusi vuosi alkaa ensin?",
    seoTitle: "Laita järjestykseen: missä uusi vuosi alkaa ensin?",
    kuvaus: "Laita kuusi maata järjestykseen sen mukaan, missä vuosi vaihtuu ensin.",
    rajaus: "Maat, joissa on yksi aikavyöhyke. Talviaika.",
    kind: "country",
    attrKey: "uusivuosi_utc",
    scope: "",
    direction: "desc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Milloin uusi vuosi alkaa tässä maassa?", ennen: "Ennen kaikkia näitä", jalkeen: "Kaikkien näiden jälkeen" },
    piilotaKuva: true,
    collection: JUHLAT,
    kortti: { otsikko: "Missä uusi vuosi alkaa ensin?", meta: "Vuoden vaihtuminen" },
    kuva: "/20/juhlat/uusivuosi.webp",
    korttikuva: "/20/juhlat/uusivuosi-800.webp",
    pelilause: "Maat uudenvuoden alkamisen mukaan, ensimmäinen ensin.",
    koukku: { kysymys: "Kummassa uusi vuosi alkaa ensin?", vaihtoehdot: ["Intia", "Japani"] },
    ryhma: "viihde",
  },
  {
    slug: "joulun-perinteet",
    julkaistu: JOULUPELIT_JULKAISTU,
    esikatselu: true,
    kausi: JOULUKAUSI,
    otsikko: "Joulun ja uudenvuoden perinteet vanhimmasta uusimpaan",
    seoTitle: "Laita järjestykseen: joulun ja uudenvuoden perinteet",
    kuvaus: "Laita kuusi joulun ja uudenvuoden perinnettä järjestykseen sen mukaan, mikä alkoi ensin.",
    rajaus: "Joulun ja uudenvuoden perinteitä Suomesta ja maailmalta.",
    kind: "event",
    groupKey: "joulu",
    attrKey: "year",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Milloin tämä perinne alkoi?" },
    piilotaKuva: true,
    collection: JUHLAT,
    kortti: { otsikko: "Joulun perinteet", meta: "Alkamisvuosi" },
    kuva: "/20/juhlat/hiljaiset-tavat.webp",
    korttikuva: "/20/juhlat/hiljaiset-tavat-800.webp",
    pelilause: "Joulun ja uudenvuoden perinteet alkamisvuoden mukaan, vanhin ensin.",
    ryhma: "viihde",
  },
  /* TV, Elokuvat, Tiede, Urheilu ja Jalkapallo (Heikki 24.12.2026): kokoelmien omat pakat kannassa jo olevasta datasta.
     Laatutarkistus: scripts/jarjesta-laatu.ts. */
  {
    slug: "tv-sarjat-alkamisvuosi",
    julkaistu: true,
    otsikko: "Ulkomaiset tv-sarjat vanhimmasta uusimpaan",
    seoTitle: "Laita järjestykseen: ulkomaiset tv-sarjat",
    kuvaus: "Laita kuusi ulkomaista tv-sarjaa järjestykseen sen mukaan, minä vuonna ne alkoivat.",
    rajaus: "Tunnettuja ulkomaisia tv-sarjoja ja -ohjelmia.",
    kind: "tv_series",
    attrKey: "tv_start_year",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Minä vuonna tämä sarja alkoi televisiossa?" },
    /* Vain ulkomaiset (Heikki 31.12.2026): kotimaisilla on oma pakka. Osalta kotimaisista puuttuu kannasta tagi, siksi nimilista. */
    pool: { attrEnintaan: { attrKey: "tunnettuus", max: 2, puuttuvaKelpaa: true }, poisTagit: ["kotimainen"], poisNimet: KOTIMAISET_ILMAN_TAGIA },
    piilotaKuva: true,
    collection: TV,
    kortti: { otsikko: "Ulkomaiset tv-sarjat", meta: "Alkamisvuosi" },
    kuva: "/20/hero-tv-laura.webp",
    korttikuva: "/20/tv/hero-800.webp",
    pelilause: "Ulkomaiset tv-sarjat alkamisvuoden mukaan, varhaisin ensin.",
    koukku: { kysymys: "Kumpi alkoi televisiossa aiemmin?", vaihtoehdot: ["Frendit", "Seinfeld"] },
    ryhma: "viihde",
  },
  {
    slug: "elokuvat-ilmestymisvuosi",
    julkaistu: true,
    otsikko: "Elokuvat vanhimmasta uusimpaan",
    seoTitle: "Laita järjestykseen: elokuvien vuodet",
    kuvaus: "Laita kuusi elokuvaa järjestykseen ilmestymisvuoden mukaan, vanhin ylimmäksi.",
    rajaus: "Tunnettuja kotimaisia ja ulkomaisia elokuvia 1930-luvulta nykypäivään.",
    kind: "film",
    attrKey: "film_year",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Milloin tämä elokuva ilmestyi?" },
    pool: {
      poisTagit: ["joulu", "jatko-osa"],
      /* Jatko-osat, joiden paikan sarjan muihin osiin nähden näkee nimestä. */
      poisNimet: ["Kummisetä II", "Terminator 2", "Napapiirin sankarit 2", "Avatar: The Way of Water", "Top Gun: Maverick", "Uuno Turhapuro menettää muistinsa", "Uuno Turhapuro armeijan leivissä", "Uuno Turhapuro muuttaa maalle", "Uuno Epsanjassa"],
    },
    piilotaKuva: true,
    collection: ELOKUVAT,
    kortti: { otsikko: "Elokuvat", meta: "Ilmestymisvuosi" },
    kuva: "/20/teema-elokuvat.webp",
    korttikuva: "/20/elokuvat/hero-800.webp",
    pelilause: "Elokuvat ilmestymisvuoden mukaan, vanhin ensin.",
    koukku: { kysymys: "Kumpi ilmestyi ensin?", vaihtoehdot: ["Forrest Gump", "Titanic"] },
    ryhma: "viihde",
  },
  {
    slug: "keksinnot",
    julkaistu: true,
    otsikko: "Keksinnöt vanhimmasta uusimpaan",
    seoTitle: "Laita järjestykseen: keksintöjen vuodet",
    kuvaus: "Laita kuusi keksintöä järjestykseen sen mukaan, minä vuonna ne syntyivät.",
    rajaus: "Tunnettuja keksintöjä ja löytöjä 1700-luvulta 1980-luvulle.",
    kind: "invention",
    attrKey: "invention_year",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Milloin tämä keksintö syntyi?" },
    piilotaKuva: true,
    collection: TIEDE,
    kortti: { otsikko: "Keksinnöt", meta: "Keksimisvuosi" },
    kuva: "/20/tiede/nerokkaita-oivalluksia-ja-onnekkaita-sattumia.webp",
    korttikuva: "/20/tiede/k/nerokkaita-oivalluksia-ja-onnekkaita-sattumia.webp",
    pelilause: "Keksinnöt keksimisvuoden mukaan, vanhin ensin.",
    koukku: { kysymys: "Kumpi keksittiin ensin?", vaihtoehdot: ["Hehkulamppu", "Puhelin"] },
    ryhma: "tiede",
  },
  {
    slug: "yritykset-perustamisvuosi",
    julkaistu: true,
    otsikko: "Yhtiöt vanhimmasta nuorimpaan",
    seoTitle: "Laita järjestykseen: yhtiöiden vuodet",
    kuvaus: "Laita kuusi yhtiötä järjestykseen perustamisvuoden mukaan, vanhin ylimmäksi.",
    rajaus: "Tunnettuja suomalaisia ja kansainvälisiä yhtiöitä.",
    kind: "company",
    attrKey: "company_founded",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Milloin tämä yhtiö perustettiin?" },
    pool: { attrEnintaan: { attrKey: "tunnettuus", max: 2 } },
    piilotaKuva: true,
    collection: TIEDE,
    kortti: { otsikko: "Yhtiöt", meta: "Perustamisvuosi" },
    kuva: "/20/historia/suomi-maailmalle-modernin-suomen-nousu.webp",
    korttikuva: "/20/historia/k/suomi-maailmalle-modernin-suomen-nousu.webp",
    pelilause: "Yhtiöt perustamisvuoden mukaan, vanhin ensin.",
    koukku: { kysymys: "Kumpi on perustettu ensin?", vaihtoehdot: ["Fazer", "Nokia"] },
    ryhma: "tiede",
  },
  {
    slug: "tieteen-kaannekohdat",
    julkaistu: true,
    otsikko: "Tieteen ja teknologian käännekohdat vanhimmasta uusimpaan",
    seoTitle: "Laita järjestykseen: tieteen käännekohdat",
    kuvaus: "Laita kuusi tieteen ja teknologian käännekohtaa järjestykseen sen mukaan, minä vuonna ne tapahtuivat.",
    rajaus: "Löytöjä, avaruuslentoja ja teknologian ensimmäisiä hetkiä 1900-luvun alusta nykypäivään.",
    kind: "event",
    attrKey: "year",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Minä vuonna tämä tapahtui?" },
    pool: { tagit: ["tiede", "teknologia"], attrEnintaan: { attrKey: "tunnettuus", max: 2 }, poisNimet: KAANNEKOHDAT_POIS },
    piilotaKuva: true,
    collection: TIEDE,
    kortti: { otsikko: "Tieteen käännekohdat", meta: "Tapahtumavuosi" },
    kuva: "/20/tiede/matka-planeetoilta-kuun-kraattereihin.webp",
    korttikuva: "/20/tiede/k/matka-planeetoilta-kuun-kraattereihin.webp",
    pelilause: "Tieteen ja teknologian käännekohdat, varhaisin ensin.",
    ryhma: "tiede",
  },
  {
    slug: "olympiamitalit",
    julkaistu: true,
    otsikko: "Urheilijat: eniten olympiamitaleita ensin",
    seoTitle: "Laita järjestykseen: eniten olympiamitaleita",
    kuvaus: "Laita kuusi urheilijaa järjestykseen olympiamitalien määrän mukaan, eniten mitaleita ylimmäksi.",
    rajaus: "Uransa lopettaneita suomalaisia ja kansainvälisiä olympiatähtiä. Kaikki mitalit yhteensä.",
    kind: "person",
    attrKey: "oly_medals",
    scope: "",
    direction: "desc",
    vali: ERI,
    yksikko: "mitalia",
    yksikkoYksi: "mitali",
    rivi: { kysymys: "Kuinka monta olympiamitalia urheilija voitti?" },
    pool: { vainPysyvat: true, vainNimet: OLYMPIATAHDET },
    piilotaKuva: true,
    collection: URHEILU,
    kortti: { otsikko: "Olympiamitalit", meta: "Mitalien määrä" },
    kuva: "/20/urheilulajit/suomalaiset-hiihtajat-olympialaisissa-visa.webp",
    korttikuva: "/20/urheilulajit/k/suomalaiset-hiihtajat-olympialaisissa-visa.webp",
    pelilause: "Urheilijat olympiamitalien mukaan, eniten ensin.",
    koukku: { kysymys: "Kummalla on enemmän olympiamitaleita?", vaihtoehdot: ["Matti Nykänen", "Paavo Nurmi"] },
    ryhma: "luvut",
  },
  {
    slug: "f1-voitot",
    julkaistu: true,
    otsikko: "F1-kuljettajat: eniten voittoja ensin",
    seoTitle: "Laita järjestykseen: Formula 1 -voitot",
    kuvaus: "Laita kuusi Formula 1 -kuljettajaa järjestykseen osakilpailuvoittojen mukaan, eniten voittoja ylimmäksi.",
    rajaus: "Uransa lopettaneita Formula 1 -kuljettajia. Osakilpailuvoitot, ei mestaruuksia.",
    kind: "person",
    attrKey: "f1_wins",
    scope: "",
    direction: "desc",
    vali: ERI,
    yksikko: "voittoa",
    yksikkoYksi: "voitto",
    rivi: { kysymys: "Kuinka monta osakilpailua kuljettaja voitti?" },
    pool: { vainPysyvat: true },
    piilotaKuva: true,
    collection: URHEILU,
    kortti: { otsikko: "F1-voitot", meta: "Osakilpailuvoitot" },
    kuva: "/20/urheilulajit/f1-kaikki-kortti.webp",
    korttikuva: "/20/urheilulajit/f1-kaikki-kortti.webp",
    pelilause: "Formula 1 -kuljettajat voittojen mukaan, eniten ensin.",
    koukku: { kysymys: "Kumpi voitti enemmän osakilpailuja?", vaihtoehdot: ["Kimi Räikkönen", "Mika Häkkinen"] },
    ryhma: "luvut",
  },
  {
    slug: "urheiluhetket",
    julkaistu: true,
    otsikko: "Urheiluhetket vanhimmasta uusimpaan",
    seoTitle: "Laita järjestykseen: urheiluhetket",
    kuvaus: "Laita kuusi urheiluhetkeä järjestykseen sen mukaan, minä vuonna ne tapahtuivat.",
    rajaus: "Suomen ja maailman tunnetuimpia urheiluhetkiä 1920-luvulta nykypäivään.",
    kind: "event",
    attrKey: "year",
    scope: "",
    direction: "asc",
    vali: ERI,
    yksikko: "",
    rivi: { kysymys: "Minä vuonna tämä tapahtui?" },
    pool: { tagi: "urheilu", attrEnintaan: { attrKey: "tunnettuus", max: 1 }, poisNimet: URHEILUHETKET_POIS },
    piilotaKuva: true,
    collection: URHEILU,
    kortti: { otsikko: "Urheiluhetket", meta: "Tapahtumavuosi" },
    kuva: "/20/urheilulajit/historia-olympiastadion.webp",
    korttikuva: "/20/urheilulajit/k/historia-olympiastadion.webp",
    pelilause: "Urheiluhetket tapahtumavuoden mukaan, varhaisin ensin.",
    ryhma: "urheilu",
  },
  {
    slug: "jalkapallo-maaottelut",
    luettelonimi: "Jalkapallon maaottelut",
    julkaistu: true,
    otsikko: "Jalkapalloilijat: eniten maaotteluita ensin",
    seoTitle: "Laita järjestykseen: eniten maaotteluita",
    kuvaus: "Laita kuusi jalkapalloilijaa järjestykseen A-maaottelujen määrän mukaan, eniten otteluita ylimmäksi.",
    rajaus: "Suomalaisia ja kansainvälisiä jalkapallotähtiä, joiden maajoukkueura on päättynyt.",
    kind: "person",
    attrKey: "fb_caps",
    scope: "",
    direction: "desc",
    vali: ERI,
    yksikko: "maaottelua",
    yksikkoYksi: "maaottelu",
    rivi: { kysymys: "Kuinka monta A-maaottelua pelaaja pelasi?" },
    pool: { vainPysyvat: true },
    piilotaKuva: true,
    collection: JALKAPALLO,
    kortti: { otsikko: "Maaottelut", meta: "A-maaottelut" },
    kuva: "/20/jalkapallo/pl-suomalaiset.webp",
    korttikuva: "/20/jalkapallo/pl-suomalaiset.webp",
    pelilause: "Jalkapalloilijat maaottelujen mukaan, eniten ensin.",
    koukku: { kysymys: "Kumpi pelasi enemmän maaotteluita?", vaihtoehdot: ["Jari Litmanen", "Sami Hyypiä"] },
    ryhma: "luvut",
  },
  {
    slug: "jalkapallo-maaottelumaalit",
    luettelonimi: "Jalkapallon maaottelumaalit",
    julkaistu: true,
    otsikko: "Jalkapalloilijat: eniten maaottelumaaleja ensin",
    seoTitle: "Laita järjestykseen: eniten maaottelumaaleja",
    kuvaus: "Laita kuusi jalkapalloilijaa järjestykseen maaottelumaalien mukaan, eniten maaleja ylimmäksi.",
    rajaus: "Suomalaisia ja kansainvälisiä jalkapallotähtiä, joiden maajoukkueura on päättynyt.",
    kind: "person",
    attrKey: "fb_intl_goals",
    scope: "",
    direction: "desc",
    vali: ERI,
    yksikko: "maalia",
    yksikkoYksi: "maali",
    rivi: { kysymys: "Kuinka monta maalia pelaaja teki maajoukkueessa?" },
    pool: { vainPysyvat: true },
    piilotaKuva: true,
    collection: JALKAPALLO,
    kortti: { otsikko: "Maaottelumaalit", meta: "Maaottelumaalit" },
    kuva: "/20/jalkapallo/cl-finaalit.webp",
    korttikuva: "/20/jalkapallo/cl-finaalit.webp",
    pelilause: "Jalkapalloilijat maaottelumaalien mukaan, eniten ensin.",
    koukku: { kysymys: "Kumpi teki enemmän maaottelumaaleja?", vaihtoehdot: ["Jari Litmanen", "Teemu Pukki"] },
    ryhma: "luvut",
  },
  {
    slug: "jalkapallo-mestaruudet",
    julkaistu: true,
    otsikko: "Jalkapalloseurat: eniten mestaruuksia ensin",
    seoTitle: "Laita järjestykseen: jalkapallon mestarit",
    kuvaus: "Laita kuusi seuraa järjestykseen miesten jalkapallon Suomen mestaruuksien mukaan, eniten mestaruuksia ylimmäksi.",
    rajaus: "Miesten jalkapallon Suomen mestaruudet seuroittain.",
    kind: "team",
    attrKey: "jalkapallo_titles_m",
    scope: "",
    direction: "desc",
    vali: ERI,
    yksikko: "mestaruutta",
    yksikkoYksi: "mestaruus",
    rivi: { kysymys: "Kuinka monta Suomen mestaruutta seura on voittanut?" },
    /* Seurat ilman mestaruutta pois. */
    pool: { arvoValilla: { min: 1, max: 999 } },
    piilotaKuva: true,
    collection: JALKAPALLO,
    kortti: { otsikko: "Jalkapallon mestarit", meta: "Suomen mestaruudet" },
    kuva: "/20/jalkapallo/cl-hjk.webp",
    korttikuva: "/20/jalkapallo/cl-hjk.webp",
    pelilause: "Seurat miesten jalkapallon Suomen mestaruuksien mukaan, eniten ensin.",
    koukku: { kysymys: "Kumpi seura on voittanut enemmän mestaruuksia?", vaihtoehdot: ["FC Haka", "HJK"] },
    ryhma: "luvut",
  },
];

export const JULKAISTUT = PAKAT.filter((p) => p.julkaistu);

/** Pelattavat pakat: julkaistut + esikatselupakat muualla kuin tuotannossa (sivu, kierrokset, OG-kuva). */
export const NAKYVAT = PAKAT.filter((p) => p.julkaistu || (p.esikatselu && process.env.VERCEL_ENV !== "production"));

export const haePakka = (slug: string) => NAKYVAT.find((p) => p.slug === slug) ?? null;

export const pakkaHref = (p: Pakka) => `/peli/jarjesta/${p.slug}`;

/** Yksi arvottu kohde. Rakenne on RankingCardPerson-yhteensopiva (id, name, role, image_url). */
export type JarjestysKohde = {
  id: string;
  name: string;
  role: string;
  image_url: string | null;
  hideThumb?: boolean;
  value: number;
  /** Valmis näyttöteksti ("2 858 km²", "331 maaottelua"). */
  valueLabel: string;
  /** Lähteen verkkotunnus ("liiga.fi") tai null. */
  lahde: string | null;
};

