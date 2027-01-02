// EHDOTUSMALLI — valinta selaimessa (kierros 2, Heikki 30.12.2026). Palvelin antaa järjestetyt ehdokkaat (pelienJatko.ts), ja tämä
// täyttää niistä paikat ohittaen jo pelatut. Puhdas moduuli: palvelimen HTML käyttää samaa valintaa ilman historiaa.
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import type { PassiPeli } from "@/lib/karttapassi";
import type { Pelipromo } from "@/lib/promo/tyypit";
import type { Historia } from "@/lib/seuraavaksi/valinta";

export const VISOJA = 6, KUVAVISOJA = 4;
/** Alateeman visoja rivin alussa enintään, kohdevisoja rivin lopussa enintään. */
const TEEMAVISOJA = 3, KOHTEITA = 2;
/** Jos yleisiä visoja on vähemmän, rivi täydennetään kohdevisoilla kokonaan. */
export const YLEISIA_VAHINTAAN = 4;

/** Mistä tiedetään, että peli on pelattu. `peli` = arpoo aina uuden kierroksen, joten se siirtyy vain muiden taakse. */
export type Pelattu = { visa: string } | { muisti: string } | { peli: string } | { kartta: PassiPeli } | { aly: AlyPeli };
export type VisaEhdokas = {
  id: string;
  /** Kohdevisa (tasot.ts); puuttuu = yleinen. */
  kohde?: { tyyppi: string; avain: string };
  /** Kohdepelin oma visa ja lähikohteet: aina ensin. */
  karki?: boolean;
  /** Pelin alateema: yleisistä ensin. */
  teema?: boolean;
  /** Peli ilman aihetta: riville yksi visa ryhmää kohti. */
  ryhma?: string;
};
export type PeliEhdokas = { avain: string; /** Pelimuoto: kaistoilla on aina kaksi eri muotoa. */ laji: string; pelattu?: Pelattu };
export type KuvavisaEhdokas = { id: string; pelattu: string };

export type Ehdokkaat<V extends VisaEhdokas, P extends PeliEhdokas, K extends KuvavisaEhdokas, S extends { id: string } = V> = {
  /** Aiheen visat järjestyksessä, enemmän kuin mahtuu. */
  visat: V[];
  paivanVisa: S | null;
  /** Päivän visan tilalle, kun se on pelattu: yleiset visat. */
  suositut: S[];
  kuvavisat: K[];
  /** 1. kaista: saman aiheen muut pelit, lähin ensin. 2. kaista: päivän pelit. */
  aihepelit: P[];
  paivanPelit: P[];
};
export type JatkoHistoria = Historia & { /** Tänään pelatut karttapelit ja älypelit. */ kartta: Set<string>; aly: Set<string> };

export function pelattu(p: Pelattu | undefined, h: JatkoHistoria | null, tanaan = false): boolean {
  if (!p || !h) return false;
  if ("visa" in p) return h.visat.has(p.visa);
  if ("muisti" in p) return !!h.avain(p.muisti);
  if ("kartta" in p) return h.kartta.has(p.kartta);
  if ("aly" in p) return h.aly.has(p.aly);
  /* "aikamatka:" tarkoittaa mitä tahansa vuotta. */
  const sama = (k: string) => (p.peli.endsWith(":") ? k.startsWith(p.peli) : k === p.peli);
  return tanaan ? Object.entries(h.tanaan).some(([k, pvm]) => pvm === h.iso && sama(k)) : [...h.pelit].some(sama);
}
const uusittava = (p: PeliEhdokas) => !p.pelattu || "peli" in p.pelattu;

/** Rivin koostumus: kohdepelin kärki, alateema (enintään 3), ankkurit ja muut yleiset, lopuksi enintään kaksi eri kohdetta. */
export function koostaRivi<V extends VisaEhdokas>(vapaat: V[], n = VISOJA): V[] {
  const karki = vapaat.filter((v) => v.karki), muut = vapaat.filter((v) => !v.karki);
  const yleiset = muut.filter((v) => !v.kohde), kaikkiTeema = yleiset.filter((v) => v.teema), teema = kaikkiTeema.slice(0, TEEMAVISOJA);
  const ryhmat = new Set<string>();
  const rivi = [...karki, ...teema, ...yleiset.filter((v) => !v.teema), ...kaikkiTeema.slice(TEEMAVISOJA)]
    .filter((v) => !v.ryhma || (!ryhmat.has(v.ryhma) && ryhmat.add(v.ryhma))).slice(0, n);
  const vahan = yleiset.length < YLEISIA_VAHINTAAN;
  const paikkoja = Math.min(n - rivi.length, vahan ? n : Math.max(0, KOHTEITA - karki.filter((v) => v.kohde).length));
  const kohteet = muut.filter((v) => v.kohde), valitut: V[] = [];
  const sama = (v: V) => [...karki, ...valitut].some((x) => x.kohde?.avain === v.kohde!.avain);
  /* Ei kahta samaa kohdetyyppiä peräkkäin, ellei aiheessa ole muuta tarjottavaa. */
  const ota = (ehto: (v: V) => boolean) => { while (valitut.length < paikkoja) { const v = kohteet.find((x) => !valitut.includes(x) && !sama(x) && ehto(x)); if (!v) break; valitut.push(v); } };
  if (!vahan) ota((v) => v.kohde!.tyyppi !== valitut.at(-1)?.kohde!.tyyppi);
  ota(() => vahan || valitut.length + rivi.length < n);
  return [...rivi, ...valitut];
}

export const paivanVisaPelattu = (id: string, h: JatkoHistoria) => h.visat.has(id) || h.tanaan[id] === h.iso || !!h.avain(`tn_paivan_visa_${h.iso}`);

/** Sääniekan ehdotukset (kierros 2). Muut pelit: jatko/PelinNostot.tsx. */
export function valitseJatko<V extends VisaEhdokas, P extends PeliEhdokas, K extends KuvavisaEhdokas, S extends { id: string }>(e: Ehdokkaat<V, P, K, S>, h: JatkoHistoria | null) {
  const paivanPelattu = !!h && !!e.paivanVisa && paivanVisaPelattu(e.paivanVisa.id, h);
  const paivan = paivanPelattu ? null : e.paivanVisa;
  const pelaamaton = (v: { id: string }) => !h?.visat.has(v.id);
  const visat = koostaRivi(e.visat.filter((v) => pelaamaton(v) && v.id !== paivan?.id));
  const suosittu = paivan ? null : e.suositut.find((v) => pelaamaton(v) && v.id !== e.paivanVisa?.id && !visat.some((x) => x.id === v.id)) ?? null;
  /* Kuvavisa arpoo aina uudet kuvat: jos pelaamattomia ei ole neljää, rivi täyttyy pelatuilla. */
  const uudet = e.kuvavisat.filter((k) => !h?.pelit.has(k.pelattu));
  const kuvavisat = [...uudet, ...e.kuvavisat.filter((k) => !uudet.includes(k))].slice(0, KUVAVISOJA);

  const eka = e.aihepelit.find((p) => !pelattu(p.pelattu, h)) ?? e.aihepelit.find(uusittava) ?? null;
  const muut = e.paivanPelit.filter((p) => p.laji !== eka?.laji);
  const toka = muut.find((p) => !pelattu(p.pelattu, h, true)) ?? muut.find(uusittava) ?? null;
  return { visat, paivan, suosittu, kuvavisat, eka, toka };
}

/* ── Pelin tuloksen Kokeile heti (Heikki 1.1.2027) ── */
export type Peliehdokas = { /** Pelimuoto: rivissä on neljä eri muotoa. */ laji: string; pelattu?: Pelattu; promo: Pelipromo };
/** Kokeile heti -rivissä on enintään neljä korttia, joista saman aiheen pelejä enintään kaksi. */
export const KORTTEJA = 4;
const SAMAA_AIHETTA = 2;
/** Saman aiheen pelit (enintään kaksi), päivän peli, Aikamatka ja etusivun kierto. Pelatut aihe- ja päivän pelit vasta, jos rivi jää vajaaksi. */
export function kokoaKokeiltavat({ aihepelit, paivanPelit, taytto }: { aihepelit: Peliehdokas[]; paivanPelit: Peliehdokas[]; taytto: Pelipromo[] }, h: JatkoHistoria | null): Pelipromo[] {
  const lajit = new Set<string>(), kortit: Pelipromo[] = [];
  const ota = (l: Peliehdokas[], n: number) => { for (const p of l) { if (n <= 0 || kortit.length === KORTTEJA) return; if (!lajit.has(p.laji)) { lajit.add(p.laji); kortit.push(p.promo); n--; } } };
  ota(aihepelit.filter((p) => !pelattu(p.pelattu, h)), SAMAA_AIHETTA);
  ota(paivanPelit.filter((p) => !pelattu(p.pelattu, h, true)), 1);
  ota(taytto.map((promo) => ({ laji: promo.avain, promo })), KORTTEJA);
  ota([...aihepelit, ...paivanPelit], KORTTEJA);
  return kortit;
}
