// ÄLYPELIN TILA TÄNÄÄN tässä selaimessa: hubin nosto ja kortit (PaivanPromo) lukevat saman tiedon. Tehty = merkintä Älypassissa,
// kesken = pelin oma tallenne. Sanasokkelo ja Kuka istuu missä? eivät tallenna keskeneräistä, joten niillä ei ole kesken-tilaa.
import type { PromoTila } from "../promo/tyypit";
import { KAHVISUDOKU_TAPAHTUMA, sudokunTila } from "./kahvisudoku/tallenne";
import { KERROSTALO_TASOT, kerrostaloTunniste, paivanSiemen } from "./kerrostalo/peli";
import { ALYPASSI_TAPAHTUMA, alypassinMerkinnat } from "./passi";
import { SANAETSIVA_TAPAHTUMA, pelinTila } from "./sanaetsiva/tila";
import type { AlyPeli, SokkeloTaso } from "./tyypit";

/** Kerrostalokyttääjän tasot, joilla on tänään aloitettu kortteli. */
export const keskenKorttelit = (iso: string): SokkeloTaso[] =>
  KERROSTALO_TASOT.map((x) => x.id).filter((taso) => {
    try {
      const t = JSON.parse(sessionStorage.getItem(`tn-kerrostalo:${kerrostaloTunniste(taso, paivanSiemen(iso, taso))}`) ?? "null") as { m?: unknown } | null;
      return Array.isArray(t?.m) && t.m.some(Boolean);
    } catch {
      return false;
    }
  });

export function alypelinTila(peli: AlyPeli, iso: string): PromoTila | null {
  if (alypassinMerkinnat(iso)[peli]) return "tehty";
  if (peli === "sanaetsiva") return pelinTila(iso);
  if (peli === "kahvisudoku") return sudokunTila(iso)?.tila ?? null;
  return peli === "kerrostalokyttaaja" && keskenKorttelit(iso).length ? "kesken" : null;
}

const TAPAHTUMAT = [ALYPASSI_TAPAHTUMA, KAHVISUDOKU_TAPAHTUMA, SANAETSIVA_TAPAHTUMA, "storage", "pageshow"];
/** Kutsuu heti ja aina, kun jonkin älypelin tila muuttuu tai sivulle palataan. Palauttaa lopetuksen. */
export function seuraaAlypeleja(lue: () => void): () => void {
  lue();
  TAPAHTUMAT.forEach((t) => window.addEventListener(t, lue));
  return () => TAPAHTUMAT.forEach((t) => window.removeEventListener(t, lue));
}
