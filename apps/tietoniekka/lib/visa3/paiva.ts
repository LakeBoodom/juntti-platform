// VISASIVU 3 — päivän tieto jaettuun lohkoon: Ajankohtaista nyt, Tietoniekka suosittelee ja tuloksen Kokeile heti. Sama kaikille
// kävijöille. Selain hakee tämän yhdestä kevyestä osoitteesta (app/api/visasivu/paiva), koska visasivun oma
// välimuistiversio voi olla eiliseltä.
import { helsinginPaiva } from "@/lib/aika";
import { KK_NIMI } from "@/lib/kelikamera/kelikamera";
import { kelikameraNosto } from "@/lib/kelikamera/data";
import { muotoileSankari, type SankariRivi } from "@/lib/paivanSankari";
import { kerranPaivassa } from "@/lib/paivavalimuisti";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import { SN_NIMI } from "@/lib/saaniekka/nimet";
import { getSupabase, SITE_SLUG } from "@/lib/supabase";
import { kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { haePaivanVisaHeti } from "@/lib/visa2/data";
import { haeAjankohtaista } from "@/lib/kokoelmat/runko3/data";
import { juhlat3 } from "@/lib/kokoelmat/runko3/juhlat";
import { KULTTUURI3 } from "@/lib/kokoelmat/runko3/kulttuuri";
import { MUSIIKKI3 } from "@/lib/kokoelmat/runko3/musiikki";
import { sopivat } from "@/lib/kokoelmat/runko3/promot";
import { URHEILU3 } from "@/lib/kokoelmat/runko3/urheilu";
import { omaPromo } from "@/lib/promo/data";
import { kokeileHeti } from "@/lib/promo/kokeile";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { voimassaolevat } from "@/lib/suositukset/suosittelee";
import { paivanKumpi } from "./pelit";
import { lataaVisat } from "./samasta";
import type { Paiva3, Paivarivi3, Suosittelu3 } from "./tyypit";

const VKP = ["SU", "MA", "TI", "KE", "TO", "PE", "LA"];
const PAIVA_MS = 86_400_000;

/** Päivän Kumpi?-teemat: tutuimmat aiheet vuorotellen. */
const KUMPI_KIERTO = ["liiga-seurat", "musiikki", "maailma", "tunnetut-suomalaiset", "suomi", "elokuvat", "luonto", "tv-sarjat", "suomalaiset-yritykset", "f1"];

async function sankari(iso: string): Promise<Paiva3["sankari"]> {
  return kerranPaivassa(["visa3-sankari-v2", iso], async () => {
    const sb = getSupabase();
    const { data: site } = (await sb?.from("sites").select("id").eq("slug", SITE_SLUG).maybeSingle()) ?? { data: null };
    if (!sb || !site) return null;
    const { data } = await sb.rpc("paivan_sankari" as never, { p_site: (site as { id: string }).id, p_date: iso } as never);
    const rivi = ((data ?? []) as SankariRivi[])[0];
    if (!rivi) return null;
    const s = muotoileSankari(rivi);
    return s.tapaus === "muisto"
      ? { nimi: "Muistopäivä", teksti: `${s.nimi}, ${s.ika} vuotta syntymästä`, href: s.playHref, quizId: s.quizId, kuva: s.kuva, kuvaPos: s.kuvaPos }
      : { nimi: "Synttärit", teksti: `${s.nimi} täyttää ${s.ika}`, href: s.playHref, quizId: s.quizId, kuva: s.kuva, kuvaPos: s.kuvaPos };
  });
}

async function kumpi(iso: string, vuoro: number): Promise<Pelipromo | null> {
  for (let n = 0; n < 3; n++) {
    const p = await paivanKumpi(KUMPI_KIERTO[(vuoro + n) % KUMPI_KIERTO.length], iso);
    if (p) return p;
  }
  return null;
}

/** Lähtölaskenta on ajankohtainen kaksi viikkoa ennen päivää. */
const LASKENTA_PV = 14;

/** Tapahtuman kuva: visan korttikuva, muuten sen kokoelman kortti, josta rivi tulee. */
async function rivinKuva(href: string, kokoelma?: string): Promise<Pick<Paivarivi3, "kuva" | "kuvaPos">> {
  const [, laji, slug] = href.split(/[?#]/)[0].split("/");
  const visa = laji === "visa" ? (await lataaVisat()).find((v) => v.slug === slug || v.custom_slug === slug) : null;
  const omaKuva = visa ? visanKorttikuva(visa) : null;
  if (omaKuva?.kuva) return omaKuva;
  const k = kokoelmaKortti((laji === "kokoelma" ? slug : kokoelma) ?? "");
  return { kuva: k?.img ?? null, kuvaPos: k?.pos };
}

/** Samat tapahtumat kuin kokoelmasivujen Ajankohtaista nyt -osioissa. Uusi tapahtuma lisätään kokoelman asetukseen. */
const tapahtumat = async (iso: string): Promise<Paivarivi3[]> =>
  (await kerranPaivassa(["visa3-tapahtumat-v3", iso], async () => {
    const asetukset = [await juhlat3(iso), MUSIIKKI3, URHEILU3, KULTTUURI3];
    const lahteet = asetukset.flatMap((a) => a?.ajankohtaista ?? []);
    const kokoelma = (href: string) => asetukset.find((a) => JSON.stringify(a?.ajankohtaista ?? null).includes(`"${href}"`))?.kokoelma.slug;
    const raja = Date.parse(`${iso}T00:00:00Z`) + LASKENTA_PV * PAIVA_MS;
    const rivit = await haeAjankohtaista({
      kokoelma: { slug: "visasivu" },
      ajankohtaista: {
        juhlapaivat: lahteet.flatMap((a) => a.juhlapaivat ?? []),
        laskennat: lahteet.flatMap((a) => a.laskennat ?? []).filter((l) => Date.parse(`${l.pvm}T00:00:00Z`) <= raja).sort((x, y) => x.pvm.localeCompare(y.pvm)),
        kaudet: lahteet.flatMap((a) => a.kaudet ?? []),
      },
    }, iso);
    /* Käynnissä oleva ennen tulevaa. */
    return Promise.all([...rivit.filter((r) => r.luku == null), ...rivit.filter((r) => r.luku != null)].map(async (r) => ({ nimi: r.luku != null ? `${r.luku} ${r.merkki}` : r.merkki, teksti: r.teksti, href: r.href, ...(await rivinKuva(r.href, kokoelma(r.href))) })));
  })) ?? [];

/** Toimituksen lista pelipromoina. Peli, josta ei saada dataa tai joka ei ole nyt auki, jää pois. */
async function suosittelut(iso: string, pv: number): Promise<Suosittelu3[]> {
  const nostot = await Promise.all(voimassaolevat(iso).map(async ({ kohde, aihe }): Promise<Suosittelu3[]> => {
    const [oma] = kohde === "kumpi" ? [] : sopivat({ promot: [kohde], tuplaPromo: aihe, pelit: { otsikko: "" } });
    const promo = await (kohde === "kumpi" ? kumpi(iso, Math.floor(pv / 3)) : oma ? omaPromo(oma, { saaniekka: null, kelikamera: null }, iso) : null)?.catch(() => null);
    return promo ? [{ kohde, promo }] : [];
  }));
  return nostot.flat();
}

/** Tietovisan ja pelin tuloksen Kokeile heti saman aiheen pelien jälkeen: Aikamatka ja etusivun kierto. Tupla tai kuitti ei ole täytteenä (Heikki 1.1.2027). */
export async function kokeiltavatPelit(iso: string): Promise<Pelipromo[]> {
  const [oma] = sopivat({ promot: ["aikamatka"], pelit: { otsikko: "" } });
  const [aikamatka, kierto] = await Promise.all([oma && omaPromo(oma, { saaniekka: null, kelikamera: null }, iso), kokeileHeti(iso, [], "tulos").catch(() => [])]);
  return [...(aikamatka ? [aikamatka] : []), ...kierto];
}

/** Montako riviä Ajankohtaista nyt -osioon tulee puhelimessa: päivän visa, Sääniekka, Kelikamera, synttärit ja enintään kaksi
 *  tapahtumaa. Samat vuorokauden välimuistit kuin haePaiva3:ssa. Arvio korkeuden varaamiseen, ei sisältöä. */
export async function tanaanRiveja(visaId: string, onPaivanVisa: boolean, iso = helsinginPaiva().iso): Promise<number> {
  const [synttari, tapaht] = await Promise.all([sankari(iso).catch(() => null), tapahtumat(iso).catch(() => [])]);
  return 2 + Number(!onPaivanVisa) + Number(!!synttari && synttari.quizId !== visaId) + Math.min(2, tapaht.length);
}

export async function haePaiva3(iso = helsinginPaiva().iso): Promise<Paiva3> {
  const pv = Math.round(Date.parse(`${iso}T00:00:00Z`) / PAIVA_MS);
  const [, kk, p] = iso.split("-").map(Number);
  const ei = () => null;
  const [visa, saa, synttari, keli, tapaht, suosittelee, kokeiltavat] = await Promise.all([
    haePaivanVisaHeti().catch(ei),
    saaniekkaNosto().catch(ei),
    sankari(iso),
    kelikameraNosto(iso, false, true).catch(ei),
    tapahtumat(iso).catch(() => []),
    suosittelut(iso, pv),
    kokeiltavatPelit(iso).catch(() => []),
  ]);
  return {
    iso,
    pvm: `${VKP[new Date(pv * PAIVA_MS).getUTCDay()]} ${p}.${kk}.`,
    visa: visa && { nimi: "Päivän visa", teksti: visa.koukku ?? visa.nimi, href: visa.href, quizId: visa.quizId, kuva: visa.kuva, kuvaPos: visa.kuvaPos },
    saa: saa && {
      nimi: `${saa.slotti === "ilta" ? "Illan" : "Aamun"} ${SN_NIMI}`, href: saa.href, tunnus: saa.tunnus, kortti: saa,
      teksti: saa.uutinen ? `${saa.uutinen.alku} ${saa.uutinen.lukema}. Missä?` : "Missä päin Suomea oli kylmintä?",
    },
    sankari: synttari,
    kelikamera: keli && { nimi: KK_NIMI, teksti: "Tunnistatko, missä ollaan?", href: keli.href, kortti: keli },
    tapahtumat: tapaht,
    suosittelee,
    kokeile: kokeiltavat,
  };
}
