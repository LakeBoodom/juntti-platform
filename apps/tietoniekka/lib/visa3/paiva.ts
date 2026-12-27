// VISASIVU 3 — päivän tieto jaettuun lohkoon: Ajankohtaista nyt ja Tietoniekka suosittelee. Sama kaikille
// kävijöille. Selain hakee tämän yhdestä kevyestä osoitteesta (app/api/visasivu/paiva), koska visasivun oma
// välimuistiversio voi olla eiliseltä.
import { helsinginPaiva } from "@/lib/aika";
import { kerrostaloNakyvissa } from "@/lib/alypelit/pelit";
import { kierronPakat } from "@/lib/jarjesta/hub";
import { KK_NIMI } from "@/lib/kelikamera/kelikamera";
import { kelikameraNosto } from "@/lib/kelikamera/data";
import { muotoileSankari, type SankariRivi } from "@/lib/paivanSankari";
import { kerranPaivassa } from "@/lib/paivavalimuisti";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import { SN_NIMI } from "@/lib/saaniekka/nimet";
import { getSupabase, SITE_SLUG } from "@/lib/supabase";
import { maaKierros } from "@/lib/vihjepeli/data";
import { haePaivanVisaHeti } from "@/lib/visa2/data";
import { haeAjankohtaista } from "@/lib/kokoelmat/runko3/data";
import { juhlat3 } from "@/lib/kokoelmat/runko3/juhlat";
import { KULTTUURI3 } from "@/lib/kokoelmat/runko3/kulttuuri";
import { MUSIIKKI3 } from "@/lib/kokoelmat/runko3/musiikki";
import { sopivat } from "@/lib/kokoelmat/runko3/promot";
import { URHEILU3 } from "@/lib/kokoelmat/runko3/urheilu";
import { voimassaolevat } from "@/lib/suositukset/suosittelee";
import { paivanKumpi, paivanPakka } from "./pelit";
import type { Paiva3, Paivarivi3, Suosittelu3, Tietopeli3 } from "./tyypit";

const VKP = ["SU", "MA", "TI", "KE", "TO", "PE", "LA"];
const PAIVA_MS = 86_400_000;

/** Päivän Kumpi?-teemat: tutuimmat aiheet vuorotellen. */
const KUMPI_KIERTO = ["liiga-seurat", "musiikki", "maailma", "tunnetut-suomalaiset", "suomi", "elokuvat", "luonto", "tv-sarjat", "suomalaiset-yritykset", "f1"];
/** Neljän kortin rivissä sana mahtuu, kun se on enintään näin pitkä. */
const KORTIN_SANA = 14;

async function sankari(iso: string): Promise<Paiva3["sankari"]> {
  return kerranPaivassa(["visa3-sankari-v1", iso], async () => {
    const sb = getSupabase();
    const { data: site } = (await sb?.from("sites").select("id").eq("slug", SITE_SLUG).maybeSingle()) ?? { data: null };
    if (!sb || !site) return null;
    const { data } = await sb.rpc("paivan_sankari" as never, { p_site: (site as { id: string }).id, p_date: iso } as never);
    const rivi = ((data ?? []) as SankariRivi[])[0];
    if (!rivi) return null;
    const s = muotoileSankari(rivi);
    return s.tapaus === "muisto"
      ? { nimi: "Muistopäivä", teksti: `${s.nimi}, ${s.ika} vuotta syntymästä`, href: s.playHref, quizId: s.quizId }
      : { nimi: "Synttärit", teksti: `${s.nimi} täyttää ${s.ika}`, href: s.playHref, quizId: s.quizId };
  });
}

async function mikaMaa(iso: string): Promise<Tietopeli3 | null> {
  const k = await maaKierros(iso, null);
  return k && { laji: "mika-maa", nimi: "Mikä maa?", otsikko: "Tunnista maa kuudesta vihjeestä", href: "/peli/mika-maa", siluetti: k.oikea.siluetti, laatikko: k.oikea.laatikko, vihje: k.vihjeet[0] };
}

async function kumpi(iso: string, vuoro: number): Promise<Tietopeli3 | null> {
  for (let n = 0; n < 3; n++) {
    const q = await paivanKumpi(KUMPI_KIERTO[(vuoro + n) % KUMPI_KIERTO.length], iso);
    if (q) return { laji: "kumpi", nimi: "Kumpi?", otsikko: q.teema, href: q.href, kysymys: q.kysymys, vaihtoehdot: q.vaihtoehdot };
  }
  return null;
}

async function jarjesta(iso: string, vuoro: number): Promise<Tietopeli3 | null> {
  const pakat = kierronPakat();
  for (let n = 0; n < Math.min(4, pakat.length); n++) {
    const p = await paivanPakka(pakat[(vuoro + n) % pakat.length].slug, iso);
    const kortit = p?.kortit.filter((k) => k.split(/[\s-]+/).every((s) => s.length <= KORTIN_SANA)).slice(0, 4) ?? [];
    if (p && kortit.length === 4) return { laji: "jarjesta", nimi: "Järjestä", otsikko: p.otsikko, href: p.href, kortit };
  }
  return null;
}

/** Lähtölaskenta on ajankohtainen kaksi viikkoa ennen päivää. */
const LASKENTA_PV = 14;

/** Samat tapahtumat kuin kokoelmasivujen Ajankohtaista nyt -osioissa. Uusi tapahtuma lisätään kokoelman asetukseen. */
const tapahtumat = async (iso: string): Promise<Paivarivi3[]> =>
  (await kerranPaivassa(["visa3-tapahtumat-v2", iso], async () => {
    const lahteet = [await juhlat3(iso), MUSIIKKI3, URHEILU3, KULTTUURI3].flatMap((a) => a?.ajankohtaista ?? []);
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
    return [...rivit.filter((r) => r.luku == null), ...rivit.filter((r) => r.luku != null)].map((r) => ({ nimi: r.luku != null ? `${r.luku} ${r.merkki}` : r.merkki, teksti: r.teksti, href: r.href }));
  })) ?? [];

function suosittelut(iso: string, pelit: (Tietopeli3 | null)[]): Suosittelu3[] {
  return voimassaolevat(iso).flatMap(({ kohde, aihe }): Suosittelu3[] => {
    if (kohde === "kerrostalokyttaaja") return kerrostaloNakyvissa(iso) ? [{ kohde }] : [];
    if (kohde === "aikamatka" || kohde === "tupla") return sopivat({ promot: [kohde], tuplaPromo: aihe, pelit: { otsikko: "" } }).map((promo) => ({ kohde, promo }));
    const peli = pelit.find((p) => p?.laji === kohde);
    return peli ? [{ kohde, peli }] : [];
  });
}

export async function haePaiva3(iso = helsinginPaiva().iso): Promise<Paiva3> {
  const pv = Math.round(Date.parse(`${iso}T00:00:00Z`) / PAIVA_MS);
  const [, kk, p] = iso.split("-").map(Number);
  const ei = () => null;
  const [visa, saa, synttari, keli, tapaht, ...pelit] = await Promise.all([
    haePaivanVisaHeti().catch(ei),
    saaniekkaNosto().catch(ei),
    sankari(iso),
    kelikameraNosto(iso, false, true).catch(ei),
    tapahtumat(iso).catch(() => []),
    mikaMaa(iso).catch(ei),
    kumpi(iso, Math.floor(pv / 3)).catch(ei),
    jarjesta(iso, Math.floor(pv / 3)).catch(ei),
  ]);
  return {
    iso,
    pvm: `${VKP[new Date(pv * PAIVA_MS).getUTCDay()]} ${p}.${kk}.`,
    visa: visa && { nimi: "Päivän visa", teksti: visa.koukku ?? visa.nimi, href: visa.href, quizId: visa.quizId },
    saa: saa && {
      nimi: `${saa.slotti === "ilta" ? "Illan" : "Aamun"} ${SN_NIMI}`, href: saa.href, tunnus: saa.tunnus,
      teksti: saa.uutinen ? `${saa.uutinen.alku} ${saa.uutinen.lukema}. Missä?` : "Missä päin Suomea oli kylmintä?",
    },
    sankari: synttari,
    kelikamera: keli && { nimi: KK_NIMI, teksti: "Tunnistatko, missä ollaan?", href: keli.href },
    tapahtumat: tapaht,
    tietopelit: pelit.flatMap((x) => x ?? []),
    suosittelee: suosittelut(iso, pelit),
  };
}
