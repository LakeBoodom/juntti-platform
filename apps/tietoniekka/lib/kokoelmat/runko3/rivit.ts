// KOKOELMARUNKO 3 — tietokoneen rivit (≥ 768 px, Heikki 25.12.2026): visarivi on aina täysi, ja peräkkäiset lyhyet osiot
// asettuvat samalle riville omilla otsikoillaan. Palvelin laskee rivit kolmelle leveydelle ja CSS (runko3-tietokone.css)
// valitsee niistä oikean, joten sivulla ei ole selaimessa ajettavaa asettelua.

/** Kortteja rivillä enintään, ja kapein sisältöalue, jolla kohta on voimassa: ≥ 1200, 1024–1199 ja 768–1023 px. */
const KOHDAT = [{ max: 6, tila: 1104 }, { max: 5, tila: 942 }, { max: 4, tila: 728 }] as const;
const VALI = 16;
/** Jaetun rivin otsikko mahtuu yhdelle riville: 24 px Archivo 700 ≈ 0,58 em merkkiä kohden, ja "1/8 pelattu" vie 100 px. */
const MERKKI = 14, LASKURI = 100;

/** Osion osuus rivistään yhdellä leveydellä: `n` korttia rivin `t` kortista. */
export type Osuus = { n: number; t: number };
/** Osuudet kohtien järjestyksessä: 6, 5 ja 4 korttia rivillä. */
export type Rivitys = [Osuus, Osuus, Osuus];
type Osio = { maara: number; otsikko: string; /** Vain saman ryhmän osiot voivat jakaa rivin (promokaista katkaisee). */ ryhma: number; /** Osio ilman pelattujen laskuria (yhden visan osio pelin jatkossa). */ laskuriton?: boolean };

export const osuudenLeveys = ({ n, t }: Osuus, tila: number) => ((tila - (t - 1) * VALI) * n) / t + (n - 1) * VALI;

export function laskeRivit(osiot: Osio[]): Rivitys[] {
  const kohdittain = KOHDAT.map(({ max, tila }) => {
    const tulos: Osuus[] = [];
    const mahtuu = (rivi: Osio[], t: number) =>
      rivi.every((o) => o.otsikko.replace(/\u00AD/g, "").length * MERKKI + (o.laskuriton ? 0 : LASKURI) <= osuudenLeveys({ n: o.maara, t }, tila));
    while (tulos.length < osiot.length) {
      const eka = osiot[tulos.length];
      const rivi = [eka];
      let t = Math.min(eka.maara, max);
      if (eka.maara < max) {
        for (const o of osiot.slice(tulos.length + 1)) {
          if (o.ryhma !== eka.ryhma || t + o.maara > max || !mahtuu([...rivi, o], t + o.maara)) break;
          rivi.push(o);
          t += o.maara;
        }
      }
      tulos.push(...rivi.map((o) => ({ n: Math.min(o.maara, max), t })));
    }
    return tulos;
  });
  return osiot.map((_, i) => [kohdittain[0][i], kohdittain[1][i], kohdittain[2][i]]);
}

/**
 * Promokaistojen paikat: minkä osion jälkeen (−1 = ennen osioita, pelien jälkeen). Ensimmäinen kahden ensimmäisen
 * visaosion jälkeen, viimeinen ennen suosituksia ja muut tasaisesti väliin. Kun osioita on alle neljä, ensimmäinen kaista
 * jää pelien jälkeen (Maantieto, Euroviisut).
 */
export function kaistojenPaikat(osioita: number, kaistoja: number): number[] {
  const loppu = osioita - 1;
  if (!kaistoja) return [];
  const alku = osioita > kaistoja ? 1 : -1;
  if (alku < 0) return Array.from({ length: Math.min(kaistoja, osioita) }, (_, i) => (i ? loppu - (Math.min(kaistoja, osioita) - 1 - i) : -1));
  return Array.from({ length: kaistoja }, (_, i) => (kaistoja === 1 ? alku : alku + Math.round(((loppu - alku) * i) / (kaistoja - 1))));
}
