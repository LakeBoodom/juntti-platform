// PORUKALLE (pelimuotojen vaihe 6, 1.1.2027): hubin osiot datana. Uusi megavisa = yksi rivi tiedostoon megavisat.ts, uusi visapaketti = rivi
// kantaan. Uusi sisältölaji = yksi funktio, joka palauttaa osion, ja rivi haePorukalle-funktion listaan: sivu ei muutu.
import { ajankohtaiset } from "./ajankohtaista";
import { haeMegavisa } from "./kokoelmat/runko3/data";
import { MEGAT } from "./megavisat";
import { megavisaPromo, visapakettiPromo } from "./promo/data";
import type { Pelipromo } from "./promo/tyypit";
import { ajankohtainen, kauttaJaljella, korttiHref, landinginPaketit, listaaVisapaketit, metarivi, paketinKorttinimi, VP_LANDING, type PakettiRivi } from "./visapaketit";

export const PORUKALLE_SIVU = "/peli/porukalle";
/** Kortteja osiossa enintään, loput täydessä luettelossa. */
const KORTTEJA = 4;

export type PorukkaOsio = {
  id: string;
  otsikko: string;
  lause: string;
  promot: Pelipromo[];
  /** Linkki kaikkiin. */
  kaikki: { href: string; teksti: string };
  /** Pelejä tässä lajissa yhteensä, myös ne, jotka eivät ole hubissa kortteina. */
  maara: number;
};

/** Arvolupaus paketin sarjan ja kohderyhmän mukaan: sama lause ei toistu joka kortissa. */
function paketinLause(p: PakettiRivi): string | undefined {
  if (p.sarja) return "Valmis visailta pubiin tai olohuoneeseen: kysymykset ja vastaukset kierroksittain.";
  if (p.kohderyhma === "lapset") return "Valmis visa lasten juhliin ja kerhoon: kysymykset, kuvat ja vastaukset.";
  return undefined;
}
function paketinPromo(p: PakettiRivi): Pelipromo {
  const promo = visapakettiPromo(paketinKorttinimi(p), korttiHref(p), p.hero_image);
  return { ...promo, lause: paketinLause(p) ?? promo.lause, tieto: metarivi(p, p.kierroksia, p.kysymyksia).slice(0, 2).join(" · ") };
}

/** Kausi ensin (lähimmäksi päättyvä), sitten ajattomat uusimmasta alkaen, viimeisenä paketit, joiden kausi ei ole käynnissä. */
function pakettijarjestys(a: PakettiRivi, b: PakettiRivi): number {
  const sija = (p: PakettiRivi) => (!p.kausi_alku ? 1 : kauttaJaljella(p) === null ? 2 : 0);
  return sija(a) - sija(b) || (kauttaJaljella(a) ?? 0) - (kauttaJaljella(b) ?? 0) || (b.published_at ?? "").localeCompare(a.published_at ?? "");
}

type PorukanKarki = { promo: Pelipromo; nyt: boolean; /** Kysymyksiä paketissa. */ kysymyksia: number } | null;
const pakettilista = (rivit: PakettiRivi[]) => landinginPaketit(rivit).sort(pakettijarjestys);
const karjeksi = (nosto: PakettiRivi | undefined): PorukanKarki =>
  nosto ? { promo: paketinPromo(nosto), nyt: kauttaJaljella(nosto) !== null, kysymyksia: nosto.kysymyksia.aikuiset || nosto.kysymyksia.lapset } : null;
/** Ajankohtainen visapaketti ilman muita osioita: etusivun Porukalle-nosto ei hae megavisoja. */
export async function porukanKarki(): Promise<PorukanKarki> {
  const rivit = await listaaVisapaketit();
  return karjeksi(ajankohtainen(rivit) ?? pakettilista(rivit)[0]);
}

async function visapaketit(): Promise<{ karki: PorukanKarki; osio: PorukkaOsio }> {
  const rivit = await listaaVisapaketit();
  const paketit = pakettilista(rivit);
  const nosto = ajankohtainen(rivit) ?? paketit[0];
  return {
    karki: karjeksi(nosto),
    osio: {
      id: "visapaketit", otsikko: "Visapaketit", lause: "Valmis kokonaisuus tilaisuuteen: useita visoja peräkkäin.",
      promot: paketit.filter((p) => korttiHref(p) !== (nosto && korttiHref(nosto))).slice(0, KORTTEJA).map(paketinPromo),
      kaikki: { href: VP_LANDING, teksti: "Kaikki visapaketit" }, maara: paketit.length,
    },
  };
}

async function megavisat(iso: string): Promise<PorukkaOsio> {
  const [megat, aiheet] = await Promise.all([
    Promise.all(MEGAT.map(async (kortti) => ({ kortti, mega: await haeMegavisa(kortti.slug, iso) }))),
    ajankohtaiset(iso),
  ]);
  const nyt = new Set(aiheet.filter((a) => a.nyt).map((a) => a.kokoelma));
  const lista = megat.flatMap(({ kortti, mega }) => (mega ? [{ kortti, mega, pinnalla: kortti.kokoelmat.some((k) => nyt.has(k)) }] : []))
    .sort((a, b) => Number(b.pinnalla) - Number(a.pinnalla) || b.mega.luotu.localeCompare(a.mega.luotu));
  return {
    id: "megavisat", otsikko: "Megavisat", lause: "Yksi aihe, paljon kysymyksiä. Sopii pitkään iltaan.",
    promot: lista.slice(0, KORTTEJA).map(({ kortti, mega }) => {
      const promo = megavisaPromo(mega);
      /* "Maailman kolkat -megavisa": rivi saa vaihtua vain ennen yhdysviivaa. */
      return { ...promo, nimi: promo.nimi.replace(/ -(?=\S)/, " -\u2060"), lause: kortti.desc };
    }),
    kaikki: { href: "/megavisat", teksti: "Kaikki megavisat" }, maara: lista.length,
  };
}

export async function haePorukalle(iso: string) {
  const [paketit, megat] = await Promise.all([visapaketit(), megavisat(iso)]);
  const osiot = [paketit.osio, megat];
  return { karki: paketit.karki, osiot: osiot.filter((o) => o.promot.length), muotoja: osiot.filter((o) => o.maara).length, peleja: osiot.reduce((n, o) => n + o.maara, 0) };
}
