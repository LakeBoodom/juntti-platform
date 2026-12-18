// KAHVITAUKO 1.1 — kulujen laskenta ja ehdotettu kulukatto. Ei maksullisia ajoja ilman Heikin erillistä päätöstä.
// Hintatieto: claude-api-skill (Anthropic-hinnasto), tarkistettu 18.12.2026. Tuntematon kulu = null, ei arvata.

export type Hinnasto = { malli: string; syoteUsdPerMilj: number; tuotosUsdPerMilj: number; hakuUsdPerTuhat: number | null; pvm: string };

/** Tietoniekan malli on lukittu (CLAUDE.md). Verkkohaun hinta: Anthropic web search -työkalu $10 / 1000 hakua. */
export const HINNASTO: Hinnasto = { malli: "claude-sonnet-4-6", syoteUsdPerMilj: 3, tuotosUsdPerMilj: 15, hakuUsdPerTuhat: 10, pvm: "2026-12-18" };

export type Kulutus = { malli: string | null; syote_tokenit: number; tuotos_tokenit: number; hakuja: number };

/** Hinta dollareina tai null, jos mallin hintaa ei tunneta. */
export function hinta(k: Kulutus, h: Hinnasto = HINNASTO): number | null {
  if (!k.malli) return k.hakuja ? null : 0;
  if (k.malli !== h.malli) return null;
  const haut = k.hakuja ? (h.hakuUsdPerTuhat == null ? null : (k.hakuja / 1000) * h.hakuUsdPerTuhat) : 0;
  if (haut == null) return null;
  return Math.round(((k.syote_tokenit / 1e6) * h.syoteUsdPerMilj + (k.tuotos_tokenit / 1e6) * h.tuotosUsdPerMilj + haut) * 10000) / 10000;
}

/** Ehdotettu kulukatto ja uusintarajat (ennen ensimmäistä maksullista ajoa, 02-Toimitus.md kohta 6). */
export const KATTO = {
  /** Yksi aamuajo (haku + generointi + erillinen tarkistus, 2 paikkaa). Arvio ~0,21 $ (ARVIO_AJO); katto antaa yli 2× varan. */
  ajoUsd: 0.5,
  /** Päiväkatto kaikille ajoille (aamu + mahdollinen uusinta + iltavarmistus). */
  paivaUsd: 1.0,
  /** Pilotin 14 päivän katto. Ylitys: ajo kieltäytyy ja kirjaa pysäytystapahtuman (automaatio ei käännä kytkimiä; admin kääntää). */
  pilottiUsd: 15,
  /** Mallikutsuja enintään per ajo (generointi + tarkistus × 2 paikkaa × enintään 2 yritystä + valinta). */
  kutsujaAjossa: 10,
  /** Verkkohakuja enintään per ajo. */
  hakujaAjossa: 12,
  /** Uusintayritykset per mallikutsu (vain aikakatkaisu ja 5xx; ei uusintaa tarkistuksen hylkäyksestä). */
  uusintoja: 1,
  /** Myöhäisin aloitus: ajo, joka ei ehdi ennen aineiston sulkua, ei ala. */
  viimeinenAloitus: "05:45",
  /** Mallikutsun aikakatkaisu. */
  aikakatkaisuMs: 45_000,
} as const;

/** Arvio yhdestä aamuajosta (tallennetulla aineistolla mitattu tokenimäärä täsmennetään testiajossa). */
export const ARVIO_AJO: Kulutus = { malli: HINNASTO.malli, syote_tokenit: 30_000, tuotos_tokenit: 4_000, hakuja: 6 };
