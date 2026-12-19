// KAHVITAUKO 1.1 — toimituksen (uutisajon) tyypit. Puhdasta TypeScriptiä: tietokanta, lähteet ja malli ovat
// rajapintojen takana, jotta testit voivat käyttää muistitoteutuksia (sopimus: docs/KAHVITAUKO_TIETOMALLI.md).
import type {
  AjonTila, AjonTyyppi, EhdotuksenTila, Kansi, Kytkin, KysymysSisalto, Lahde, TapahtumanTyyppi, Yhdistelma,
} from "../tyypit";

/** Lähteen tila: ennakko (tiedote tulevasta), toteutunut (vahvistettu tapahtuma) tai muuttuva (tulos voi vielä muuttua). */
export type LahteenTila = "ennakko" | "toteutunut" | "muuttuva";

/** Aineiston lähde: sopimuksen Lahde + vertailukentät, joilla ristiriita ja epäselvä nimi tunnistetaan deterministisesti. */
export type AineistonLahde = Lahde & {
  /** Väitteen ydinarvo (esim. voittaja, tulos tai kuoron nimi). Eri arvot eri lähteissä = ristiriita. */
  arvo?: string | null;
  /** Kenestä tai mistä väite on (seura, tapahtuma). Eri kohteet = epäselvä nimi. */
  kohde?: string | null;
  tila?: LahteenTila;
};

/** Yleistietofakta, johon uutiskoukku johtaa (Heikki 19.12.2026: "uutinen on kysymyksen ajankohtainen koukku").
 *  Esim. uutinen "presidentti vierailee Riihimäellä" → fakta Riihimäestä. Arvo tarkistetaan koodilla (oikea vaihtoehto
 *  = arvo), ja lähde on Wikipedia/Wikidata tai muu yleistietolähde. Ei uutislähteen tekstiä. */
export type TaustaFakta = {
  id: string;
  /** Mihin kohteeseen fakta liittyy (esim. "Riihimäki"). */
  aihe: string;
  /** Väite omin sanoin. */
  vaite: string;
  /** Kysymyksen oikea vastaus (lyhyt, esim. "Lasimuseo"). */
  arvo: string;
  lahteet: Array<{ nimi: string; url: string }>;
  /** Lyhyt vahvistava kohta (≤ 300 merkkiä) tarkistajalle. */
  kohta: string;
};

/** Oman kysymyspankin julkaistu kysymys, joka liittyy uutisaiheeseen (jo tarkistettu julkaistaessa). */
export type PankkiKysymys = {
  question_id: string;
  quiz_id: string;
  quiz_nimi: string;
  kysymys: string;
  vaihtoehdot: string[];
  oikea: number;
  selitys: string | null;
  /** Haun osuma: miksi kysymys valittiin (aihesana). */
  osuma: string;
};

/** Ajankohtaisen kysymyksen tyyppi: koukku (uutinen + yleistietokysymys), uutinen (kysymys itse tapahtumasta) tai
 *  pankki (uutinen + valmis kysymys omasta pankista). */
export type KysymysTyyppi = "koukku" | "uutinen" | "pankki";

/** Löydetty uutisaihe. Luokka tulee aineistosta (esim. lähdeadapterin luokittelu); rajaus ei luota pelkkään luokkaan. */
export type Ehdokas = {
  id: string;
  /** Mille ajankohtaiselle paikalle (1 tai 2) ehdokas sopii. */
  nro: 1 | 2;
  otsikko: string;
  luokka: string;
  /** Lyhyt kuvaus omin sanoin (ei artikkelin kopio). */
  kuvaus: string;
  lahteet: AineistonLahde[];
  /** Yleistietofaktat, joihin uutinen voi johtaa (koukku). */
  tausta?: TaustaFakta[];
  /** Aiheeseen liittyvät valmiit kysymykset omasta pankista. */
  pankki?: PankkiKysymys[];
  /** Mistä aihe löydettiin (esim. Ylen otsikkosyöte). Vain aiheen tunnistus: tekstiä ei tallenneta eikä anneta mallille. */
  loydetty?: { lahde: string; url: string } | null;
};

export type LahdeHaku = { ehdokkaat: Ehdokas[]; hakuja: number };

/** Lähdeadapteri: palauttaa päivän ehdokkaat lähdetietoineen. Ei koskaan kirjoita mihinkään. */
export interface LahdeAdapteri {
  nimi: string;
  aineisto: "elava" | "tallennettu";
  hae(pvm: string): Promise<LahdeHaku>;
}

// ── Malli ─────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Kutsun käyttö. malli = kutsussa käytetty malli (null/puuttuu = Malli.nimi). Kulut raportoidaan mallikohtaisesti. */
export type Kaytto = { syote_tokenit: number; tuotos_tokenit: number; hakuja: number; malli?: string | null };

export type Generointi = {
  sisalto: Partial<KysymysSisalto>;
  /** Mallin valinta: tyyppi ja käytetty fakta tai pankkikysymys (deterministinen tarkistus käyttää näitä). */
  valinta?: { tyyppi: KysymysTyyppi; fakta_id?: string | null; pankki_id?: string | null } | null;
  kansi_muutos: Partial<Kansi> | null;
  kaytto: Kaytto;
};

/** Mallitarkistus antaa kaksi erillistä arviota: ajankohtainen väite (juonto uutislähteitä vasten) ja itse
 *  tietovisakysymys (faktaa, pankkikysymystä tai uutislähdettä vasten). ok = molemmat kunnossa. */
export type MallinTarkistus = {
  ok: boolean;
  huomiot: string[];
  kaytto: Kaytto;
  ajankohtainen?: { ok: boolean; huomiot: string[] };
  kysymys?: { ok: boolean; huomiot: string[] };
};

/** Malli tuottaa ehdotuksen (generointi) ja arvioi sen erikseen (mallitarkistus). Kumpikin on oma kutsunsa. */
export interface Malli {
  /** Kantaan kirjattava mallin nimi; null = ei maksullisia kutsuja (tallennettu vastaus). */
  nimi: string | null;
  /** Generoinnin ja tarkistuksen mallit, jos eri (oletus: nimi). Käytetään kulukaton ennakkoarvioon. */
  generointiMalli?: string | null;
  tarkistusMalli?: string | null;
  generoi(e: Ehdokas, konteksti: GenerointiKonteksti, signal: AbortSignal): Promise<Generointi>;
  tarkista(e: Ehdokas, sisalto: Partial<KysymysSisalto>, signal: AbortSignal, valinta?: Generointi["valinta"]): Promise<MallinTarkistus>;
}

export type GenerointiKonteksti = { pvm: string; kansi: Kansi | null; alkuperainen: KysymysSisalto | null };

/** Mallin virhe: uusittava (aikakatkaisu, 5xx, 429) tai lopullinen. */
export class MalliVirhe extends Error {
  constructor(message: string, readonly uusittava: boolean, readonly koodi: "aikakatkaisu" | "palvelin" | "sisalto" | "lukittu" = "palvelin") {
    super(message);
  }
}

// ── Tietovarasto (kanta) ──────────────────────────────────────────────────────────────────────────────────────────

export type PaivanTila = "luonnos" | "julkaistu";

export type VarastonKysymys = KysymysSisalto & { tila: "tyhja" | "luonnos" | "tarkistettu"; lukittu: boolean };

export type VarastonPaiva = {
  pvm: string;
  tila: PaivanTila;
  korvaukset_estetty: boolean;
  painos: string | null;
  kansi: Kansi | null;
  loppi: string[];
  kysymykset: VarastonKysymys[];
};

export type AjoRivi = {
  pvm: string;
  tyyppi: AjonTyyppi;
  tila: AjonTila;
  aineisto: "elava" | "tallennettu";
  malli?: string | null;
  virhe?: string | null;
  tiedot?: Record<string, unknown>;
};

export type AjonPaatos = {
  tila: Exclude<AjonTila, "kaynnissa">;
  paattyi: string;
  kesto_ms: number;
  malli: string | null;
  kutsuja: number;
  syote_tokenit: number;
  tuotos_tokenit: number;
  hakuja: number;
  hinta_usd: number | null;
  hintatieto_pvm: string | null;
  virhe: string | null;
  tiedot: Record<string, unknown>;
};

export type EhdotusRivi = {
  ajo_id: string | null;
  pvm: string;
  nro: 1 | 2;
  tila: EhdotuksenTila;
  sisalto: Partial<KysymysSisalto>;
  kansi_muutos: Partial<Kansi> | null;
  lahteet: AineistonLahde[];
  riippumattomia: number;
  tarkistukset: Record<string, unknown>;
  hylkays: string | null;
  yhdistelma: Yhdistelma | null;
  pisteet: number | null;
};

/** Samanaikainen ajo: kannan uniikki indeksi (pvm, tyyppi) where tila = 'kaynnissa' hylkäsi rivin. */
export class SamanaikainenAjo extends Error {}

/** Toimituksen kantarajapinta. Kirjoittaa VAIN tauluihin kahvitauko_ajot, kahvitauko_ehdotukset ja
 *  kahvitauko_tapahtumat. Päivän ja kysymysten rivit (paivan_visa_*) ja kytkimet ovat tälle vain luettavia. */
export interface Varasto {
  kytkin(k: Kytkin): Promise<boolean>;
  haePaiva(pvm: string): Promise<VarastonPaiva | null>;
  /** Edellisten päivien aiheet (aihetoistot). */
  haeAiheet(alku: string, loppu: string): Promise<Array<{ pvm: string; aiheet: Array<string | null> }>>;
  /** Toteutuneet kulut (hinta_usd summa) päivältä, kalenterikuukaudelta ja pilotin ajalta. Tuntematon (null) lasketaan erikseen. */
  kulut(pvm: string, pilotinAlku: string): Promise<{ paiva: number; kuukausi: number; pilotti: number; tuntemattomia: number }>;
  /** Lisää käynnissä olevan ajon. Heittää SamanaikainenAjo, jos samalle päivälle ja tyypille on jo käynnissä oleva ajo. */
  aloitaAjo(r: AjoRivi): Promise<string>;
  /** Lisää valmiiksi päättyneen ajon (esim. ohitettu samanaikainen ajo). */
  kirjaaAjo(r: AjoRivi & Partial<Omit<AjonPaatos, "tila">>): Promise<string>;
  paataAjo(id: string, p: AjonPaatos): Promise<void>;
  lisaaEhdotus(e: EhdotusRivi): Promise<string>;
  paivitaEhdotus(id: string, osa: Partial<Pick<EhdotusRivi, "tila" | "yhdistelma" | "pisteet" | "hylkays" | "tarkistukset">>): Promise<void>;
  lisaaTapahtuma(pvm: string, tyyppi: TapahtumanTyyppi, viesti: string): Promise<void>;
  /** Merkitsee päivän aiempien ajojen avoimet ehdotukset vanhentuneiksi (uusi onnistunut ajo korvaa ne). */
  vanhennaEhdotukset(pvm: string, paitsiAjo: string): Promise<number>;
}

/** Kello injektoidaan, jotta myöhäinen ajo, aikakatkaisu ja kesto voidaan testata. */
export type Kello = { nyt(): Date };
export const JARJESTELMAKELLO: Kello = { nyt: () => new Date() };
