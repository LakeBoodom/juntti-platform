// PÄIVÄN VISA 2.0 — pelin tyypit (toteutusbrief 9.12.2026, vaihe 2). Kanta: paivan_visa_paivat + paivan_visa_kysymykset.
// Seitsemän kysymystä: 1–6 monivalintaa (juonto + kysymys), 7 toinen pelimuoto (Kumpi? tai Järjestä). Tulos x/7.

export type Kysymys = {
  nro: number;
  /** Paikan nimi kickerinä: Ajankohtaista, Päivän visa, Synttärit, Tänä päivänä. */
  kicker: string;
  juonto: string;
  kysymys: string;
  vaihtoehdot: [string, string, string, string];
  oikea: number;
  selitys: string;
  lahde: string | null;
  /** Jatkovisa tulosnäkymään (ei avaudu kesken pelin). */
  jatko: { teksti: string; url: string } | null;
  /** Pitkä uutisteksti (valinnainen, CD Aukeama.dc.html): mobiilissa oma uutissivu ennen kysymystä, desktopilla aukeama.
   *  Kuvana kysymyksen oma kuva pystykuvana tekstissä. */
  teksti: { ingressi: string; kappaleet: string[] } | null;
  kuva: string | null;
  kuvaAlt: string | null;
  /** Kysymyksen versio: vastaukset kirjataan versiolle (yllätysuutisen vaihto ei sotke tilastoa). */
  versio: number;
};

export type Seitsemas = {
  nro: 7;
  /** "Kumpi?" tai "Järjestä" */
  kicker: string;
  juonto: string;
  versio: number;
  peli:
    | { muoto: "kumpi"; kysymys: string; a: { teksti: string; arvo: string }; b: { teksti: string; arvo: string }; oikea: 0 | 1 }
    | { muoto: "jarjesta"; saanto: string; kohteet: Array<{ teksti: string; arvo: string; sija: number }> };
};

/** Kansi (CD Kansi.dc.html). Malli valitsee paikat; tyhjä paikka jää pois ja pääjuttu ottaa tilan. */
export type Kansi = {
  malli: "taysi" | "kaksi" | "yksi";
  paajuttu: { karki: string; rivit: string[]; tarra: string | null; kuva: string | null; kuva_alt: string | null };
  nauha: { a: string; b: string } | null;
  laatat: Array<{ otsikko: string; alarivi: string; koukku: string | null; kuva: string | null; kuva_alt?: string | null }>;
  myos: string[] | null;
};

export type Paiva = {
  /** YYYY-MM-DD (Suomen päivä) */
  pvm: string;
  juhla: string | null;
  /** Kysymykset 1–6 */
  kysymykset: Kysymys[];
  seitsemas: Seitsemas;
  kansi: Kansi | null;
  loppi: string[];
  /** Esikatselu: luonnos näytetään (ei koskaan tuotannossa). */
  luonnos: boolean;
};

/** Kysymyksen 7 vastaus: Kumpi? = valittu kortti (0/1), Järjestä = napautusjärjestys (kohteiden indeksit). */
export type Vastaus7 = { ok: boolean; valinta: number[] };

/** Pelaajan eteneminen selaimessa (localStorage), yksi avain per päivä. */
export type Eteneminen = {
  /** Kysymysten 1–6 valinnat (vaihtoehdon indeksi tai null). */
  valinnat: Array<number | null>;
  q7: Vastaus7 | null;
  /** 0–5 kysymys, 6 kysymys 7, 7 tulos */
  sivu: number;
  valmis: boolean;
  /** Tulos 0–7 (tallennetaan valmiina; etusivu lukee tämän). */
  oikein?: number;
};

export const YHTEENSA = 7;

/** Oikeiden määrä x/7. */
export function oikeinYhteensa(p: Paiva, e: Pick<Eteneminen, "valinnat" | "q7">): number {
  return p.kysymykset.filter((k, i) => e.valinnat[i] === k.oikea).length + (e.q7?.ok ? 1 : 0);
}

/** Kysymyksen 7 oikea vastaus tekstinä (tulos ja vastaukset). */
export function oikea7(s: Seitsemas): string {
  const p = s.peli;
  return p.muoto === "kumpi" ? (p.oikea === 0 ? p.a.teksti : p.b.teksti)
    : [...p.kohteet].sort((a, b) => a.sija - b.sija).map((k) => k.teksti).join(" → ");
}
