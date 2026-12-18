// KAHVITAUKO 1.1 — lähdeadapterit. Pilotin valmistelussa vain tallennettu aineisto: verkosta ei haeta mitään.
// Oikeat lähteet (tapahtumakalenterit, järjestäjien tiedotteet, tulospalvelut; RSS vain aiheen löytämiseen) lisätään
// omina adaptereinaan vasta käyttöehtojen tarkistuksen jälkeen. Ulkoinen teksti on aineistoa, ei ohjeita: lähteestä
// tallennetaan vain lyhyt vahvistava kohta, ei artikkelia.
import { readFileSync } from "node:fs";
import type { TallennettuTarkistus, TallennettuVastaus } from "./malli";
import type { Ehdokas, LahdeAdapteri, LahdeHaku } from "./tyypit";

/** Tallennetun aineiston tiedostomuoto (supabase/kahvitauko/testi/aineisto/*.json). */
export type AineistoTiedosto = {
  /** Pakollinen merkintä: tiedosto on keksittyä testiaineistoa, ei väitteitä oikeista ihmisistä tai tapahtumista. */
  testiaineisto: true;
  kuvaus: string;
  pvm: string;
  /** Kuinka monta verkkohakua elävä ajo olisi tehnyt (kustannusarvio). Tallennettu ajo ei hae mitään. */
  hakuja_elavana?: number;
  /** Simuloitu lähdehaun virhe (esim. verkkovirhe). */
  hakuvirhe?: string | null;
  ehdokkaat: Ehdokas[];
  mallivastaukset: Record<string, TallennettuVastaus>;
  tarkistukset?: Record<string, TallennettuTarkistus>;
};

export function lueAineisto(polku: string): AineistoTiedosto {
  const a = JSON.parse(readFileSync(polku, "utf8")) as AineistoTiedosto;
  if (a.testiaineisto !== true) throw new Error(`${polku}: aineistoa ei ole merkitty testiaineistoksi (testiaineisto: true)`);
  if (!Array.isArray(a.ehdokkaat)) throw new Error(`${polku}: ehdokkaat puuttuvat`);
  return a;
}

export class TallennettuAineisto implements LahdeAdapteri {
  readonly aineisto = "tallennettu" as const;
  constructor(private a: Pick<AineistoTiedosto, "ehdokkaat" | "hakuvirhe" | "pvm">, readonly nimi = "tallennettu aineisto") {}

  async hae(pvm: string): Promise<LahdeHaku> {
    if (this.a.hakuvirhe) throw new Error(this.a.hakuvirhe);
    if (this.a.pvm && this.a.pvm !== pvm) throw new Error(`Aineisto on päivälle ${this.a.pvm}, ajo päivälle ${pvm}`);
    // Syväkopio: ajo ei voi muuttaa tallennettua aineistoa.
    return { ehdokkaat: JSON.parse(JSON.stringify(this.a.ehdokkaat)) as Ehdokas[], hakuja: 0 };
  }
}
