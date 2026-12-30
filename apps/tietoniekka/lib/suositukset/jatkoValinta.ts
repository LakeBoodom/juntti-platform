// SUOSITTELUMALLI — valinta selaimessa (hyväksytty 30.12.2026). Palvelin antaa järjestetyt ehdokkaat (pelienJatko.ts), ja tämä
// täyttää niistä paikat ohittaen jo pelatut. Puhdas moduuli: palvelimen HTML käyttää samaa valintaa ilman historiaa.
import type { Historia } from "@/lib/seuraavaksi/valinta";

export const VISOJA = 6, KUVAVISOJA = 4;

/** Mistä tiedetään, että peli on pelattu. `vara` = peli arpoo aina uuden kierroksen, joten se siirtyy vain muiden taakse. */
export type Pelattu = { visa: string } | { muisti: string } | { kerrostalo: true } | { vara: string };
export type VisaEhdokas = { id: string };
export type PeliEhdokas = { avain: string; /** Pelimuoto: kaistoilla on aina kaksi eri muotoa. */ laji: string; pelattu?: Pelattu };
export type KuvavisaEhdokas = { id: string; pelattu: string };

export type Ehdokkaat<V extends VisaEhdokas, P extends PeliEhdokas, K extends KuvavisaEhdokas> = {
  /** Aiheen visat järjestyksessä, enemmän kuin mahtuu. */
  visat: V[];
  paivanVisa: V | null;
  /** Päivän visan tilalle, kun se on pelattu: suosituimmat visat. */
  suositut: V[];
  kuvavisat: K[];
  /** Saman aiheen muut pelit ja pelilista. */
  aihepelit: P[];
  pelilista: P[];
};
export type JatkoHistoria = Historia & { /** Päivän kerrostalopulma ratkaistu tänään. */ kerrostalo: boolean };

function pelattu(p: Pelattu | undefined, h: JatkoHistoria | null): boolean {
  if (!p || !h) return false;
  if ("visa" in p) return h.visat.has(p.visa);
  if ("muisti" in p) return !!h.avain(p.muisti);
  if ("vara" in p) return h.pelit.has(p.vara);
  return h.kerrostalo;
}
const uusittava = (p: PeliEhdokas) => !p.pelattu || "vara" in p.pelattu;

export function valitseJatko<V extends VisaEhdokas, P extends PeliEhdokas, K extends KuvavisaEhdokas>(e: Ehdokkaat<V, P, K>, h: JatkoHistoria | null) {
  const paivanPelattu = !!h && !!e.paivanVisa && (h.visat.has(e.paivanVisa.id) || h.tanaan[e.paivanVisa.id] === h.iso || !!h.avain(`tn_paivan_visa_${h.iso}`));
  const paivan = paivanPelattu ? null : e.paivanVisa;
  const pelaamaton = (v: V) => !h?.visat.has(v.id);
  const visat = e.visat.filter((v) => pelaamaton(v) && v.id !== paivan?.id).slice(0, VISOJA);
  const suosittu = paivan ? null : e.suositut.find((v) => pelaamaton(v) && v.id !== e.paivanVisa?.id && !visat.some((x) => x.id === v.id)) ?? null;
  /* Kuvavisa arpoo aina uudet kuvat: jos pelaamattomia ei ole neljää, rivi täyttyy pelatuilla. */
  const uudet = e.kuvavisat.filter((k) => !h?.pelit.has(k.pelattu));
  const kuvavisat = [...uudet, ...e.kuvavisat.filter((k) => !uudet.includes(k))].slice(0, KUVAVISOJA);

  const auki = (l: P[]) => l.filter((p) => uusittava(p) || !pelattu(p.pelattu, h));
  const aihepelit = auki(e.aihepelit), pelilista = auki(e.pelilista);
  const eka = aihepelit.find((p) => !pelattu(p.pelattu, h)) ?? aihepelit[0] ?? pelilista[0] ?? null;
  const toka = pelilista.find((p) => p.laji !== eka?.laji) ?? null;
  return { visat, paivan, suosittu, kuvavisat, eka, toka };
}
