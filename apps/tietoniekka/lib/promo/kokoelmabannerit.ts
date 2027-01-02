// KOKOELMABANNERI (Heikki 1.1.2027), vain palvelimella: yhden visakokoelman esittely ja sen kahdeksan visaa. Tekstit, hubien kierrot,
// päivän visojen valinta ja tulosten bannerit (tuloksenBanneri, pelinBanneri) ovat täällä. Uusi kokoelma = rivi KOKOELMAT-tauluun ja slug vähintään yhden hubin listaan. Koonti epäonnistuu,
// jos avoin kokoelma puuttuu.
import { helsinginPaiva } from "@/lib/aika";
import { kasinnostot } from "@/lib/ajankohtaista";
import { nykyinenKausi } from "@/lib/kaupunkisivu";
import { haeRunkoData, type RunkoData } from "@/lib/kokoelmat/data";
import { EUROVIISU_LASKURIT } from "@/lib/kokoelmat/euroviisut";
import { YMPARI_VUODEN } from "@/lib/kokoelmat/juhlat";
import { euroviisutTila } from "@/lib/kokoelmat/luonnokset";
import { KOKOELMA_KORTIT, kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import { ELOKUVAT3 } from "@/lib/kokoelmat/runko3/elokuvat";
import { euroviisut3 } from "@/lib/kokoelmat/runko3/euroviisut";
import { HISTORIA3 } from "@/lib/kokoelmat/runko3/historia";
import { JAAKIEKKO3 } from "@/lib/kokoelmat/runko3/jaakiekko";
import { JALKAPALLO3 } from "@/lib/kokoelmat/runko3/jalkapallo";
import { juhlat3, kausi as juhlakausi } from "@/lib/kokoelmat/runko3/juhlat";
import { KAUPUNGIT3 } from "@/lib/kokoelmat/runko3/kaupungit";
import { KULTTUURI3 } from "@/lib/kokoelmat/runko3/kulttuuri";
import { luonto3 } from "@/lib/kokoelmat/runko3/luonto";
import { MAANTIETO3 } from "@/lib/kokoelmat/runko3/maantieto";
import { MUSIIKKI3 } from "@/lib/kokoelmat/runko3/musiikki";
import { NOSTALGIA3 } from "@/lib/kokoelmat/runko3/nostalgia";
import { tahdet3 } from "@/lib/kokoelmat/runko3/tahdet";
import { TIEDE3 } from "@/lib/kokoelmat/runko3/tiede";
import { TV3 } from "@/lib/kokoelmat/runko3/tv";
import type { AsetusTaiPaivasta } from "@/lib/kokoelmat/runko3/tyypit";
import { URHEILU3 } from "@/lib/kokoelmat/runko3/urheilu";
import { VAALIT3 } from "@/lib/kokoelmat/runko3/vaalit";
import type { RunkoVisa } from "@/lib/kokoelmat/tyypit";
import { getCounts } from "@/lib/kokoelmaMaarat";
import { lyhennettyNimi } from "@/lib/korttinimi";
import { kerranPaivassa } from "@/lib/paivavalimuisti";
import type { PerheAvain } from "@/lib/peliperheet";
import { pieniKuva } from "@/lib/pieniKuva";
import { getSupabaseListat } from "@/lib/supabase";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { visanKoti } from "@/lib/visanKokoelma";
import { VAALIPAIVA } from "@/lib/vaalit/data";
import { bannerinMaara, mahtuuKahdelleRiville, VISOJA } from "./bannerinNimi";
import henkilorajaus from "./henkilorajaus.json";

export type BannerinVisa = { id: string; nimi: string; href: string; kuva: string; pos?: string; sovitus?: "contain"; osio: string };
export type Kokoelmabanneri = { kokoelma: string; nimi: string; href: string; vari: string; teksti: string; nappi: string; visat: BannerinVisa[] };

/* ── Kokoelmat ── `{n}` = sama visamäärä kuin Kokoelmat-sivulla. teksti null = koukku kokoelman omasta asetuksesta (Juhlat: kauden koukku). */
const KOKOELMAT: Record<string, { asetus: AsetusTaiPaivasta; teksti: string | null; nappi: string }> = {
  kaupungit: { asetus: KAUPUNGIT3, teksti: "{n} kaupunkia ja hiihtokeskusta. Kuinka hyvin tunnet omasi?", nappi: "Etsi oma kaupunkisi" },
  matkakohteet: { asetus: MAANTIETO3, teksti: "{n} visaa vuorista, saarista ja suurkaupungeista. Missä on maailman kylmin kolkka?", nappi: "Kaikki maantietovisat" },
  luonto: { asetus: luonto3, teksti: "{n} visaa linnuista, eläimistä ja metsistä. Mitä tiedät saimaannorpasta?", nappi: "Kaikki luontovisat" },
  historia: { asetus: HISTORIA3, teksti: "{n} visaa esihistoriasta 1980-luvulle. Mitä koulusta jäi mieleen?", nappi: "Kaikki historiavisat" },
  musiikki: { asetus: MUSIIKKI3, teksti: "{n} visaa artisteista ja bändeistä. Kenen biisit osaat ulkoa?", nappi: "Kaikki musiikkivisat" },
  elokuvat: { asetus: ELOKUVAT3, teksti: "{n} visaa kotimaisista klassikoista Hollywoodiin. Minkä elokuvan osaat ulkoa?", nappi: "Kaikki elokuvavisat" },
  tv: { asetus: TV3, teksti: "{n} visaa sarjoista ja ohjelmista. Minkä niistä olet katsonut kahdesti?", nappi: "Kaikki tv-visat" },
  "tunnetut-henkilot": { asetus: tahdet3, teksti: "{n} visaa tunnetuista ihmisistä. Kenen tarinan tiedät parhaiten?", nappi: "Etsi suosikkisi" },
  nostalgia: { asetus: NOSTALGIA3, teksti: "{n} visaa ajasta ennen älypuhelimia. Mitä muistat lapsuudestasi?", nappi: "Kaikki nostalgiavisat" },
  kulttuuri: { asetus: KULTTUURI3, teksti: "{n} visaa kirjoista, taiteesta ja designista. Tunnetko suomalaiset klassikot?", nappi: "Kaikki kulttuurivisat" },
  tiede: { asetus: TIEDE3, teksti: "{n} visaa ihmiskehosta avaruuteen. Mitä tiedät omista aivoistasi?", nappi: "Kaikki tiedevisat" },
  jaakiekko: { asetus: JAAKIEKKO3, teksti: "{n} visaa Leijonista, Liigasta ja NHL:stä. Kuinka hyvin tunnet oman seurasi?", nappi: "Kaikki jääkiekkovisat" },
  jalkapallo: { asetus: JALKAPALLO3, teksti: "{n} visaa maajoukkueista ja suurseuroista. Kuinka hyvin tunnet suosikkisi?", nappi: "Kaikki jalkapallovisat" },
  urheilu: { asetus: URHEILU3, teksti: "{n} visaa hiihdosta dartsiin. Mikä on sinun lajisi?", nappi: "Kaikki urheiluvisat" },
  vaalit: { asetus: VAALIT3, teksti: "{n} visaa eduskunnasta, hallituksista ja presidenteistä. Tiedätkö, miten Suomi äänestää?", nappi: "Kaikki vaalivisat" },
  euroviisut: { asetus: euroviisut3, teksti: "{n} visaa viisujen tähdistä ja historiasta. Muistatko Suomen parhaat hetket?", nappi: "Kaikki viisuvisat" },
  juhlat: { asetus: juhlat3, teksti: null, nappi: "Kaikki juhlavisat" },
};
export const BANNERIKOKOELMAT = Object.keys(KOKOELMAT);

/* ── Hubit ── `kierto` vaihtuu päivittäin tässä järjestyksessä, `ajankohtaiset` vain ikkunassaan. `alku` siirtää kiertoa niin, ettei sama
   kokoelma ole samana päivänä kahdessa hubissa. */
type Hubi = { kierto: string[]; ajankohtaiset: string[]; alku: number };
export const HUBIEN_KOKOELMAT: Record<PerheAvain, Hubi> = {
  karttapelit: { kierto: ["kaupungit", "matkakohteet", "luonto", "historia"], ajankohtaiset: ["vaalit"], alku: 0 },
  tietopelit: { kierto: ["musiikki", "historia", "jaakiekko", "kulttuuri", "tunnetut-henkilot"], ajankohtaiset: ["vaalit", "euroviisut", "juhlat"], alku: 1 },
  alypelit: { kierto: ["tv", "elokuvat", "nostalgia", "tiede"], ajankohtaiset: ["juhlat"], alku: 0 },
  "kuva-ja-aanivisat": { kierto: ["luonto", "musiikki", "elokuvat", "kulttuuri", "tunnetut-henkilot"], ajankohtaiset: ["euroviisut"], alku: 3 },
  porukalle: { kierto: ["nostalgia", "tv", "jalkapallo", "urheilu"], ajankohtaiset: ["euroviisut", "juhlat"], alku: 0 },
};
/** Kuvavisoilla on oma hubi. */
const EI_BANNERIA = ["kuvavisat"];

for (const { slug } of KOKOELMA_KORTIT.filter((k) => k.avoin !== false && !EI_BANNERIA.includes(k.slug))) {
  if (!KOKOELMAT[slug] || !Object.values(HUBIEN_KOKOELMAT).some((h) => h.kierto.includes(slug) || h.ajankohtaiset.includes(slug)))
    throw new Error(`Kokoelmabanneri: kokoelma "${slug}" puuttuu tiedostosta lib/promo/kokoelmabannerit.ts (KOKOELMAT ja HUBIEN_KOKOELMAT).`);
}

/* ── Ajankohtaiset: päivät lasketaan kokoelmien omista tiedoista ── */
const PAIVA = 864e5;
const ikkunassa = (iso: string, { y, m, d }: { y: number; m: number; d: number }, ennen: number, jalkeen: number) => {
  const ero = Math.round((Date.UTC(y, m - 1, d) - Date.parse(`${iso}T00:00:00Z`)) / PAIVA);
  return ero <= ennen && -ero <= jalkeen;
};
const IKKUNAT: Record<string, (iso: string) => boolean> = {
  vaalit: (iso) => ikkunassa(iso, VAALIPAIVA, 60, 7),
  euroviisut: (iso) => EUROVIISU_LASKURIT.some((l) => ikkunassa(iso, l.pvm, 14, 1)),
  juhlat: (iso) => juhlakausi(iso) !== null,
};
export const onAjankohtainen = (slug: string, iso: string) => IKKUNAT[slug]?.(iso) ?? false;

/** Hubin kokoelmat tälle päivälle: ensimmäinen näytetään, seuraavat ovat varalla. Ajankohtainen on vuorossa joka toinen päivä ja useampi
 *  ajankohtainen vuorotellen. `ohita` = kokoelma, joka on jo sivun kärjessä. */
export function paivanKokoelmat(hubi: PerheAvain, iso: string, { kasin = [], ohita }: { kasin?: string[]; ohita?: string | null } = {}): string[] {
  const { kierto: kaikki, ajankohtaiset, alku } = HUBIEN_KOKOELMAT[hubi];
  const pv = paivaIndeksi(iso);
  /* Ajankohtaisen päivä on puolessa hubeista parillinen ja puolessa pariton: se näkyy joka päivä jossakin hubissa. */
  const pari = pv + Object.keys(HUBIEN_KOKOELMAT).indexOf(hubi);
  const nyt = [...new Set([...ajankohtaiset.filter((s) => onAjankohtainen(s, iso)), ...kasin.filter((s) => kaikki.includes(s) || ajankohtaiset.includes(s))])].filter((s) => s !== ohita);
  const kierto = kaikki.filter((s) => s !== ohita && !nyt.includes(s));
  /* Kun joka toinen päivä on ajankohtaisen, kierto etenee joka toinen päivä: muuten puolet listasta jäisi näyttämättä. */
  const vuoro = nyt.length ? Math.floor(pari / 2) : pv;
  const jono = kierto.map((_, i) => kierto[(vuoro + alku + i) % kierto.length]);
  return nyt.length && pari % 2 === 0 ? [nyt[vuoro % nyt.length], ...jono] : jono;
}

/* ── Päivän visat ── */
const SUOSITUIMMAT = 24, OSIOITA = 3;
/** Juhlissa meneillään olevan juhlan visoja enintään näin monta, loput muista juhlista. */
const KAUDEN_VISOJA = 6;
type Ehdokas = BannerinVisa & { playCount: number };

const osioittain = (visat: Ehdokas[]) => [...new Set(visat.map((v) => v.osio))].map((osio) => visat.filter((v) => v.osio === osio));
const ilmanToistoa = <T extends RunkoVisa>(visat: T[]) => visat.filter((v, i) => visat.findIndex((x) => x.id === v.id || x.kuva === v.kuva || lyhennettyNimi(x.nimi) === lyhennettyNimi(v.nimi)) === i);
const kierra = <T,>(lista: T[], n: number) => lista.map((_, i) => lista[(n + i) % lista.length]);

/** Kahdeksan visaa suosituimmista, vähintään kolmesta osiosta, jos kokoelmassa on niin monta. Vaihtuu päivittäin, sama kaikille. */
export function valitseVisat(ehdokkaat: Ehdokas[], iso: string): Ehdokas[] {
  const suosio = ehdokkaat.map((v, i) => ({ v, i })).sort((a, b) => b.v.playCount - a.v.playCount || a.i - b.i).map((x) => x.v);
  const joukko = suosio.slice(0, SUOSITUIMMAT);
  for (const [v] of osioittain(suosio)) if (new Set(joukko.map((x) => x.osio)).size < OSIOITA && !joukko.some((x) => x.osio === v.osio)) joukko.push(v);
  /* Osiot tasaisesti koko joukkoon, jolloin peräkkäiset kahdeksan tulevat useasta osiosta. */
  const tasan = osioittain(joukko).flatMap((o, n) => o.map((v, i) => ({ v, paikka: (i + .5) / o.length + n / 1e4 }))).sort((a, b) => a.paikka - b.paikka).map((x) => x.v);
  const askel = tasan.length % 7 === 0 ? 5 : 7;
  const jono = kierra(tasan, (paivaIndeksi(iso) * askel) % Math.max(1, tasan.length));
  const valitut = jono.slice(0, VISOJA);
  for (const v of jono.slice(VISOJA)) {
    const osiot = osioittain(valitut);
    if (osiot.length >= OSIOITA) break;
    if (!osiot.some(([x]) => x.osio === v.osio)) valitut[valitut.indexOf(osiot.sort((a, b) => b.length - a.length)[0].at(-1)!)] = v;
  }
  return valitut;
}

/** Juhlat: lähestyvän juhlan visat ensin, sitten muista juhlista yksi kerrallaan kalenterin järjestyksessä. */
export function valitseJuhlavisat(ehdokkaat: Ehdokas[], iso: string): Ehdokas[] {
  const kausi = juhlakausi(iso)?.juhla;
  const oma = ehdokkaat.filter((v) => v.osio === kausi);
  const kauden = kierra(oma, paivaIndeksi(iso) % Math.max(1, oma.length)).slice(0, KAUDEN_VISOJA);
  const muut = osioittain(ehdokkaat.filter((v) => v.osio !== kausi && v.osio !== YMPARI_VUODEN));
  const jono: Ehdokas[] = [];
  for (let i = 0; muut.some((o) => o[i]); i++) jono.push(...muut.flatMap((o) => o[i] ?? []));
  return [...kauden, ...jono, ...ehdokkaat.filter((v) => v.osio === YMPARI_VUODEN)].slice(0, VISOJA);
}

const onKymppi = (slug: string, oma: unknown) => slug === oma || slug.endsWith("-sekavisa");

type Visatieto = { suosio: number; kaudella: boolean };
function ehdokkaat(runko: RunkoData, oma: unknown, julkaistut: Map<string, Visatieto>): (RunkoVisa & { kuva: string; osio: string })[] {
  /* Vaalit: vain varsinaiset vaalivisat, ei henkilöosioita (Heikki 1.1.2027). */
  return ilmanToistoa(runko.osiot.filter((o) => !o.slug.startsWith("kasvot-")).flatMap((o) => [...(o.b ? [o.b] : []), ...o.kortit]
    .flatMap((v) => (v.kuva && !v.lapsille && !v.soon && julkaistut.get(v.id)?.kaudella && !onKymppi(v.slug, oma) && mahtuuKahdelleRiville(lyhennettyNimi(v.nimi)) ? [{ ...v, kuva: v.kuva, osio: o.slug }] : []))));
}

/** Henkilökuvan kohdistus niin, että kasvot näkyvät 16:10-kortissa (scripts/henkilorajaus.py). Muut kuvat omalla kohdistuksellaan. */
const kohdistus = (kuva: string, pos?: string) => {
  const y = (henkilorajaus as Record<string, number>)[/^\/20\/henkilot\/(.+)\.\w+$/.exec(kuva)?.[1] ?? ""];
  return y === undefined ? pos : `50% ${y}%`;
};

/** Julkaistut visat. Luonnokset eivät ole mukana edes esikatselussa. Luonnoskokoelmien suosio tulee täältä, koska haeRunkoData
 *  ei tiedä sitä esikatselussa: esikatselu valitsee samat visat kuin tuotanto. */
async function julkaistutVisat(iso: string): Promise<Map<string, Visatieto>> {
  const sb = getSupabaseListat(), nyt = nykyinenKausi(new Date(`${iso}T12:00:00Z`));
  if (!sb) return new Map();
  const sivut = await Promise.all([0, 1, 2].map((n) => sb.from("quiz_cards" as never).select("id, kausi, suosio_90pv").order("id").range(n * 1000, n * 1000 + 999)));
  const rivit = sivut.flatMap((s) => { if (s.error) throw s.error; return s.data as unknown as { id: string; kausi: string | null; suosio_90pv: number | null }[]; });
  return new Map(rivit.map((r) => [r.id, { suosio: r.suosio_90pv ?? 0, kaudella: !r.kausi || r.kausi === "ympari_vuoden" || r.kausi === nyt }]));
}

/** Kokoelman tekstit ja kaikki banneriin sopivat visat, kerran vuorokaudessa. */
type Pohja = Omit<Kokoelmabanneri, "visat"> & { ehdokkaat: Ehdokas[] };
const pohja = (slug: string, iso: string): Promise<Pohja | null> => kerranPaivassa(["kokoelmabanneri-v4", slug, iso], async () => {
  const k = KOKOELMAT[slug], rekisteri = kokoelmaKortti(slug);
  if (!k || !rekisteri) return null;
  const a = typeof k.asetus === "function" ? await k.asetus(iso) : k.asetus;
  if (!a) return null;
  const [runko, kortit, julkaistut, maara] = await Promise.all([
    Promise.resolve(a.kohteet?.()).then((kohteet) => haeRunkoData(a.kokoelma, kohteet)), a.kortit?.(), julkaistutVisat(iso),
    slug === "euroviisut" ? euroviisutTila().then((t) => t.maara) : getCounts().then((c) => c[slug]),
  ]);
  if (!runko || (k.teksti && !maara)) return null;
  /* Juhlissa avausvisa on kauden oma visa, ei kymppi. */
  const sopivat = ehdokkaat(runko, slug === "juhlat" ? null : a.sisaanheitto, julkaistut);
  return {
    kokoelma: slug, nimi: a.kokoelma.nimi, href: rekisteri.href, vari: a.aksentti, teksti: k.teksti?.replace("{n}", String(maara)) ?? a.koukku, nappi: k.nappi,
    ehdokkaat: sopivat.map((v) => {
      const kortti = kortit?.get(v.id);
      return { id: v.id, nimi: kortti?.nimi ?? lyhennettyNimi(v.nimi), href: kortti?.href ?? v.href, kuva: pieniKuva(v.kuva), pos: kohdistus(v.kuva, v.kuvaPos), sovitus: v.kuvaSovitus, osio: v.osio, playCount: a.kokoelma.luonnoksetEsikatselussa ? julkaistut.get(v.id)?.suosio ?? 0 : v.playCount };
    }),
  };
});

const paivanValinta = (slug: string) => (slug === "juhlat" ? valitseJuhlavisat : valitseVisat);
const banneriksi = ({ ehdokkaat: _, ...tekstit }: Pohja, visat: Ehdokas[]): Kokoelmabanneri => ({ ...tekstit, visat: visat.map(({ playCount: __, ...v }) => v) });

/** Kokoelman banneri tälle päivälle. null = kokoelmassa on alle neljä sopivaa visaa tai data puuttuu. */
export async function kokoelmabanneri(slug: string, iso: string): Promise<Kokoelmabanneri | null> {
  const p = await pohja(slug, iso);
  const visat = p ? paivanValinta(slug)(p.ehdokkaat, iso) : [], maara = bannerinMaara(visat.length);
  return p && maara ? banneriksi(p, visat.slice(0, maara)) : null;
}

/* ── Tietovisan ja pelin tulos (Heikki 1.1.2027) ── */
/** Ehdokkaita selaimelle, joka valitsee kahdeksan pelaamatonta: kolme päivän valintaa riittää paljon pelanneellekin. */
const EHDOKKAITA = 24;
/** Euroviisuvisat ovat kannassa musiikkia. Artistien visat kuuluvat artistin omaan kokoelmaan. */
const EUROVIISUTAGIT = ["euroviisut-historia", "euroviisut-suomi-umk"];
type Tulosvisa = Parameters<typeof visanKoti>[0] & { id: string; /** Visan henkilö on muusikko (lib/henkiloRyhmat.ts). */ muusikko?: boolean };

/** Visan kokoelma: banneri ja Kokeile heti -pelien aihe. Artistin ja yhtyeen visalla aina Musiikki, vaikka kotikokoelma olisi
 *  Nostalgia tai Tähdet ja legendat (Heikki 1.1.2027). null = visalla ei ole kokoelmaa. */
export function visanBannerikokoelma(v: Tulosvisa): string | null {
  if (v.muusikko) return "musiikki";
  if (v.slug === "euroviisujen-sekavisa" || (v.collection === "musiikki" && v.section_tags?.some((t) => EUROVIISUTAGIT.includes(t)))) return "euroviisut";
  if (v.collection === "musiikki") return "musiikki";
  const { key } = visanKoti(v);
  return KOKOELMAT[key] ? key : null;
}

/** Ensimmäinen kokoelma, josta saadaan banneri, ja sen ehdokkaat: ensin suosittelun visat (`jarjestys` = quizzes.id), loput bannerin omalla
 *  valinnalla. */
async function ehdokasbanneri(kokoelmat: string[], jarjestys: string[], pois: Set<string>, iso: string): Promise<Kokoelmabanneri | null> {
  for (const slug of kokoelmat) {
    const p = await pohja(slug, iso);
    if (!p) continue;
    let muut = p.ehdokkaat.filter((v) => !pois.has(v.id));
    const visat = jarjestys.flatMap((id) => muut.find((v) => v.id === id) ?? []);
    for (;;) {
      muut = muut.filter((v) => !visat.includes(v));
      if (!muut.length || visat.length >= EHDOKKAITA) break;
      visat.push(...paivanValinta(slug)(muut, iso));
    }
    if (bannerinMaara(visat.length)) return banneriksi(p, visat.slice(0, EHDOKKAITA));
  }
  return null;
}
const hubinPaivanKokoelmat = async (hubi: PerheAvain, iso: string) => paivanKokoelmat(hubi, iso, { kasin: await kasinnostot(iso) });

/** Tietovisa: visan oma kokoelma. Visalla ilman kokoelmaa on Tietopelit-hubin päivän kokoelma. */
export async function tuloksenBanneri(visa: Tulosvisa, moottori: string[], iso = helsinginPaiva().iso): Promise<Kokoelmabanneri | null> {
  const koti = visanBannerikokoelma(visa);
  return ehdokasbanneri(koti ? [koti] : await hubinPaivanKokoelmat("tietopelit", iso), moottori, new Set([visa.id]), iso);
}

/** Peli: aiheen kokoelma tai ilman aihetta pelin oman hubin päivän kokoelma. `pois` = visat, joita pelin jälkeen ei näytetä (muut seurat). */
export async function pelinBanneri({ kokoelmat, hubi, jarjestys, pois }: { kokoelmat: string[]; hubi: PerheAvain; jarjestys: string[]; pois: Set<string> }, iso: string): Promise<Kokoelmabanneri | null> {
  return ehdokasbanneri(kokoelmat.length ? kokoelmat : await hubinPaivanKokoelmat(hubi, iso), jarjestys, pois, iso);
}

/** Esikatselun parametrit ?kokoelma=<slug> ja ?pvm=YYYY-MM-DD. Koskevat vain banneria; tuotannossa sivu ei anna niitä. */
export type BannerinParametrit = { kokoelma?: string | string[]; pvm?: string | string[] };
export const bannerinPaiva = ({ pvm }: BannerinParametrit): string => (typeof pvm === "string" && /^\d{4}-\d{2}-\d{2}$/.test(pvm) && !Number.isNaN(Date.parse(pvm)) ? pvm : helsinginPaiva().iso);

/** Hubin banneri: päivän kokoelma, tai listan seuraava, jos visoja on liian vähän. */
export async function hubinKokoelmabanneri(hubi: PerheAvain, parametrit: BannerinParametrit = {}, ohita?: string | null): Promise<Kokoelmabanneri | null> {
  const iso = bannerinPaiva(parametrit);
  const { kokoelma } = parametrit;
  const jono = typeof kokoelma === "string" && KOKOELMAT[kokoelma] ? [kokoelma] : paivanKokoelmat(hubi, iso, { kasin: await kasinnostot(iso), ohita });
  for (const slug of jono) {
    const b = await kokoelmabanneri(slug, iso);
    if (b) return b;
  }
  return null;
}
