// PELIPROMOT HUBEIHIN (Claude Design 30.12.2026, pelimuotojen vaihe 2), vain palvelimella: päivän pulmat, Järjestä uudella
// mekaniikalla ja Kartanlukija. Kuva-alue tulee pelin omasta datasta eikä saa paljastaa päivän tehtävän ratkaisua.
import { alyHref, naytettavaNimi } from "@/lib/alypelit/pelit";
import { vihjeTeksti } from "@/lib/alypelit/leffavihje";
import { paivanTehtava, type Tehtava } from "@/lib/alypelit/paiva";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import { pisinSana } from "@/lib/kokoelmat/data";
import { sekoitaSiemenella, siemen } from "@/lib/jarjesta/siemen";
import { riviPromo, sanaetsivaPromo, sudokuPromo } from "./data";
import { promoTeksti, UUSI_KEHOTE, VIRHELAUSEET, type PromoTekstiAvain } from "./tekstit";
import type { Pelipromo, PromoKuva } from "./tyypit";

/** Löydä yhteys -pelin sallitut virheet (LoydaYhteys.tsx). */
const VIRHEITA = 4;

const edellinen = (iso: string) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };

/** Päivän älypelin kortti. `lahde` = mittauksen lähde (l). null = pelistä ei ole korttia. */
export async function alypeliPromo(peli: AlyPeli, iso: string, lahde: string): Promise<Pelipromo | null> {
  /* Näiden kuva ei tule päivän tehtävästä, ja tilan kehotteet ovat pelin omat (tilaKehote). */
  if (peli === "sanaetsiva") return sanaetsivaPromo(lahde);
  if (peli === "kahvisudoku") return sudokuPromo(lahde);
  const t = await paivanTehtava(peli, iso).catch(() => null);
  const osat = t && (await kortinOsat(t, iso));
  if (!osat) return null;
  const { avain, aihe, ...muut } = osat;
  return {
    avain, ...promoTeksti(avain), ...muut, href: alyHref(peli, { l: lahde }),
    paivan: { peli, uusi: { kehote: UUSI_KEHOTE[peli], href: alyHref(peli, { aihe, l: lahde }) } },
  };
}

type Osat = { avain: PromoTekstiAvain; kuva: PromoKuva; nimi?: string; tagi?: string; lause?: string; aihe?: string };
async function kortinOsat(t: Tehtava, iso: string): Promise<Osat | null> {
  switch (t.peli) {
    case "loyda-yhteys": {
      /* Eilisen ruudukko: tämän päivän ruudukosta löydetty ryhmä olisi kolmasosa ratkaisusta. */
      const eilen = await paivanTehtava(t.peli, edellinen(iso));
      const { ryhmat } = eilen?.peli === t.peli ? eilen.ruudukko : t.ruudukko;
      return { avain: t.peli, kuva: { laji: "yhteys", ryhma: ryhmat[0].nimi, laatat: sekoitaSiemenella([...ryhmat[1].kohteet, ...ryhmat[2].kohteet], siemen(`promo:${iso}`)), virheita: VIRHEITA } };
    }
    case "etsi-virhe":
      return {
        avain: t.peli, tagi: t.aihe.nimi, aihe: t.aihe.avain, ...(VIRHELAUSEET[t.aihe.kohde] && { lause: VIRHELAUSEET[t.aihe.kohde] }),
        kuva: { laji: "virhe", peruste: t.aihe.mitta, henkiloita: t.aihe.kohde === "nimi" || t.aihe.kohde === "kappale" },
      };
    case "joukko": {
      const paikat = t.sarja.otsikko !== "Kuka kuuluu joukkoon?";
      return { avain: t.peli, nimi: naytettavaNimi(t.peli, paikat), tagi: t.sarja.aihe, kuva: { laji: "joukko", kysymys: "Mikä yhdistää näitä kolmea?", kortit: t.sarja.tehtavat[0].lahto } };
    }
    case "sanasokkelo": {
      const { sanat, ratkaisu, maali } = t.sokkelo;
      const kaytetyt = [sanat[0], sanat[ratkaisu[1]], sanat[maali]];
      /* Lyhimmät sanat ruudukon järjestyksessä: ei kerro, mitkä niistä ovat reitillä. */
      const muut = sanat.filter((s) => !kaytetyt.includes(s));
      const lyhyet = [...muut].sort((a, b) => pisinSana(a) - pisinSana(b)).slice(0, 6);
      return { avain: t.peli, kuva: { laji: "sokkelo", lahto: kaytetyt[0], askel: kaytetyt[1], maali: kaytetyt[2], muut: muut.filter((s) => lyhyet.includes(s)) } };
    }
    case "leffailta": {
      const [p] = t.pulmat;
      return { avain: t.peli, kuva: { laji: "paikat", vihje: vihjeTeksti(p.vihjeet[0], p.nimet) } };
    }
    /* Tavuviiva yhdyssanan rajaan: kapeassa kortissa nimi on kahdella rivillä. */
    case "kerrostalokyttaaja": return { avain: t.peli, nimi: "Kerrostalo\u00ADkyttääjä", kuva: { laji: "kerrostalo" } };
    /* Rakenna rivi on tulevan Järjestän mekaniikka: jarjestaRiviPromo. */
    case "rakenna-rivi":
    case "sanaetsiva":
    case "kahvisudoku": return null;
  }
}

/** "51 551 as." → "51 551": yksikkö ei mahdu kapeimpaan riviin. */
const ilmanYksikkoa = (t: string) => t.replace(/\s*\p{L}+[²³]?\.?$/u, "");

/** Järjestä kortti kerrallaan (Rakenna rivin mekaniikka). Avaa Rakenna rivin, kunnes Järjestä vaihtuu siihen vaiheessa 4. */
export function jarjestaRiviPromo(t: Tehtava, kokoelma: string): Pelipromo | null {
  const p = riviPromo(t, kokoelma);
  if (t.peli !== "rakenna-rivi" || p?.kuva.laji !== "rivi") return null;
  return { ...p, avain: "jarjesta-rivi", ...promoTeksti("jarjesta-rivi", t.kohteet.length), kuva: { ...p.kuva, vuodet: [ilmanYksikkoa(p.kuva.vuodet[0]), ilmanYksikkoa(p.kuva.vuodet[1])], vari: "jarjesta" } };
}

/** Kartanlukija: kierroksen ensimmäinen tienviitta. Peli tulee vaiheessa 5; siihen asti kortti on vain kirjastossa, ja
 *  esimerkki on prototyypin kierros Jämsä. */
const PAIKKOJA = 3;
export const KARTANLUKIJA_ESIMERKKI: [string, number][] = [["Tampere", 94], ["Jyväskylä", 57], ["Lahti", 118]];
export const kartanlukijaPromo = (matkat: [string, number][], href: string): Pelipromo => ({
  avain: "kartanlukija", ...promoTeksti("kartanlukija", PAIKKOJA), href, kuva: { laji: "viitta", matkat },
});
