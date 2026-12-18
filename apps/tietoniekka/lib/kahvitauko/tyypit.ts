// KAHVITAUKO 1.1 — pelaajan näkymän tyypit (sopimus docs/KAHVITAUKO_TIETOMALLI.md). Kysymykset ja loppupeli samat kuin
// Päivän visa 2.0:ssa (lib/tanaan/tyypit.ts); kansi ja kohdistus yhteisestä paketista @juntti/kahvitauko.
import type { Kansi, Kohdistus, Nro } from "@juntti/kahvitauko";
import type { Kysymys, Seitsemas, Vastaus7 } from "@/lib/tanaan/tyypit";

export type { Kansi, Kohdistus, Nro };

/** "Lisää päivän aiheista": julkaistu visa tai sisäinen osoite. avain = quiz_id tai osoite (toistojen poisto). */
export type Jatkolinkki = { teksti: string; href: string; avain: string; quizId: string | null };

/** Yksi painos pelaajalle. Vain julkaistu ja pvm ≤ tänään (RLS), paitsi allekirjoitetussa esikatselussa. */
export type Painos = {
  pvm: string;
  juhla: string | null;
  kansi: Kansi | null;
  /** Kelvollinen kohdistus (lueKohdistus) tai null → tavallinen aloitusnappi. */
  kohdistus: Kohdistus | null;
  /** Kysymykset 1–6 numerojärjestyksessä (indeksi = nro − 1). */
  kysymykset: Kysymys[];
  seitsemas: Seitsemas;
  loppi: string[];
  jatkot: Jatkolinkki[];
  /** Allekirjoitettu esikatselu: ei tilastoja, ei pysyvää etenemistä. */
  esikatselu: boolean;
  luonnos: boolean;
};

/** Lisäpeli "Jatka kahvitaukoa" -osioon. Eteneminen luetaan selaimessa aidosta loppupelistä (passi tai tallenne). */
export type Lisapeli = {
  id: "alypeli" | "kelikamera";
  merkki: string;
  otsikko: string;
  teksti: string;
  href: string;
  cta: string;
  kuva: string | null;
  /** Mistä pelattu-tieto luetaan: Älypassi (tn-alypassi) tai Kelikameran kierroksen tallenne (tn-kk15-<iso>). */
  tila: { tyyppi: "alypassi"; peli: string; paiva: string } | { tyyppi: "kelikamera"; iso: string };
};

/** Pelaajan eteneminen (localStorage tn_kahvitauko_<pvm>). Vastaukset alkuperäisille numeroille. */
export type KtEteneminen = {
  /** Kysymysten 1–6 valinnat: indeksi = nro − 1. */
  valinnat: Array<number | null>;
  q7: Vastaus7 | null;
  /** Ensimmäisenä avattu nosto (pelijarjestys). */
  aloitus: number | null;
  /** Näkyvä kysymys (palaute säilyy, kunnes pelaaja painaa Seuraava). null = ei aloitettu. */
  nyt: Nro | null;
  valmis: boolean;
  oikein?: number;
  /** Tulos kirjattu tilastoon (sivun päivitys ei tuplaa valmistumista). */
  kirjattu?: boolean;
};
