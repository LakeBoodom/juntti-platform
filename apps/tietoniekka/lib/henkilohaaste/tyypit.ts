// Henkilöhaasteen yhteiset tyypit (palvelin + selain).

export type HaastePeli = "visa" | "kaksi" | "jarjesta" | "kumpi";

export type HaasteVaite = { teksti: string; totta: boolean };

export type KumpiPuoli = { nimi: string; kuva: string; pos?: string; arvo: string };
export type KumpiPari = {
  kysymys: string;
  /** Vasemmalla aina sivun henkilö. */
  a: KumpiPuoli;
  b: KumpiPuoli;
  voittaja: "a" | "b";
  /** "Tilastot 17.11.2026" — pelaavien arvot muuttuvat. */
  tilastot: string | null;
};

export type HaasteHenkilo = { slug: string; nimi: string; kuva: string | null; pos: string; suhde: string | null; visaId: string; peleja: number };

export type HaasteData = {
  kaksi: { vaitteet: HaasteVaite[]; oikaisu: string };
  kumpi: KumpiPari[];
  seuraavat: HaasteHenkilo[];
};
