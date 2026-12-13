// HENKILÖHAASTEEN PILOTTI (Heikki 12.12.2026): 17 jääkiekkoilijaa ja heidän "Kaksi totta, yksi tarua" -väitteensä.
// Muut henkilösivut pysyvät ennallaan. Väitteet on valittu käsin kannan hyväksytyistä riveistä (entity_fact_lies,
// entity_facts, celebrities.bio_intro ja facts) kolmella ehdolla:
//   1. väite eikä oikaisu saa paljastaa henkilön oman visan vastausta (vrt. lib/vuotolista.ts)
//   2. visakortin kysymys ja sivun näkyvät faktat eivät saa paljastaa tarua
//   3. väite ei ole ristiriidassa kannan muiden tietojen kanssa
// Kannan teksteistä poikkeavat rivit on merkitty (muokattu / uusi): Heikki hyväksyi ne 12.12.2026.
// Vain palvelimella (lib/henkilohaaste/data.ts).

import { LISAT } from "./lisavaitteet";
import type { KaksiVaite } from "./tyypit";

export type PilottiHenkilo = KaksiVaite & {
  nimi: string;
  /** Pelien määrä (henkilövisa mukaan lukien); muiden henkilöiden eteneminen "Kenet tunnet seuraavaksi" -korteissa. */
  peleja: 3 | 4;
  /** Mittarit, joiden arvon väitteet kertovat → ei Järjestään eikä Kumpi?-pareihin. */
  poisMittarit?: string[];
};

export const PILOTTI: Record<string, PilottiHenkilo> = {
  "aleksander-barkov": {
    nimi: "Aleksander Barkov", peleja: 4,
    taru: { teksti: "Barkov varattiin NHL:ään ykkösvarauksena vuonna 2013.", oikaisu: "Barkov varattiin toisena." },
    todet: ["Barkov oli ensimmäinen suomalaissyntyinen kapteeni, joka voitti Stanley Cupin.", "Barkov on nuorin NHL:ssä debytoinut suomalainen: 18 vuotta ja 31 päivää."],
  },
  "jere-lehtinen": {
    nimi: "Jere Lehtinen", peleja: 4,
    taru: { teksti: "Lehtinen voitti Selke-palkinnon viisi kertaa.", oikaisu: "Lehtinen voitti Selke-palkinnon kolme kertaa." },
    todet: ["Lehtinen oli Leijonien GM, kun Suomi voitti olympiakultaa 2022.", "Lehtinen pelasi vuoden 1995 maailmanmestarijoukkueessa."],
  },
  /* Taru muokattu: kannassa "Edmonton varasi …" paljasti visan vastauksen. 2. totta uusi (wc_gold_years 2026). */
  "jesse-puljujarvi": {
    nimi: "Jesse Puljujärvi", peleja: 4,
    taru: { teksti: "Puljujärvi varattiin NHL:ään toisena vuonna 2016.", oikaisu: "Puljujärvi varattiin neljäntenä." },
    todet: ["Puljujärven molemmat lonkat leikattiin kesällä 2023.", "Puljujärvi voitti aikuisten MM-kultaa vuonna 2026."],
  },
  /* Ei NHL-tilastoja → ei Järjestä-peliä: kolmen pelin haaste. */
  "marko-anttila": {
    nimi: "Marko Anttila", peleja: 3,
    taru: { teksti: "Anttila teki MM-finaalissa 2019 hattutempun.", oikaisu: "Anttila teki finaalissa kaksi maalia." },
    todet: ["Anttilan tasoitusmaalista 2019 tehtiin laulu Antero Mertarannan selostuksesta.", "Anttila voitti samana vuonna sekä olympiakultaa että MM-kultaa."],
  },
  "mikael-granlund": {
    nimi: "Mikael Granlund", peleja: 4,
    taru: { teksti: "Granlund varattiin NHL:ään toisena vuonna 2010.", oikaisu: "Granlund varattiin yhdeksäntenä." },
    todet: ["Granlundin ilmaveivimaali päätyi myös postimerkkiin.", "Granlund voitti MM-kultaa vuonna 2011."],
  },
  /* 1. totta muokattu: kannan teksti mainitsee Minnesota Wildin, joka on visan vastaus. */
  "mikko-koivu": {
    nimi: "Mikko Koivu", peleja: 4,
    taru: { teksti: "Koivu varattiin NHL:ään kolmantena vuonna 2001.", oikaisu: "Koivu varattiin kuudentena." },
    todet: ["Koivun pelinumero 9 jäädytettiin vuonna 2022.", "Koivu lopetti uransa Columbus Blue Jacketsissa vuonna 2021."],
  },
  /* Taru uusi: kannan molemmat tarut paljastavat visan vastauksen (TPS, Colorado). 2. totta esittelystä. */
  "mikko-rantanen": {
    nimi: "Mikko Rantanen", peleja: 4,
    taru: { teksti: "Rantanen on pelannut koko NHL-uransa samassa seurassa.", oikaisu: "Rantanen on pelannut useassa NHL-seurassa." },
    todet: ["Rantasta kutsutaan lempinimellä Moose.", "Rantanen oli kapteenina, kun Suomi voitti nuorten MM-kultaa 2016."],
  },
  /* Taru uusi: kannan tarut paljastuvat sivun visakysymyksestä (varausnumero) tai paljastavat vastauksen (HIFK).
     2. totta wc_gold_years 2022. */
  "miro-heiskanen": {
    nimi: "Miro Heiskanen", peleja: 4,
    taru: { teksti: "Heiskanen voitti Stanley Cupin vuonna 2020.", oikaisu: "Heiskasen Dallas hävisi vuoden 2020 finaalin." },
    todet: ["Heiskanen varattiin juuri ennen Cale Makaria.", "Heiskanen voitti MM-kultaa vuonna 2022."],
  },
  "patrik-laine": {
    nimi: "Patrik Laine", peleja: 4,
    taru: { teksti: "Laine teki NHL-tulokaskaudellaan 50 maalia.", oikaisu: "Laine teki tulokaskaudellaan 36 maalia." },
    todet: ["Laine nousi Liigasta suoraan NHL:ään 18-vuotiaana.", "Laine varattiin NHL:ään toisena vuonna 2016."],
  },
  "saku-koivu": {
    nimi: "Saku Koivu", peleja: 4,
    taru: { teksti: "Koivu oli Montreal Canadiensin kapteenina kolme kautta.", oikaisu: "Koivu oli kapteenina kymmenen kautta, 1999–2009." },
    todet: ["Koivu sai NHL:n Bill Masterton -palkinnon vuonna 2002.", "Koivu valittiin IIHF:n Hall of Fameen vuonna 2017."],
  },
  /* Oikaisu muokattu: kannassa mainittu Detroit on visan vastaus. 2. totta esittelystä. */
  "sami-kapanen": {
    nimi: "Sami Kapanen", peleja: 4,
    taru: { teksti: "Kapanen voitti Carolinan kanssa Stanley Cupin 2002.", oikaisu: "Carolina hävisi vuoden 2002 finaalin." },
    todet: ["Kapanen toimi KalPassa myös päävalmentajana.", "Kapanen on ollut Leijonien kapteeni."],
  },
  /* Taru uusi: kannan molemmat tarut paljastavat visan vastauksen (Anaheim, Genève). */
  "sami-vatanen": {
    nimi: "Sami Vatanen", peleja: 4,
    taru: { teksti: "Vatanen pelasi NHL:ssä yli tuhat ottelua.", oikaisu: "Vatanen pelasi NHL:ssä 473 runkosarjaottelua." },
    todet: ["Vatanen voitti JYPin kanssa Suomen mestaruuden 2012.", "Vatanen voitti samana vuonna sekä olympiakultaa että MM-kultaa."],
    poisMittarit: ["nhl_games"],
  },
  "sebastian-aho": {
    nimi: "Sebastian Aho", peleja: 4,
    taru: { teksti: "Aho varattiin NHL:ään kolmantena vuonna 2015.", oikaisu: "Aho varattiin sijalla 35." },
    todet: ["Aholla on NHL:ssä täyskaima, ruotsalainen puolustaja.", "Aho on pelannut koko NHL-uransa Carolina Hurricanesissa."],
  },
  "teemu-selanne": {
    nimi: "Teemu Selänne", peleja: 4,
    taru: { teksti: "Selänne teki NHL-tulokaskaudellaan 1992–93 peräti 92 maalia.", oikaisu: "Tulokasennätys on 76 maalia." },
    todet: ["Selänne ajoi rallin MM-osakilpailussa salanimellä Teukka Salama.", "Selänne voitti Suomen mestaruuden Jokereissa ennen NHL-uraansa."],
  },
  "teuvo-teravainen": {
    nimi: "Teuvo Teräväinen", peleja: 4,
    taru: { teksti: "Teräväinen varattiin NHL:ään ykkösvarauksena 2012.", oikaisu: "Teräväinen varattiin sijalla 18." },
    todet: ["Teräväinen toimi nuorena Jokerien kapteenina, kun seuran kapteeni loukkaantui.", "Teräväinen keräsi mestaruuskeväänä 2015 kymmenen pistettä 18 pudotuspeliottelussa."],
  },
  /* Taru muokattu: kannassa mainittu Buffalo Sabres on visan vastaus. Todet esittelystä. */
  "timo-jutila": {
    nimi: "Timo Jutila", peleja: 4,
    taru: { teksti: "Jutila pelasi NHL:ssä kymmenen kautta.", oikaisu: "Jutila pelasi NHL:ssä kymmenen ottelua." },
    todet: ["Jutila sai toisen MM-kultansa joukkueenjohtajana 2011.", "Jutila on valittu IIHF:n Hall of Fameen."],
    poisMittarit: ["nhl_games"],
  },
  /* Oikaisu muokattu: kannassa mainitut San Jose ja Nashville ovat visan vastauksia. 2. totta esittelystä. */
  "ville-peltonen": {
    nimi: "Ville Peltonen", peleja: 4,
    taru: { teksti: "Peltonen pelasi NHL:ssä Detroit Red Wingsissä.", oikaisu: "Peltonen ei pelannut Detroitissa." },
    todet: ["Peltonen voitti olympiahopeaa Torinossa 2006.", "Peltonen pelasi NHL:ssä kahdeksan kautta."],
  },
};

/** Henkilön kysymykset pelijärjestyksessä: pilotin oma ja kaksi lisäkysymystä. */
export const kaksiKysymykset = (slug: string): KaksiVaite[] => [PILOTTI[slug], ...(LISAT[slug]?.kysymykset ?? [])];

/** Mittarit, joiden arvon jokin kysymyksistä kertoo. */
export const poisMittarit = (slug: string): string[] => [...(PILOTTI[slug]?.poisMittarit ?? []), ...(LISAT[slug]?.poisMittarit ?? [])];

export const onPilotissa = (slug: string | null | undefined): boolean => !!slug && Object.hasOwn(PILOTTI, slug);
