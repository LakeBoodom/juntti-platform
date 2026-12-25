// LUONTO 2.0 — jaetut tyypit (palvelin + selain).
import type { KausiAvain } from "./kausi";

/** Monivalintakysymys visasta. `nro` = järjestysnumero visassa (1 = ensimmäinen), `id` = questions.id. */
export type Kysymys = {
  id: string;
  nro: number;
  teksti: string;
  vaihtoehdot: string[];
  oikea: string;
  selitys: string | null;
  /** Kuvakysymys: kuva kysymyksen yläpuolella (kokoelmarunko 3, Kuka kuvassa?). */
  kuva?: string;
  kuvaPos?: string;
  /** Äänikysymys (kokoelmarunko 3, Päivän ääni): soitin kysymyksen yläpuolella. `vara` = sama kysymys kuvasta, kun ääni ei
   *  käynnisty. `kesto` sekunteina. */
  aani?: { src: string; kesto: number | null; vara: { nimi: string; teksti: string; kuva: string } };
  /** Megassa: lähdevisan nimi metariville. */
  visa?: string;
};

/** Kuvan rajaus kortissa: kuvasuhde ja object-position erikseen kapealle (< 700 px kortti) ja leveälle kortille. */
export type Rajaus = { kapea: { suhde: string; pos: string }; levea: { suhde: string; pos: string }; sovita?: boolean };

/** Kortissa pelattava visa: ensimmäinen näkyvä kysymys (`alku`) voi olla mikä tahansa visan kysymys (kausikysymys). */
export type VisaKortti = {
  slug: string;
  id: string;
  nimi: string;
  kuva: string | null;
  rajaus?: Rajaus;
  maara: number;
  alku: Kysymys;
  /** Muiden kokoelmien nosto: kokoelman nimi ja sivu. */
  kokoelma?: { nimi: string; href: string };
};

export type KausiNosto = { avain: KausiAvain; tunnus: string; osio: string; paa: VisaKortti | null; muut: VisaKortti[] };

export type AaniLaji = {
  tunniste: string;
  laji: string;
  audio: string;
  /** Sekunteina. */
  kesto: number | null;
  kuva: string;
  harhauttimet: string[];
  fakta: string;
};

/** Liput: Visasivu 2.0 (22.12.2026), ei Luonto-sivulla. */
export type KuvaLaji = "linnut" | "elaimet" | "kasvit" | "liput";

export type KuvaKysymys = { id: string; kuva: string; oikea: string; vaihtoehdot: string[]; fakta: string | null };
