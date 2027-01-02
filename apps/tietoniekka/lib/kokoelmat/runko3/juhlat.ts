// JUHLAT JA PYHÄT uudella rungolla (aalto 2, Heikki 24.12.2026). Kausi vaihtaa koukun, haastepalkin, sisäänheiton, pelit ja
// ensimmäisen osion. Kausien välissä sivu on arkitilassa. Kaikki lasketaan päivästä (lib/juhlat.ts), joten vuosia ei päivitetä.
// Esikatselussa ?pvm=2027-04-28 näyttää sivun sinä päivänä.
import { haasteet } from "@/lib/jouluhaasteet";
import { joulupelit } from "@/lib/joulupelit";
import { JUHLAT, JUHLAT_KOKOELMA, juhlaKalenteri, paavisa, pvm, visaHref } from "@/lib/juhlat";
import { getSupabase } from "@/lib/supabase";
import { korttiHref, listaaVisapaketit } from "@/lib/visapaketit";
import { juhlatKokoelma, YMPARI_VUODEN } from "../juhlat";
import type { Runko3Asetus } from "./tyypit";

type Tila = { koukku: string; sisaanheitto: string; aksentti?: string };
type Juhlakausi = Tila & {
  /** Juhla (lib/juhlat.ts) ja samalla osion tunniste. */
  juhla: string;
  /** Kausi alkaa näin monta päivää ennen juhlaa ja loppuu juhlan viimeisenä päivänä. */
  ennen: number;
  /** Lisäpäiviä juhlan jälkeen (toinen pääsiäispäivä). */
  jalkeen?: number;
  /** Haastepalkin nimi. Palkki näkyy, kun kauden osiossa on vähintään kaksi visaa. */
  haaste: string;
  /** Osion otsikko, kun se on muu kuin juhlan nimi. */
  otsikko?: string;
  /** Visapaketti (slug) linkkinä kauden pelien alla. */
  paketti?: { slug: string; nimi: string };
};

/** Päällekkäisistä kausista voittaa se, jonka juhla on lähimpänä (Heikki 24.12.2026). */
export const KAUDET: Juhlakausi[] = [
  {
    juhla: "joulu", ennen: 23, haaste: "Joulun haaste", otsikko: "Joulun visat", aksentti: "#FF6B6B",
    koukku: "Joulupukki, kinkku ja kuusi. Kuinka hyvin tunnet joulun?", sisaanheitto: "joulun-historia-ja-perinteet-visa",
    paketti: { slug: "joulu", nimi: "Joulun visapaketti" },
  },
  { juhla: "uusivuosi", ennen: 4, haaste: "Uudenvuoden haaste", koukku: "Raketit, tinat ja lupaukset. Kuinka hyvin tunnet uudenvuoden?", sisaanheitto: "uudenvuoden-taiat-ja-lupaukset-visa" },
  { juhla: "loppiainen", ennen: 4, haaste: "Loppiaisen haaste", koukku: "Itämaan tietäjät ja joulun viimeinen päivä. Kuinka hyvin tunnet loppiaisen?", sisaanheitto: "loppiainen-ja-nuutinpaiva-visa" },
  { juhla: "runebergin-paiva", ennen: 7, haaste: "Runebergin haaste", koukku: "Kansallisrunoilija ja hänen torttunsa. Kuinka hyvin tunnet Runebergin?", sisaanheitto: "runebergin-paiva-ja-porvoo" },
  { juhla: "laskiainen", ennen: 7, haaste: "Laskiaisen haaste", koukku: "Laskiaispullat ja pulkkamäki. Kuinka hyvin tunnet laskiaisen?", sisaanheitto: "laskiainen-perinteet-ja-herkut-visa" },
  { juhla: "ystavanpaiva", ennen: 7, haaste: "Ystävänpäivän haaste", koukku: "Kortit, ruusut ja Pyhä Valentinus. Kuinka hyvin tunnet ystävänpäivän?", sisaanheitto: "ystavanpaiva-suomessa-ja-maailmalla-visa" },
  { juhla: "paasiainen", ennen: 14, jalkeen: 1, haaste: "Pääsiäisen haaste", koukku: "Mämmi, trullit ja pääsiäismunat. Kuinka hyvin tunnet pääsiäisen?", sisaanheitto: "paasiainen-perinteet-ja-herkut-visa" },
  { juhla: "vappu", ennen: 14, haaste: "Vapun haaste", koukku: "Sima, munkit ja ylioppilaslakit. Kuinka hyvin tunnet vapun?", sisaanheitto: "vappu-perinteet-historia-suomi" },
];

const ARKI: Tila = { koukku: "Vuoden juhlat ja niiden tarinat. Kuinka hyvin tunnet perinteet?", sisaanheitto: "juhlia-maailman-ympari-visa", aksentti: "#C9A0FF" };

const PAIVA = 864e5;
const osat = (iso: string) => iso.split("-").map(Number) as [number, number, number];

/** Päivän kausi, null = arkitila. */
export function kausi(iso: string): Juhlakausi | null {
  const [vuosi, ...kkpv] = osat(iso);
  const tanaan = pvm(vuosi, ...kkpv);
  const auki = [vuosi - 1, vuosi, vuosi + 1].flatMap((v) => KAUDET.flatMap((k) => {
    const juhla = JUHLAT.find((j) => j.slug === k.juhla)!;
    const paiva = juhla.paiva(v);
    const viimeinen = paiva + (juhla.loppu ?? 0) * PAIVA;
    /* Etäisyys juhlaan: ennen sitä juhlan alkuun, sen jälkeen juhlan viimeiseen päivään, juhlan aikana 0. */
    const etaisyys = Math.max(paiva - tanaan, tanaan - viimeinen, 0);
    return tanaan >= paiva - k.ennen * PAIVA && tanaan <= viimeinen + (k.jalkeen ?? 0) * PAIVA ? [{ k, paiva, etaisyys }] : [];
  }));
  return auki.sort((a, b) => a.etaisyys - b.etaisyys || a.paiva - b.paiva)[0]?.k ?? null;
}

export function juhlienAksentti(iso: string): string {
  const k = kausi(iso);
  return (k ?? ARKI).aksentti ?? JUHLAT.find((j) => j.slug === k?.juhla)!.accent;
}

export async function juhlat3(iso: string): Promise<Runko3Asetus | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const k = kausi(iso);
  const tila = k ?? ARKI;
  const korttipelit = joulupelit(iso);
  const [{ data }, pelit, paketit] = await Promise.all([
    sb.from("quiz_cards" as never).select("slug").eq("collection", JUHLAT_KOKOELMA),
    korttipelit ? haasteet(korttipelit, iso) : null,
    k?.paketti ? listaaVisapaketit() : [],
  ]);
  const tanaan = pvm(...osat(iso));
  const kalenteri = juhlaKalenteri(tanaan, new Set(((data ?? []) as unknown as { slug: string }[]).map((r) => r.slug)));
  const kokoelma = juhlatKokoelma(kalenteri, k?.juhla ?? null);
  const paketti = paketit.find((p) => p.slug === k?.paketti?.slug);
  return {
    kokoelma,
    aksentti: juhlienAksentti(iso),
    koukku: tila.koukku,
    haaste: k ? { nimi: k.haaste, osio: k.juhla } : undefined,
    sisaanheitto: tila.sisaanheitto,
    jatkotOsioittain: true,
    /* Pelejä on vain joulukaudella (lib/joulupelit.ts). Ilman pelejä osio jää pois. */
    pelit: { otsikko: pelit?.otsikko ?? "Juhlapelit", haasteet: pelit?.kortit, visapaketti: paketti && { nimi: k!.paketti!.nimi, href: korttiHref(paketti), kuva: paketti.hero_image } },
    ajankohtaista: {
      otsikko: "Seuraavaksi kalenterissa",
      laskennat: kalenteri.filter((o) => o.julkaistut.length && o.slug !== k?.juhla)
        .map((o) => ({ pvm: new Date(o.alku).toISOString().slice(0, 10), teksti: o.nimi, tanaan: o.nimi, href: visaHref(paavisa(o)) })),
    },
    aikajana: kokoelma.sections.map((o) => o.slug).filter((s) => s !== YMPARI_VUODEN),
    aikajananNimi: "Vuoden juhlat",
    promot: ["aikamatka", "kerrostalokyttaaja", "kelikamera", "saaniekka", "mika-maa"],
    /* Järjestys tulee kokoelmasta. */
    osiot: k?.otsikko ? [{ slug: k.juhla, otsikko: k.otsikko }] : [],
    suositukset: [{ visa: "musiikin-sekavisa" }, { visa: "suomalaisen-kirjallisuuden-klassikot" }],
    muualla: {
      otsikko: "Juhlia muualla",
      linkit: [
        { nimi: "Visapaketit", href: "/visapaketit" },
        { nimi: "Lasten visat", href: "/lapset" },
        { nimi: "Historia", href: "/kokoelma/historia" },
        { nimi: "Nostalgia", href: "/kokoelma/nostalgia" },
      ],
    },
  };
}
