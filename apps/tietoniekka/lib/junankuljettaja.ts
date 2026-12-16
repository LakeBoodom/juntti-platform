// JUNANKULJETTAJA — neljäs reittipeli (CD "Junankuljettaja, kierros 1", Heikin päätökset 20.11.2026).
// Lähtö- ja määränpääasema pysyvät paikallaan, kuusi väliasemaa on sekaisin, ja pelaaja järjestää ne radan
// kulkujärjestykseen. Sama pelinäkymä kuin Kuntaliitoksessa (components/tn20/reittipeli/ReittipeliClient.tsx):
// 3 tarkistusta, vinkkinä vain väärien asemavälien määrä, 10 p / oikea väli, jokainen uusi yritys −10 p.
//   - Päivän vuoro on kaikille sama (tasokohtainen) ja vaihtuu keskiyöllä; "Arvo uusi vuoro" antaa satunnaisen.
//   - Vaikeustasot helppo, keski ja vaikea: asemia on aina kuusi, vaikeus tulee asemien tunnettuudesta.
//   - Asemapalassa ei kuntavihjettä (Heikki 20.11.2026: hämäsi enemmän kuin auttoi). Aseman kunta on aineistossa
//     (kartan alueet), ei palassa.
// Tämä tiedosto kelpaa myös selaimeen. Reittiaineisto ja arvonta ovat palvelimella (lib/junankuljettaja/vuoro.ts).

export const JK_SIVU = "/peli/junankuljettaja";

/** Datan lähdemaininta pelinäkymään (Näin pelaat -korttien alle). Digitrafficin käyttöehdot (CC BY 4.0) vaativat maininnan
 *  Fintrafficista; kuntarajat (kartta) Tilastokeskukselta, CC BY 4.0. Pidempi muoto aineistossa (reitit.json, lahde) ja
 *  Karttapelit-sivun lähdeosiossa. Heikki 15.12.2026: ennen kuin pelistä ilmoitetaan Fintrafficille. */
export const JK_DATALAHDE = "Rautatiedata: Fintraffic / digitraffic.fi, CC BY 4.0. Kuntarajat: Tilastokeskus, CC BY 4.0.";

export type JkTaso = "helppo" | "keski" | "vaikea";
export const JK_TASOT: Array<{ taso: JkTaso; nimi: string }> = [
  { taso: "helppo", nimi: "Helppo" },
  { taso: "keski", nimi: "Keski" },
  { taso: "vaikea", nimi: "Vaikea" },
];
/** Oletustaso: hero ja jakokuva ilman ?taso=-parametria. */
export const JK_OLETUSTASO: JkTaso = "keski";
export const jkTaso = (t: unknown): JkTaso | null => (JK_TASOT.some((x) => x.taso === t) ? (t as JkTaso) : null);
