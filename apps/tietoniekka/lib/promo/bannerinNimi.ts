// Kokoelmabannerin säännöt, joita myös selain käyttää (Heikki 1.1.2027): visojen määrä, nimen mitoitus ja pisin nimi, joka mahtuu kahdelle riville.
import { katko } from "@/lib/tavuta";

/** Visan nimi enintään kahdella rivillä: leveimmän rivin merkit parhaassa jaossa (sanaväli tai tavutuskohta). CSS laskee tästä koon. */
export function rivinMerkit(nimi: string): number {
  const osat = katko(nimi).split(/(?<=[ \u00AD\u200B])/), pituus = (o: string[]) => o.join("").trim().replace(/\u200B|\u00AD(?!$)/g, "").length;
  return Math.max(6, Math.min(...osat.map((_, i) => Math.max(pituus(osat.slice(0, i + 1)), pituus(osat.slice(i + 1))))));
}

/** Mitattu leveyksillä 320–1440 px: 24 merkin rivi vie kapeimmassa kortissa kolme riviä. */
export const mahtuuKahdelleRiville = (nimi: string) => rivinMerkit(nimi) < 24;

/** Bannerissa on kahdeksan visaa tai neljä, jolloin rivit ovat täysiä. Alle neljällä banneria ei näytetä (0). */
export const VISOJA = 8;
export const bannerinMaara = (visoja: number) => (visoja >= VISOJA ? VISOJA : visoja >= 4 ? 4 : 0);
