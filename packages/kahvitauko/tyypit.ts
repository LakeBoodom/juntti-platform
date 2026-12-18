// KAHVITAUKO 1.1 — yhteinen tietomalli pelaajan näkymälle ja toimitukselle (sopimus: docs/KAHVITAUKO_TIETOMALLI.md).
// Kanta: Päivän visa 2.0:n paivan_visa_paivat + paivan_visa_kysymykset sekä pilotin lisäys
// supabase/kahvitauko/20261219_kahvitauko_pilotti.sql. Tämä tiedosto ei riipu Nextistä eikä Supabasesta.

/** Päivän paikka. Paikat 1–7 kiinteät: 1–2 ajankohtaista, 3 päivän visa, 4 synttärit, 5–6 tänä päivänä, 7 pelimuoto. */
export type Paikka = "ajankohtaista" | "paivan_visa" | "synttarit" | "tana_paivana" | "pelimuoto";
export const PAIKAT: readonly Paikka[] = ["ajankohtaista", "ajankohtaista", "paivan_visa", "synttarit", "tana_paivana", "tana_paivana", "pelimuoto"];

/** Kysymysnumero 1–7. 1–6 monivalinta, 7 loppupeli (Kumpi? tai Järjestä). */
export type Nro = 1 | 2 | 3 | 4 | 5 | 6 | 7;
/** Kannen nostoon kelpaava numero (loppupeli ei ole nosto). */
export type NostoNro = 1 | 2 | 3 | 4 | 5 | 6;

/** Kannen nostojen kysymysnumerot (kansi.kohdistus, versio 1). Tallennetaan kansi-jsonbiin.
 *  Esim. { versio: 1, paajuttu: 1, nauha: 4, laatat: [5, 3] }. Numeroa ei koskaan päätellä otsikosta tai järjestyksestä:
 *  kansi ilman kohdistusta (vanhat 2.0-kannet) käyttää tavallista aloitusnappia, joka aloittaa kysymyksestä 1. */
export type Kohdistus = {
  versio: 1;
  paajuttu: NostoNro;
  nauha?: NostoNro | null;
  /** Yksi numero kutakin kannen laattaa kohden, samassa järjestyksessä kuin kansi.laatat. */
  laatat?: NostoNro[] | null;
};

export type KansiKuva = { kuva?: string | null; kuva_alt?: string | null; kuva_oikeus?: string | null };

/** 2.0:n kansi (Kansi.dc.html) + valinnainen kohdistus. Mallit: taysi (pääjuttu + nauha + 2 laattaa), kaksi, yksi. */
export type Kansi = {
  malli: "taysi" | "kaksi" | "yksi";
  paajuttu: { karki: string; rivit: string[]; tarra: string | null } & KansiKuva;
  nauha: { a: string; b: string } | null;
  laatat: Array<{ otsikko: string; alarivi: string; koukku: string | null } & KansiKuva>;
  myos: string[] | null;
  kohdistus?: Kohdistus | null;
};

/** Kumpi? tai neljän asian Järjestä (2.0:n säännöt sellaisinaan). */
export type Peli =
  | { muoto: "kumpi"; a: { teksti: string; arvo: string }; b: { teksti: string; arvo: string }; oikea: 0 | 1 }
  | { muoto: "jarjesta"; kohteet: Array<{ teksti: string; arvo: string; sija: number }> };

/** Jatko: julkaistu visa (quiz_id) tai sisäinen osoite (/…). */
export type Jatko = { teksti: string; quiz_id?: string | null; url?: string | null };

/** paivan_visa_kysymykset-rivin sisältökentät (toimitus kirjoittaa, pelaajan näkymä lukee julkaistuna). */
export type KysymysSisalto = {
  nro: Nro;
  paikka: Paikka;
  aihe: string | null;
  juonto: string | null;
  kysymys: string | null;
  vaihtoehdot: string[] | null;
  oikea: number | null;
  selitys: string | null;
  lahde_nimi: string | null;
  lahde_url: string | null;
  jatko: Jatko | null;
  kuva: string | null;
  kuva_alt: string | null;
  kuva_oikeus: string | null;
  peli: Peli | null;
  quiz_id?: string | null;
  question_id?: string | null;
};

/** Painos = yksi hyväksytty päivä. painos-tunniste syntyy hyväksyttäessä eikä muutu (myöhäinen ajo ei koske siihen). */
export type PainosTila = "luonnos" | "julkaistu";

// ── Kytkimet ───────────────────────────────────────────────────────────────────────────────────────────────────────
/** Kaikki oletuksena pois. nakyvyys ja etusivun_nosto luetaan julkisesti (kahvitauko_julkinen_kytkin), muut vain palvelimella. */
export type Kytkin = "nakyvyys" | "uutisajo" | "automaattivalinta" | "etusivun_nosto";
export const KYTKIMET: readonly Kytkin[] = ["nakyvyys", "uutisajo", "automaattivalinta", "etusivun_nosto"];

// ── Toimitus: ajot, lähteet ja ehdotukset ─────────────────────────────────────────────────────────────────────────
export type AjonTyyppi = "uutisajo" | "varmistus" | "valinta" | "varapainos";
export type AjonTila = "kaynnissa" | "valmis" | "epaonnistui" | "pysaytetty" | "kulukatto" | "ohitettu";

export type Ajo = {
  id: string;
  pvm: string;
  tyyppi: AjonTyyppi;
  tila: AjonTila;
  alkoi: string;
  paattyi: string | null;
  kesto_ms: number | null;
  malli: string | null;
  kutsuja: number;
  syote_tokenit: number;
  tuotos_tokenit: number;
  hakuja: number;
  /** null = tuntematon kulu: ei arvata. */
  hinta_usd: number | null;
  hintatieto_pvm: string | null;
  aineisto: "elava" | "tallennettu";
  virhe: string | null;
  tiedot: Record<string, unknown>;
};

/** Lähde ajolokiin (pelaaja näkee vain kysymyksen yhden lahde_nimi-kentän). Ulkoinen teksti on aineistoa: ei kopioida. */
export type Lahde = {
  url: string;
  nimi: string;
  /** Virallinen tapahtumakalenteri, järjestäjä tai tulospalvelu. */
  ensisijainen: boolean;
  /** Riippumattomuusavain: sama tiedote kahdessa lehdessä = sama avain (esim. alkuperäisen tiedotteen osoite). */
  alkupera: string;
  julkaistu_at: string | null;
  haettu_at: string;
  tapahtuma_at: string | null;
  /** Tarkistettava väite omin sanoin. */
  vaite: string;
  /** Vahvistava kohta tarvittavassa laajuudessa (lyhyt, ei artikkelin kopio). */
  kohta: string;
};

export type EhdotuksenTila = "ehdotus" | "hylatty" | "valittu" | "viety" | "vanhentunut";
export type Yhdistelma = "alkuperainen" | "vaihto1" | "vaihto2" | "molemmat";
export const YHDISTELMAT: readonly Yhdistelma[] = ["alkuperainen", "vaihto1", "vaihto2", "molemmat"];

export type Ehdotus = {
  id: string;
  ajo_id: string | null;
  pvm: string;
  nro: 1 | 2;
  tila: EhdotuksenTila;
  sisalto: Partial<KysymysSisalto>;
  /** Ehdotettu kansinosto samalle numerolle (yhdistetään kansi-jsonbiin viennissä). */
  kansi_muutos: Partial<Kansi> | null;
  lahteet: Lahde[];
  riippumattomia: number;
  tarkistukset: Record<string, unknown>;
  hylkays: string | null;
  yhdistelma: Yhdistelma | null;
  pisteet: number | null;
  created_at: string;
};

export type TapahtumanTyyppi = "varapainos_kaytossa" | "varapainos_puuttuu" | "julkaisuvirhe" | "kriittinen" | "pysaytys" | "palautus";
