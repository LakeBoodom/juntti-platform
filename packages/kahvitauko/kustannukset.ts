// KAHVITAUKO — uutistuotannon kustannusvertailu (Heikki 19.12.2026: tavoite noin 1 $ / kk jatkuvaa tekoälykulua).
// Luvut ovat arvioita päivän kahdesta ajankohtaisesta paikasta. Tokenimäärät perustuvat nykyisiin ohjeisiin (toimitus/malli.ts)
// ja ehdokkaan kokoon (otsikko, oma kuvaus, kaksi lyhyttä vahvistavaa kohtaa). Täsmennetään ensimmäisessä hyväksytyssä ajossa.
// Kulu ei riipu kävijämäärästä: painos tehdään kerran päivässä kaikille.
import { hinta, type Kulutus } from "./kulut";

export const PAIVIA_KUUKAUDESSA = 365 / 12;
/** Varmuuskerroin uusinnoille, pidemmille lähteille ja ajattelutokeneille. */
export const VARMUUSKERROIN = 1.3;

export type Vaihtoehto = {
  koodi: string;
  nimi: string;
  /** Päivän mallikutsut. Tyhjä = ei maksullisia kutsuja. */
  kutsut: Kulutus[];
  /** Kulu, joka ei näy API-laskulla (esim. tilauksen käyttökiintiö). */
  huomio?: string;
};

const g = (malli: string, syote: number, tuotos: number, era = false): Kulutus => ({ malli, syote_tokenit: syote, tuotos_tokenit: tuotos, hakuja: 0, era });

export const VAIHTOEHDOT: Vaihtoehto[] = [
  {
    koodi: "0", nimi: "Alkuperäinen suunnitelma: malli hakee uutiset verkosta (Sonnet 4.6 + 6 hakua)",
    kutsut: [{ malli: "claude-sonnet-4-6", syote_tokenit: 30_000, tuotos_tokenit: 4_000, hakuja: 6 }],
  },
  {
    koodi: "1+2", nimi: "RSS ja avoin data, koodi kerää ja karsii; 2 × (generointi + tarkistus), Sonnet 4.6",
    kutsut: [g("claude-sonnet-4-6", 1_400, 400), g("claude-sonnet-4-6", 1_600, 250), g("claude-sonnet-4-6", 1_400, 400), g("claude-sonnet-4-6", 1_600, 250)],
  },
  {
    koodi: "3a", nimi: "Yksi generointikutsu molemmille paikoille + yksi erillinen tarkistus, Sonnet 4.6",
    kutsut: [g("claude-sonnet-4-6", 2_200, 800), g("claude-sonnet-4-6", 2_600, 500)],
  },
  {
    koodi: "3b", nimi: "Kuten 3a, mutta generointi Haiku 5.5 (ajattelu mukana); tarkistus Sonnet 4.6",
    kutsut: [g("claude-haiku-5-5", 2_200, 3_000), g("claude-sonnet-4-6", 2_600, 500)],
  },
  {
    koodi: "3c", nimi: "Kuten 3b eräajona (50 % alennus, ajo yöllä, tulos tavallisesti alle tunnissa)",
    kutsut: [g("claude-haiku-5-5", 2_200, 3_000, true), g("claude-sonnet-4-6", 2_600, 500, true)],
  },
  {
    koodi: "4", nimi: "Ohjelmalliset kysymykset (sää, tulokset, syntymäpäivät, kalenteri) koodilla",
    kutsut: [],
  },
  {
    koodi: "5", nimi: "Claude-tilauksen ajastettu tehtävä kirjoittaa luonnokset",
    kutsut: [],
    huomio: "Ei API-laskua, mutta kuluttaa tilauksen käyttökiintiötä; ehdot eivät nimenomaisesti salli valvomatonta tuotantokäyttöä.",
  },
  {
    koodi: "6", nimi: "Painos kokonaan ilman tekoälyä (varapainos + ohjelmalliset kysymykset)",
    kutsut: [],
  },
];

export type Laskelma = { koodi: string; paiva: number; kuukausi: number; vuosi: number; kuukausiVaralla: number; vuosiVaralla: number };

const pyor = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;

export function laske(v: Vaihtoehto): Laskelma {
  const paiva = v.kutsut.reduce((s, k) => s + (hinta(k) ?? NaN), 0);
  return {
    koodi: v.koodi,
    paiva: pyor(paiva, 4),
    kuukausi: pyor(paiva * PAIVIA_KUUKAUDESSA),
    vuosi: pyor(paiva * 365),
    kuukausiVaralla: pyor(paiva * PAIVIA_KUUKAUDESSA * VARMUUSKERROIN),
    vuosiVaralla: pyor(paiva * 365 * VARMUUSKERROIN),
  };
}

export const vertailu = (): Laskelma[] => VAIHTOEHDOT.map(laske);
