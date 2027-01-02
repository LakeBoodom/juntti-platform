// SEURAAVA PELI — Karttapelien tehtävät, vain palvelimella. Uusi kierros samoilla asetuksilla: arvonta sivun omasta aineistosta.
import { JK_OLETUSTASO, JK_SIVU, JK_TASOT, jkTaso } from "@/lib/junankuljettaja";
import { valintaSiemenesta, vuoro } from "@/lib/junankuljettaja/vuoro";
import { uusiReittiSiemen, type KlKunta, type KlReitti } from "@/lib/kuntaliitos";
import { KL_MAAKUNNAT } from "@/lib/kuntaliitos/reitti";
import { RN_MAANOSAT } from "@/lib/rajanaapurit/reitti";
import { USA_ALUEET } from "@/lib/rajanaapurit/osavaltiot";
import { KA_ALKU, KA_MAX, KA_SIVU, kartanlukijaKuva, luku } from "@/lib/kartanlukija/kartanlukija";
import { kierrosLinkki, KK_ALKUPISTEET, KK_SIVU, type KkArkistoPaiva } from "@/lib/kelikamera/kelikamera";
import { kelikameraArkisto } from "@/lib/kelikamera/data";
import { perheenPelit } from "@/lib/peliperheet";
import { haasteenAlueet, REITTIPELIT, uusiReittihaaste, type ReittipeliAvain } from "@/lib/reittipeli/kuvat";
import { asemanNimi, kysymys, lyhytPvm, siirra, slottiNimi, SN_SIVU, tunnus, type Kierros as SaaKierros } from "@/lib/saaniekka/saa";
import { saaniekkaKierrokset } from "@/lib/saaniekka/data";
import { uusiKetjuSiemen, VPK_SIVU, type VpkKierros } from "@/lib/vaalipiiriketju";
import { harjoitusKierros, paivanKierros } from "@/lib/vaalipiiriketju/data";
import { euroviisuKierros, maaKierros } from "@/lib/vihjepeli/data";
import { EV_SIVU } from "@/lib/vihjepeli/euroviisumaa";
import { MM_KOTI, MM_MAANOSAT, MM_SIVU, uusiSiemen, type MaaKierros } from "@/lib/vihjepeli/mikamaa";
import { ARVAUKSIA } from "@/lib/vihjepeli/tyypit";
import type { Kierros } from "./data";
import type { Muisti } from "./tietopelit";
import type { Ehdokas, Pala, Ryhma, Savy, Tehtava } from "./tyypit";

const KARTTAPELIT = { href: MM_KOTI.href, teksti: "Kaikki karttapelit" };

const maaEhdokas = (k: MaaKierros | null, avain: string, nimi: string, href: string): Ehdokas | null => k && {
  avain, nimi, href, merkki: "Vihje 1/5", laskuri: `Yritys 1/${ARVAUKSIA}`,
  tehtava: { laji: "arvaus", lista: "maat", vihje: k.vihjeet[0], lokerot: ["Vihje 2", "Vihje 3", "Ääriviivat", "Vihje 5"], kentta: "Kirjoita maa", nappi: "Arvaa" },
};

/** Koko maailma ja maanosat. Juuri pelattu alue on auki. */
export async function mikaMaaRyhma(iso: string, { maanosa, ei }: Kierros): Promise<Ryhma> {
  const alueet = [{ nimi: "Koko maailma", tunnus: null }, ...MM_MAANOSAT];
  const jono = [...alueet.filter((a) => a.tunnus === (maanosa ?? null)), ...alueet.filter((a) => a.tunnus !== (maanosa ?? null))];
  const ehdokkaat = await Promise.all(jono.map(async ({ nimi, tunnus }) => {
    const siemen = uusiSiemen(), p = new URLSearchParams({ ...(tunnus && { maanosa: tunnus }), kohde: siemen, ...(ei && { ei }) });
    const k = await maaKierros(iso, siemen, { maanosa: tunnus, ei });
    return tunnus && k?.maanosa !== tunnus ? null : maaEhdokas(k, `maa:${tunnus ?? "kaikki"}`, nimi, `${MM_SIVU}?${p}`);
  }));
  return { muoto: "mika-maa", savy: "maa", otsikko: "Seuraava maa", kaikki: KARTTAPELIT, ehdokkaat: ehdokkaat.flatMap((e) => e ?? []), ainaUusi: true };
}

export function euroviisuRyhma(iso: string, { ei }: Kierros): Ryhma {
  /* Arvonta ei tunne edellistä maata: uusi siemen, kunnes maa vaihtuu. */
  let siemen = uusiSiemen(), k = euroviisuKierros(iso, siemen);
  for (let i = 0; i < 10 && k?.oikea.id === ei; i++) { siemen = uusiSiemen(); k = euroviisuKierros(iso, siemen); }
  const e = maaEhdokas(k, "maa:euroviisut", "Euroviisut", `${EV_SIVU}?kohde=${siemen}`);
  return { muoto: "mika-maa", savy: "euroviisut", otsikko: "Seuraava euroviisumaa", kaikki: KARTTAPELIT, ehdokkaat: e ? [e] : [], ainaUusi: true };
}

const pala = (k: KlKunta): Pala => ({ nimi: k.n, kuva: k.v ? { src: k.v, koko: true } : null });
function reittiTehtava(r: KlReitti, kysymys: string): Tehtava {
  const kunta = new Map(r.ratkaisu.map((k) => [k.k, pala(k)])), p = r.alku.map((k) => kunta.get(k)!);
  return { laji: "reitti", kysymys, alku: p[0], loppu: p[p.length - 1], palat: p.slice(1, -1) };
}

const REITIT: Record<ReittipeliAvain, { kysymys: string; kaikki: string; alueet: { nimi: string; tunnus: string }[] }> = {
  kuntaliitos: { kysymys: "Järjestä välikunnat", kaikki: "Koko Suomi", alueet: KL_MAAKUNNAT },
  rajanaapurit: { kysymys: "Järjestä välimaat", kaikki: "Koko maailma", alueet: RN_MAANOSAT },
  osavaltiot: { kysymys: "Järjestä väliosavaltiot", kaikki: "Yhdysvallat", alueet: USA_ALUEET },
};

/** Uusi reitti samalta alueelta: sama arvonta ja osoite kuin napilla Arvo uusi reitti (?reitti=uusi). */
export function reittiRyhma(peli: ReittipeliAvain, alue: string | null): Ryhma {
  const g = REITTIPELIT[peli], r = REITIT[peli], nimi = r.alueet.find((a) => a.tunnus === alue)?.nimi ?? null;
  const t = uusiReittihaaste(peli, alue), ids = t && haasteenAlueet(peli, t), reitti = ids && g.alueista(ids, t, g.ryhma(alue));
  const ehdokas: Ehdokas | null = reitti ? {
    avain: `kartta:${peli}`, nimi: nimi ?? r.kaikki, href: `${g.sivu}?${nimi && g.param ? `${g.param}=${alue}&` : ""}reitti=${t}`, merkki: nimi ?? r.kaikki,
    tehtava: reittiTehtava(reitti, r.kysymys),
  } : null;
  return { muoto: peli, savy: "reitti", otsikko: "Seuraava reitti", kaikki: KARTTAPELIT, ehdokkaat: ehdokas ? [ehdokas] : [], ainaUusi: true };
}

/** Uusi vuoro joka tasolta, pelattu taso auki. */
export function junaRyhma(taso: string | null): Ryhma {
  const oma = jkTaso(taso) ?? JK_OLETUSTASO;
  const ehdokkaat = [...JK_TASOT].sort((a, b) => Number(b.taso === oma) - Number(a.taso === oma)).map((t): Ehdokas => {
    const v = vuoro(valintaSiemenesta(uusiReittiSiemen(), t.taso));
    return { avain: `juna:${t.taso}`, nimi: t.nimi, href: `${JK_SIVU}?taso=${t.taso}&reitti=${v.siemen}`, merkki: t.nimi, tehtava: reittiTehtava(v.reitti, "Järjestä väliasemat") };
  });
  return { muoto: "junankuljettaja", savy: "juna", otsikko: "Seuraava vuoro", kaikki: KARTTAPELIT, ehdokkaat, ainaUusi: true };
}

function vaaliEhdokas(k: VpkKierros | null, avain: string, nimi: string, href: string): Ehdokas | null {
  if (!k) return null;
  const piiri = (id: string) => k.vaalipiirit.find((v) => v.id === id)?.nimi, e = new Map(k.reitti.map((x) => [x.id, x]));
  const [alku, loppu] = [k.reitti[0], k.reitti[k.reitti.length - 1]].map((x): Pala => ({ nimi: x.nimi, alla: piiri(x.vp) }));
  return { avain, nimi, href, merkki: nimi, tehtava: { laji: "reitti", kysymys: "Järjestä kuusi kansanedustajaa", alku, loppu, palat: k.pino.map((id) => ({ nimi: e.get(id)!.nimi, alla: e.get(id)!.puolue })) } };
}
export async function vaaliRyhma(iso: string): Promise<Ryhma> {
  const siemen = uusiKetjuSiemen(), e = vaaliEhdokas(await harjoitusKierros(iso, siemen), "kartta:vaalipiiriketju", "Vaalipiiriketju", `${VPK_SIVU}?ketju=${siemen}`);
  return { muoto: "vaalipiiriketju", savy: "vaalit", otsikko: "Seuraava ketju", kaikki: KARTTAPELIT, ehdokkaat: e ? [e] : [], ainaUusi: true };
}

const lukijaEhdokas = (pvm: string, nimi: string, href: string): Ehdokas => ({
  avain: `kartanlukija:${pvm}`, nimi, href, merkki: lyhytPvm(pvm), laskuri: `${luku(KA_MAX)} p`,
  tehtava: { laji: "lauta", kysymys: "Missä Mikko on?", lauta: { tyyppi: "kuva", kuva: { src: kartanlukijaKuva(pvm) } }, kehote: "Merkitse paikka kartalle" },
});
/** Uusin pelaamaton päivä. Selain muistaa kaksi viikkoa, joten tarjolla on viikko. */
export function lukijaRyhma(iso: string, ei: string | null): Ryhma {
  const paivat = Array.from({ length: 8 }, (_, i) => siirra(iso, -i)).filter((p) => p >= KA_ALKU && p !== ei);
  return {
    muoto: "kartanlukija", savy: "kartanlukija", otsikko: "Seuraavat kolme paikkaa", kaikki: KARTTAPELIT, vainPelaamattomat: true,
    ehdokkaat: paivat.map((p) => lukijaEhdokas(p, p === iso ? "Tänään" : lyhytPvm(p), p === iso ? KA_SIVU : `${KA_SIVU}?pvm=${p}`)),
  };
}

const kameraEhdokas = (k: KkArkistoPaiva, nimi: string): Ehdokas => ({
  avain: `kelikamera:${k.iso}`, nimi, href: k.uusin ? KK_SIVU : kierrosLinkki(k.iso), merkki: k.paiva, laskuri: `${luku(KK_ALKUPISTEET)} p`,
  tehtava: { laji: "arvaus", lista: "paikat", kuva: { src: k.kuva.replace("-rivi.jpg", ".jpg") }, vihje: "Missä päin Suomea ollaan?", kentta: "Kunta tai paikka", nappi: "Arvaa" },
});
export async function kameraRyhma(iso: string, ei: string | null): Promise<Ryhma> {
  const ehdokkaat = (await kelikameraArkisto(iso)).filter((k) => k.iso !== ei).map((k) => kameraEhdokas(k, k.paiva));
  return { muoto: "kelikamera", savy: "kelikamera", otsikko: "Seuraava kelikamera", kaikki: KARTTAPELIT, ehdokkaat, vainPelaamattomat: true };
}

function saaEhdokas(k: SaaKierros | undefined, nimi?: string): Ehdokas | null {
  if (!k) return null;
  const t = k.tehtavat[0], n = `${slottiNimi(k.slotti)} ${lyhytPvm(k.pvm)}`;
  return {
    avain: `saaniekka:${tunnus(k)}`, nimi: nimi ?? n, href: `${SN_SIVU}?kierros=${tunnus(k)}`, merkki: n, laskuri: "1/6",
    tehtava: { laji: "valinta", kysymys: kysymys(t), asettelu: "ruudut", vaihtoehdot: t.asemat.map((a) => ({ teksti: asemanNimi(a), arvo: a.id })) },
  };
}
export async function saaRyhma(ei: string | null): Promise<Ryhma> {
  const ehdokkaat = (await saaniekkaKierrokset()).filter((k) => tunnus(k) !== ei).flatMap((k) => saaEhdokas(k) ?? []);
  return { muoto: "saaniekka", savy: "saa", otsikko: "Seuraava kierros", kaikki: KARTTAPELIT, ehdokkaat, vainPelaamattomat: true };
}

/** Saman perheen pelaamaton peli (brief 4.2, kohta 3) hubin järjestyksessä juuri pelatusta eteenpäin, ja lopuksi aina uusi maa. */
export async function karttaperhe(peli: string, iso: string, m: Muisti): Promise<Ryhma[]> {
  const pelit = perheenPelit("karttapelit"), i = pelit.indexOf(peli);
  const nimetty = (e: Ehdokas | null | undefined, avain: string, nimi: string, savy: Savy): Ehdokas | null => e ? { ...e, avain, nimi, merkki: nimi, savy, muoto: avain.split(":")[1] } : null;
  const hae: Record<string, () => Promise<Ehdokas | null>> = {
    "mika-maa": async () => nimetty(maaEhdokas(await maaKierros(iso, null), "", "", MM_SIVU), "kartta:mika-maa", "Mikä maa?", "maa"),
    rajanaapurit: async () => nimetty(reittiRyhma("rajanaapurit", null).ehdokkaat[0], "kartta:rajanaapurit", "Rajanaapurit", "reitti"),
    kuntaliitos: async () => nimetty(reittiRyhma("kuntaliitos", null).ehdokkaat[0], "kartta:kuntaliitos", "Kuntaliitos", "reitti"),
    junankuljettaja: async () => nimetty(junaRyhma(null).ehdokkaat[0], "kartta:junankuljettaja", "Junankuljettaja", "juna"),
    vaalipiiriketju: async () => nimetty(vaaliEhdokas(await paivanKierros(iso), "", "", VPK_SIVU), "kartta:vaalipiiriketju", "Vaalipiiriketju", "vaalit"),
    kelikamera: async () => { const k = (await kelikameraArkisto(iso))[0]; return k ? { ...kameraEhdokas(k, "Kelikamera"), merkki: "Kelikamera", savy: "kelikamera", muoto: "kelikamera" } : null; },
    saaniekka: async () => { const e = saaEhdokas((await saaniekkaKierrokset())[0], "Sääniekka"); return e && { ...e, merkki: "Sääniekka", savy: "saa", muoto: "saaniekka" }; },
    kartanlukija: async () => ({ ...lukijaEhdokas(iso, "Kartanlukija", KA_SIVU), merkki: "Kartanlukija", savy: "kartanlukija", muoto: "kartanlukija" }),
  };
  const jono = [...pelit.slice(i + 1), ...pelit.slice(0, Math.max(0, i))].filter((p) => hae[p]);
  const ehdokkaat = (await Promise.all(jono.map((p) => m(`karttaperhe:${iso}:${p}`, hae[p])))).flatMap((e) => e ?? []);
  return [{ muoto: "mika-maa", savy: "maa", otsikko: "Seuraava karttapeli", kaikki: KARTTAPELIT, ehdokkaat, vainPelaamattomat: true }, await mikaMaaRyhma(iso, {})];
}
