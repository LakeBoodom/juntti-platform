// NOSTALGIAPELIEN YHTEISET RAJAUKSET (Heikki 9.12.2026, CC-brief "Nostalgia-kokoelmasivu" §2). Kumpi? Nostalgia ja
// Järjestä-pakat käyttävät samaa tietomallia (fact_entities): kotimaiset tv-sarjat, kotimaiset elokuvat, Suomen
// euroviisuedustajat ja historian tapahtumat vuosilta 1960–2005. Puhdas moduuli (selain, palvelin, laatuportti).

export const NOSTALGIA_ALKU = 1960;
export const NOSTALGIA_LOPPU = 2005;

/** Ei vuotoja nostalgiavisoihin (brief §2): kohteet, jotka esiintyvät nostalgia-tagin visojen kysymyksissä tai oikeissa
 *  vastauksissa (kanta 9.12.2026, 34 visaa). Pelit eivät saa paljastaa niiden vuosia tai järjestystä. Uusien
 *  nostalgiavisojen jälkeen lista tarkistetaan samalla kyselyllä (ks. commit feat/nostalgia-kokoelma). */
export const NOSTALGIA_VUOTONIMET = new Set([
  "Edea: Aava", "Katri Helena: Katson sineen taivaan", "Kojo: Nuku pommiin", "Vesa-Matti Loiri: Huilumies",
  "Leningrad Cowboys Go America", "Seitsemän", "Talvisota", "Titanic", "Uuno Turhapuro", "Uuno Turhapuro armeijan leivissä",
  "Varjoja paratiisissa", "24", "Dallas", "Hymyhuulet", "Kotikatu", "Kummeli", "Kymppitonni", "Metsolat", "Napakymppi",
  "Onnenpyörä", "Pulttibois", "Reinikainen", "Rölli", "Sirkuspelle Hermanni", "Spede Show", "Studio Julmahuvi",
  "Tankki täyteen", "Twin Peaks", "Velipuolikuu",
]);
