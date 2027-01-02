// SEURAAVA PELI — Karttapelien tehtävät, vain palvelimella. Uusi kierros samoilla asetuksilla: arvonta sivun omasta aineistosta.
import { euroviisuKierros, maaKierros } from "@/lib/vihjepeli/data";
import { EV_SIVU } from "@/lib/vihjepeli/euroviisumaa";
import { MM_KOTI, MM_MAANOSAT, MM_SIVU, uusiSiemen, type MaaKierros } from "@/lib/vihjepeli/mikamaa";
import { ARVAUKSIA } from "@/lib/vihjepeli/tyypit";
import type { Kierros } from "./data";
import type { Ehdokas, Ryhma } from "./tyypit";

const KARTTAPELIT = { href: MM_KOTI.href, teksti: "Kaikki karttapelit" };

const maaEhdokas = (k: MaaKierros | null, avain: string, nimi: string, href: string): Ehdokas | null => k && {
  avain, nimi, href, merkki: "Vihje 1/5", laskuri: `Yritys 1/${ARVAUKSIA}`,
  tehtava: { laji: "arvaus", vihje: k.vihjeet[0], lokerot: ["Vihje 2", "Vihje 3", "Ääriviivat", "Vihje 5"], kentta: "Kirjoita maa", nappi: "Arvaa" },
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
