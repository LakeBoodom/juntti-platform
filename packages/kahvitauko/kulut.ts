// KAHVITAUKO 1.1 — kulujen laskenta ja ehdotettu kulukatto. Ei maksullisia ajoja ilman Heikin erillistä päätöstä.
// Hintatieto: claude-api-skill (Anthropic-hinnasto, välimuisti 2026-11-03), tarkistettu 19.12.2026. Tuntematon kulu = null, ei arvata.
// Kustannusvertailu (vaihtoehdot A–F): kustannukset.ts ja docs/KAHVITAUKO_KUSTANNUKSET.md.

export type Hinnasto = { malli: string; syoteUsdPerMilj: number; tuotosUsdPerMilj: number; hakuUsdPerTuhat: number | null; pvm: string };

/** Anthropicin verkkohakutyökalu: 10 $ / 1000 hakua (kaikki mallit). Uudessa rakenteessa hakuja ei tehdä (RSS + avoin data). */
const HAKU = 10;
const PVM = "2026-12-19";

/** Tunnetut mallit. Tuotostokeneihin lasketaan myös mallin ajattelu (adaptive thinking), joka laskutetaan tuotoksena. */
export const HINNASTOT: Record<string, Hinnasto> = {
  /** Tietoniekan nykyinen lukittu malli (CLAUDE.md). */
  "claude-sonnet-4-6": { malli: "claude-sonnet-4-6", syoteUsdPerMilj: 3, tuotosUsdPerMilj: 15, hakuUsdPerTuhat: HAKU, pvm: PVM },
  /** Nykyinen Sonnet: halvempi ja uudempi kuin 4.6. Mallin vaihto on tuotepäätös (CLAUDE.md lukitsee mallin). */
  "claude-sonnet-5-5": { malli: "claude-sonnet-5-5", syoteUsdPerMilj: 2, tuotosUsdPerMilj: 10, hakuUsdPerTuhat: HAKU, pvm: PVM },
  /** Nykyinen Haiku (syöte alle 100k tokenia). Ehdotettu generointiin; tarkistus pysyy Sonnetilla. */
  "claude-haiku-5-5": { malli: "claude-haiku-5-5", syoteUsdPerMilj: 0.1, tuotosUsdPerMilj: 0.5, hakuUsdPerTuhat: HAKU, pvm: PVM },
};

/** Oletus: Tietoniekan malli on lukittu (CLAUDE.md). */
export const HINNASTO: Hinnasto = HINNASTOT["claude-sonnet-4-6"];

/** Kahvitauon uutiskysymysten mallit (Heikki 19.12.2026, vaihtoehto 3b): Haiku generoi, Sonnet tarkistaa erikseen.
 *  Poikkeus CLAUDE.md:n mallilukitukseen koskee vain tätä käyttötarkoitusta. */
export const MALLIT = { generointi: "claude-haiku-5-5", tarkistus: "claude-sonnet-4-6" } as const;

export type MallinKulu = { kutsuja: number; syote_tokenit: number; tuotos_tokenit: number; hinta_usd: number | null };

/** Mallikohtaiset kulut yhteensä (null, jos jonkin mallin hintaa ei tunneta). */
export function kokonaishinta(mallit: Record<string, Omit<MallinKulu, "hinta_usd">>): number | null {
  let summa = 0;
  for (const [malli, k] of Object.entries(mallit)) {
    const h = hinta({ malli, syote_tokenit: k.syote_tokenit, tuotos_tokenit: k.tuotos_tokenit, hakuja: 0 });
    if (h == null) return null;
    summa += h;
  }
  return Math.round(summa * 10000) / 10000;
}

/** Eräajo (Message Batches API): 50 % alennus, tulos tavallisesti alle tunnissa, enintään 24 h. */
export const ERAAJON_KERROIN = 0.5;

export type Kulutus = {
  malli: string | null;
  syote_tokenit: number;
  tuotos_tokenit: number;
  hakuja: number;
  /** Ajettu eräajona (50 % alennus tokeneista; ei koske hakuja). */
  era?: boolean;
};

/** Hinta dollareina tai null, jos mallin hintaa ei tunneta. Toinen argumentti pakottaa hinnaston. */
export function hinta(k: Kulutus, h?: Hinnasto): number | null {
  if (!k.malli) return k.hakuja ? null : 0;
  const hh = h ?? HINNASTOT[k.malli];
  if (!hh || k.malli !== hh.malli) return null;
  const haut = k.hakuja ? (hh.hakuUsdPerTuhat == null ? null : (k.hakuja / 1000) * hh.hakuUsdPerTuhat) : 0;
  if (haut == null) return null;
  const tokenit = (k.syote_tokenit / 1e6) * hh.syoteUsdPerMilj + (k.tuotos_tokenit / 1e6) * hh.tuotosUsdPerMilj;
  return Math.round((tokenit * (k.era ? ERAAJON_KERROIN : 1) + haut) * 10000) / 10000;
}

/** Ehdotettu kulukatto ja uusintarajat (Heikin tavoite 19.12.2026: noin 1 $ kuukaudessa). */
export const KATTO = {
  /** Yksi aamuajo (generointi + erillinen tarkistus, 2 paikkaa). Uudella rakenteella arvio alle 0,06 $. */
  ajoUsd: 0.25,
  /** Päiväkatto kaikille ajoille (aamu + mahdollinen uusinta + iltavarmistus). */
  paivaUsd: 0.25,
  /** Kalenterikuukauden katto. Ylitys: ajo kieltäytyy ja kirjaa pysäytyksen; painos tehdään ilman tekoälyä (varapainos). */
  kuukausiUsd: 1.0,
  /** Pilotin 14 päivän katto (sama tavoitetaso kuin kuukausi). Automaatio ei käännä kytkimiä; admin kääntää. */
  pilottiUsd: 1.0,
  /** Mallikutsuja enintään per ajo: 2 paikkaa × (generointi + tarkistus) = 4. */
  kutsujaAjossa: 4,
  /** Generoitavia ehdokkaita enintään per paikka (parhaiten pisteytetty ensin). Hylätty ei käynnistä seuraavaa. */
  ehdokkaitaPaikalle: 1,
  /** Mallin verkkohakuja enintään per ajo. Uudessa rakenteessa lähteet haetaan tavallisella koodilla. */
  hakujaAjossa: 0,
  /** Uusintayritykset per mallikutsu (vain aikakatkaisu ja 5xx; ei uusintaa tarkistuksen hylkäyksestä). */
  uusintoja: 1,
  /** Myöhäisin aloitus: ajo, joka ei ehdi ennen aineiston sulkua, ei ala. */
  viimeinenAloitus: "05:45",
  /** Mallikutsun aikakatkaisu. */
  aikakatkaisuMs: 45_000,
} as const;

/** Arvio yhdestä aamuajosta ALKUPERÄISELLÄ rakenteella (malli hakee verkosta, 30k syöte). Vertailua varten. */
export const ARVIO_AJO: Kulutus = { malli: HINNASTO.malli, syote_tokenit: 30_000, tuotos_tokenit: 4_000, hakuja: 6 };
