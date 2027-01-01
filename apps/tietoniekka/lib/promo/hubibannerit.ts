// HUBIBANNERIT (Heikki 1.1.2027), vain palvelimella: päivän hubi, sen nosto ja neljä muuta peliä. Hubi vaihtuu joka päivä ja nosto joka
// kierroksella. Tekstit ja ehdokkaat täällä, pelien nimet, kuvat, napit ja osoitteet pelien omasta datasta. Vain päivän hubin data haetaan.
// Uusi hubi = rivi TEKSTIT-tauluun ja haku HAUT-tauluun. Vastaus ei saa näkyä kuvassa, tekstissä eikä osoitteessa.
import type { ViikonKuva } from "@/components/tn20/hubi/ViikonKuvat";
import type { LaattaAvain } from "@/components/tn20/hubi/Muotolaatta";
import { pvmOsat } from "@/lib/aika";
import { hubinPelit, paivanNosto } from "@/lib/alypelit/paiva";
import { passinKoko } from "@/lib/alypelit/pelit";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import { JK_OLETUSTASO } from "@/lib/junankuljettaja";
import { paivanValinta, vuoronNimet } from "@/lib/junankuljettaja/vuoro";
import { kelikameraKierros } from "@/lib/kelikamera/data";
import { haeViikko } from "@/lib/kuvaAani";
import { ETUSIVUN_PERHEET, perheenPelit, type PerheAvain } from "@/lib/peliperheet";
import { haePorukalle } from "@/lib/porukalle";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { haeTietopelit } from "@/lib/tietopelit/hubi";
import { alypeliPromo } from "./alypelit";
import { kuvavisaPromo, type KuvavisaAvain } from "./data";
import { karttahubinKortti } from "./karttapelit";
import { ALYRIVIT } from "./tekstit";
import type { KuvaTiedot, Pelipromo, PromoKuva } from "./tyypit";

export type BannerinKuva =
  | { laji: "kuva"; kuva: KuvaTiedot; /** Junankuljettajan vuoro: lähtö ja määränpää, asemat niiden välissä kysymysmerkkeinä. */ juna?: [string, string] }
  | { laji: "tutka" }
  | { laji: "viikko"; kuvat: ViikonKuva[] }
  | { laji: "alue"; alue: PromoKuva };
export type BannerinNosto = {
  peli: string; nimi: string; tarkenne?: string; koukku: string; nappi: string; href: string; kuva: BannerinKuva;
  /** Tumman palkin väri. */
  palkki: string;
  /** Päivän älypeli: nappi lukee tilansa selaimesta. */
  aly?: AlyPeli;
};
export type BannerinLaatta = { kartta: string } | { aly: AlyPeli } | { muoto: LaattaAvain } | { kuva: KuvaTiedot } | null;
export type BannerinPeli = { avain: string; nimi: string; tieto?: string; href: string; laatta: BannerinLaatta };
export type Hubibanneri = { perhe: PerheAvain; lupaus: string; tuki: string; linkki: string; nosto: BannerinNosto; muut: BannerinPeli[] };

const MUITA = 4;
const LUKU = ["Nolla", "Yksi", "Kaksi", "Kolme", "Neljä", "Viisi", "Kuusi", "Seitsemän", "Kahdeksan", "Yhdeksän"];
const VP = ["su", "ma", "ti", "ke", "to", "pe", "la"];
const pvTeksti = (iso: string) => { const { kk, pv } = pvmOsat(iso); return `${VP[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${pv}.${kk}.`; };

const TEKSTIT: Record<PerheAvain, (iso: string) => { lupaus: string; tuki: string; linkki: string }> = {
  karttapelit: () => ({ lupaus: "Tunnetko kartan vai luuletko vain?", tuki: "Maat, reitit ja paikat Suomessa ja maailmalla.", linkki: "Kaikki karttapelit" }),
  tietopelit: () => ({ lupaus: "Valitse, yhdistä, järjestä ja tuplaa", tuki: "Pelit, joissa tieto ratkaisee. Aiheet jääkiekosta Euroviisuihin.", linkki: "Kaikki tietopelit" }),
  alypelit: (iso) => ({ lupaus: "Tietoa ei tarvita, päättelyä kyllä", tuki: `${LUKU[passinKoko(iso)] ?? passinKoko(iso)} uutta pulmaa joka päivä, samat kaikille.`, linkki: "Kaikki älypelit" }),
  "kuva-ja-aanivisat": () => ({ lupaus: "Luota silmiisi. Ja korviisi.", tuki: "Yksi kuva tai ääni, neljä vaihtoehtoa. Tunnistatko oikean?", linkki: "Kaikki kuva- ja äänivisat" }),
  porukalle: () => ({ lupaus: "Kokoa porukka, visa on jo valmis", tuki: "Näytä kysymykset ruudulta tai tulosta ne paperille. Ilmaiseksi.", linkki: "Kaikki porukkavisat" }),
};

const PALKIT: Record<string, string> = {
  kartanlukija: "#17352c", junankuljettaja: "#123a42", rajanaapurit: "#0f3a40", "mika-maa": "#0b2639",
  kumpi: "#0b1f2a", yhdista: "#1d1147", jarjesta: "#1b1237", tupla: "#2a2208", "kaksi-totta": "#2a0e06",
  kahvisudoku: "#2e1a10", leffailta: "#3a0a18", sanasokkelo: "#0d3328", sanaetsiva: "#3a1143", kerrostalokyttaaja: "#4a230b",
  "viikon-kuvavisa": "#2a0e06", aanivisa: "#0d2219", visapaketti: "#2a140a", megavisa: "#3a1607",
};

/** Ehdokas haetaan vasta, kun se on vuorossa. null = tänään ei ole mitä näyttää. */
type Ehdokas = { peli: string; hae: () => Promise<BannerinNosto | null> };
type Osat = { ehdokkaat: Ehdokas[]; /** Hubin pelit järjestyksessä, myös nosto. */ muut: () => Promise<BannerinPeli[]> };
type Haku = (iso: string) => Promise<Osat>;

const karttapelit: Haku = async (iso) => {
  const NOSTOT = ["kartanlukija", "junankuljettaja", "rajanaapurit", "mika-maa"];
  const tarkenne: Record<string, string> = { junankuljettaja: "päivän vuoro", rajanaapurit: "viikon reitti" };
  return {
    ehdokkaat: NOSTOT.map((peli) => ({
      peli,
      hae: async () => {
        const k = await karttahubinKortti(peli, iso, null);
        if (!k) return null;
        /* Kuva-alue on noin 2,4:1, joten reiteistä käytetään kortin juliste. */
        const kuva = "src" in k.nosto && "src" in k.kortti ? { src: peli === "junankuljettaja" ? k.nosto.src : k.kortti.src, srcSet: peli === "junankuljettaja" ? k.nosto.srcSet : undefined } : null;
        const n = peli === "junankuljettaja" ? vuoronNimet(paivanValinta(iso, JK_OLETUSTASO)) : null;
        return {
          peli, nimi: k.nimi, tarkenne: tarkenne[peli] ?? pvTeksti(iso), koukku: n ? "Mitkä asemat ovat välissä?" : k.tehtava, nappi: k.cta, href: k.href, palkki: PALKIT[peli],
          kuva: kuva ? { laji: "kuva", kuva, juna: n ? [n.lahto, n.maaranpaa] : undefined } : { laji: "tutka" },
        };
      },
    })),
    muut: async () => {
      const kamera = await kelikameraKierros(iso).catch(() => null);
      const jarjestys = [...new Set(["mika-maa", "rajanaapurit", "junankuljettaja", "kartanlukija", ...perheenPelit("karttapelit")])];
      return (await Promise.all(jarjestys.map((p) => karttahubinKortti(p, iso, kamera).catch(() => null))))
        .flatMap((k) => (k ? [{ avain: k.peli, nimi: k.nimi, tieto: k.tehtava, href: k.href, laatta: { kartta: k.peli } }] : []));
    },
  };
};

const tietopelit: Haku = async (iso) => {
  const { karki, muodot } = await haeTietopelit(iso);
  const pelit = [...(karki?.pelit ?? []), ...muodot];
  const avain = (m: (typeof pelit)[number]["muoto"]) => (typeof m === "string" ? m : m.avain);
  return {
    ehdokkaat: ["kumpi", "yhdista"].map((peli) => ({
      peli,
      hae: async () => {
        const p = pelit.find((x) => avain(x.muoto) === peli && "kysymys" in x.promo.kuva)?.promo;
        return p && "kysymys" in p.kuva ? { peli, nimi: p.nimi, tarkenne: p.tagi, koukku: p.kuva.kysymys, nappi: p.kehote, href: p.href, palkki: PALKIT[peli], kuva: { laji: "alue", alue: p.kuva } } : null;
      },
    })),
    muut: async () => muodot.map(({ muoto, promo }) => ({ avain: muoto.avain, nimi: muoto.nimi, tieto: promo.tagi, href: promo.href, laatta: { muoto: muoto.avain } })),
  };
};

/** Koukku älypelin promosta. Kahvisudokun kuvassa keltaisen ruudun numero selviää rivistä (lib/alypelit/kahvisudoku/kuvio.ts). */
const alykoukku = (peli: AlyPeli, p: Pelipromo) =>
  peli === "kahvisudoku" ? "Mikä numero keltaiseen?" : peli === "leffailta" ? "Kuka istuu missä?" : p.lause.split(/(?<=[.?!])\s/)[0].replace(/\.$/, "");
const alypelit: Haku = async (iso) => {
  const pelit = hubinPelit(iso), eka = paivanNosto(iso);
  return {
    ehdokkaat: [eka, ...pelit.filter((p) => p !== eka)].map((peli) => ({
      peli,
      hae: async () => {
        const p = await alypeliPromo(peli, iso, "banneri");
        return p && { peli, aly: peli, nimi: p.nimi, tarkenne: pvTeksti(iso), koukku: alykoukku(peli, p), nappi: p.kehote, href: p.href, palkki: PALKIT[peli], kuva: { laji: "alue", alue: p.kuva } };
      },
    })),
    muut: async () => (await Promise.all(pelit.map(async (peli) => ({ peli, p: await alypeliPromo(peli, iso, "banneri").catch(() => null) }))))
      .flatMap(({ peli, p }) => (p ? [{ avain: peli, nimi: p.nimi, tieto: ALYRIVIT[peli], href: p.href, laatta: { aly: peli } }] : [])),
  };
};

const kuvaAani: Haku = async () => {
  const viikko = await haeViikko().catch(() => null);
  const aani = kuvavisaPromo("aanivisa-linnut");
  const AIHEET: KuvavisaAvain[] = ["kuvavisa-liput", "kuvavisa-maalaukset", "kuvavisa-rakennukset", "kuvavisa-linnut"];
  return {
    ehdokkaat: [
      { peli: "viikon-kuvavisa", hae: async () => viikko && viikko.kuvat.length === 4 ? {
        peli: "viikon-kuvavisa", nimi: "Viikon kuvavisa", tarkenne: viikko.info.jaljellaTeksti, koukku: `Tunnistatko kaikki ${viikko.kuvia} kuvaa?`, nappi: "Pelaa viikon kuvavisa", href: "/kuvavisa/viikko",
        palkki: PALKIT["viikon-kuvavisa"], kuva: { laji: "viikko", kuvat: viikko.kuvat },
      } : null },
      { peli: "aanivisa", hae: async () => ({ peli: "aanivisa", nimi: aani.nimi, tarkenne: aani.tagi, koukku: "Kuka metsässä laulaa?", nappi: aani.kehote, href: aani.href, palkki: PALKIT.aanivisa, kuva: { laji: "alue", alue: aani.kuva } }) },
    ],
    muut: async () => [
      { avain: "aanivisa", nimi: aani.nimi, tieto: aani.tagi, href: aani.href, laatta: { muoto: "aanivisa" } },
      ...AIHEET.map((a): BannerinPeli => { const p = kuvavisaPromo(a); return { avain: a, nimi: p.tagi ?? p.nimi, tieto: p.tieto, href: p.href, laatta: p.kuva.laji === "kuvavisa" ? { kuva: { src: p.kuva.kuvat[0], pos: a === "kuvavisa-liput" ? "50% 50%" : undefined } } : null }; }),
    ],
  };
};

const porukalle: Haku = async (iso) => {
  const { karki, osiot } = await haePorukalle(iso);
  const osio = (id: string) => osiot.find((o) => o.id === id)?.promot ?? [];
  const megat = osio("megavisat"), paketit = osio("visapaketit");
  const kuva = (p: Pelipromo): KuvaTiedot | null => (p.kuva.laji === "kuva" || p.kuva.laji === "megavisa" ? p.kuva.kuva : null);
  /* Megavisan kysymysmäärä on jo kuvassa. */
  const nosto = (peli: string, p: Pelipromo, koukku: string): BannerinNosto => ({ peli, nimi: p.nimi, tarkenne: peli === "megavisa" ? undefined : p.tieto?.split(" · ").at(-1), koukku, nappi: p.kehote, href: p.href, palkki: PALKIT[peli], kuva: { laji: "alue", alue: p.kuva } });
  return {
    ehdokkaat: [
      { peli: "visapaketti", hae: async () => karki && nosto("visapaketti", karki.promo, `${karki.kysymyksia} kysymystä, yksi voittaja`) },
      { peli: "megavisa", hae: async () => megat[0] ? nosto("megavisa", megat[0], "Kuka kestää loppuun asti?") : null },
    ],
    muut: async () => [...(karki ? [karki.promo] : []), ...paketit.slice(0, 2), ...megat.slice(0, 3)]
      .map((p) => { const k = kuva(p); return { avain: p.href, nimi: p.nimi, tieto: p.tieto, href: p.href, laatta: k && { kuva: k } }; }),
  };
};

const HAUT: Record<PerheAvain, Haku> = { karttapelit, tietopelit, alypelit, "kuva-ja-aanivisat": kuvaAani, porukalle };

const kierra = <T,>(l: T[], n: number): T[] => l.map((_, i) => l[(i + n) % l.length]);

/** Yhden hubin banneri. `vuoro` = monesko ehdokas on ensimmäisenä, `pois` = pelit, jotka ovat tänään Päivän peleissä. */
export async function hubinBanneri(perhe: PerheAvain, iso: string, vuoro: number, pois: string[] = []): Promise<Hubibanneri | null> {
  const { ehdokkaat, muut } = await HAUT[perhe](iso);
  for (const e of kierra(ehdokkaat.filter((x) => !pois.includes(x.peli)), vuoro)) {
    const nosto = await e.hae().catch(() => null);
    if (!nosto) continue;
    const lista = (await muut().catch(() => [])).filter((p) => p.href !== nosto.href && p.avain !== nosto.peli && !pois.includes(p.avain));
    return { perhe, ...TEKSTIT[perhe](iso), nosto, muut: lista.slice(0, MUITA) };
  }
  return null;
}

/** Hubin bannerit kirjastoon: kaksi ensimmäistä nostoa. */
export const kirjastonHubibannerit = async (iso: string): Promise<Hubibanneri[]> =>
  (await Promise.all(ETUSIVUN_PERHEET.flatMap((p) => [0, 1].map((n) => hubinBanneri(p, iso, n).catch(() => null))))).filter((b): b is Hubibanneri => !!b);

/** Päivän banneri. `esikatselu` = pakotettu hubi ja ehdokas (1 = ensimmäinen), jolloin Päivän pelejä ei karsita. */
export async function paivanHubibanneri(iso: string, pois: string[], esikatselu?: { hubi: PerheAvain; nosto: number } | null): Promise<Hubibanneri | null> {
  if (esikatselu) return hubinBanneri(esikatselu.hubi, iso, esikatselu.nosto - 1).catch(() => null);
  const n = paivaIndeksi(iso), hubeja = ETUSIVUN_PERHEET.length;
  for (const perhe of kierra(ETUSIVUN_PERHEET, n % hubeja)) {
    const b = await hubinBanneri(perhe, iso, Math.floor(n / hubeja), pois).catch((e) => { console.error("hubibanneri", perhe, e); return null; });
    if (b) return b;
  }
  return null;
}
