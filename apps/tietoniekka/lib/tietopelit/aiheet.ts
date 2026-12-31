// TIETOPELIEN AIHEET, vain palvelimella (pelimuotojen vaihe 4, 31.12.2026): jokaisen pelimuodon aiheet yhdessä muodossa. Luettelosivut,
// Tietopelit-hubin aiherivit ja pelien määrä luetaan tästä, joten uusi aihe tai pakka näkyy kaikissa ilman koodia.
import { IKA_PAKAT } from "@/lib/jarjesta/hub";
import { JULKAISTUT, pakkaHref } from "@/lib/jarjesta/pakat";
import { kaudella } from "@/lib/kausi";
import { KT_TEEMAT } from "@/lib/kaksitotta/teemat";
import { hubinTeemat } from "@/lib/kumpi/sivu";
import type { AihekuvioAvain } from "@/lib/aihekuviot";
import { AIHEET, aiheHref } from "@/lib/kumpi15/aiheet";
import { kerranPaivassa } from "@/lib/paivavalimuisti";
import { TEEMAT, TUPLA_SIVU } from "@/lib/tuplaTaiKuitti";
import { pelattavatAiheet, yhdistaHref } from "@/lib/yhdista/sivu";
import { TIETOPELIT, type MuotoAvain } from "./muodot";

export type RyhmaAvain = "kaikki" | "suomi" | "viihde" | "urheilu" | "politiikka" | "henkilot" | "tiede";
export type PeliAihe = {
  /** Aiheen tunnus omassa pelissään (slug). */
  avain: string;
  nimi: string;
  /** Järjestä: minkä mukaan rivi järjestetään. */
  peruste?: string;
  href: string;
  /** Kokoelma, johon aihe kuuluu: ajankohtainen aihe löytyy tällä. null = kaikki aiheet sekaisin. */
  kokoelma: string | null;
  ryhma: RyhmaAvain;
};

/** Aiheen kuvake: kokoelman kuvake, muuten yleinen. */
export const aiheenKuvio = (a: PeliAihe): AihekuvioAvain => AIHEET.find((x) => x.slug === a.kokoelma)?.kuvio ?? "yleis";

const SUOMI = new Set(["kaupungit", "matkakohteet", "luonto", "historia", "vaalit", "tiede"]);
const URHEILU = new Set(["jaakiekko", "jalkapallo", "urheilu"]);
const ryhma = (kokoelma: string | null): RyhmaAvain => (!kokoelma ? "kaikki" : SUOMI.has(kokoelma) ? "suomi" : URHEILU.has(kokoelma) ? "urheilu" : "viihde");

/** Tupla tai kuitin aihe → kokoelma, kun tunnukset eroavat. */
const TUPLAN_KOKOELMA: Record<string, string> = { "sm-liiga": "jaakiekko", "suomen-kaupungit": "kaupungit", "tv-ja-suoratoisto": "tv", maantieto: "matkakohteet" };

export async function muodonAiheet(muoto: MuotoAvain, iso: string): Promise<PeliAihe[]> {
  switch (muoto) {
    case "kumpi": return AIHEET.filter((a) => a.osat.some((o) => kaudella(o.kausi, iso))).map((a) => ({ avain: a.slug, nimi: a.nimi, href: aiheHref(a), kokoelma: a.kokoelma, ryhma: ryhma(a.kokoelma) }));
    case "yhdista": return (await pelattavatAiheet()).map((a) => ({ avain: a.slug, nimi: a.nimi, href: yhdistaHref(a), kokoelma: a.kokoelma, ryhma: ryhma(a.kokoelma) }));
    case "jarjesta": return [
      ...JULKAISTUT.filter((p) => kaudella(p.kausi, iso)).flatMap((p) => (!p.ryhma ? [] : [{ avain: p.slug, nimi: p.luettelonimi ?? p.kortti.otsikko, peruste: p.kortti.meta, href: pakkaHref(p), kokoelma: p.collection.slug, ryhma: p.ryhma }])),
      ...IKA_PAKAT.map((p) => ({ avain: p.slug, nimi: p.nimi, peruste: p.meta, href: p.href, kokoelma: "tunnetut-henkilot", ryhma: "henkilot" as const })),
    ];
    case "tupla": return TEEMAT.map((t) => { const kokoelma = TUPLAN_KOKOELMA[t.slug] ?? t.slug; return { avain: t.slug, nimi: t.painos?.nimi ?? t.nimi, href: `${TUPLA_SIVU}/${t.slug}?aloita=1`, kokoelma, ryhma: ryhma(kokoelma) }; });
    case "kaksi-totta": return KT_TEEMAT.filter((t) => t.julkaistu && kaudella(t.kausi, iso)).map((t) => ({ avain: t.slug, nimi: t.nimi, href: `/peli/kaksi-totta/${t.slug}`, kokoelma: t.koti.kokoelma, ryhma: ryhma(t.koti.kokoelma) }));
  }
}

/** Kumpi?-pelin seurat (Liiga), joista syntyy riittävästi pareja. */
export const kumpiSeurat = async (iso: string): Promise<{ slug: string; nimi: string }[]> =>
  (await kerranPaivassa(["kumpi-seurat", iso], async () => (await hubinTeemat())?.seurat.map(({ slug, nimi }) => ({ slug, nimi })))) ?? [];

/** Pelien määrä muodoittain. Kumpi?-pelissä myös jokainen seura on oma pelinsä. */
export async function pelimaarat(iso: string): Promise<Record<MuotoAvain, number>> {
  const [seurat, ...aiheet] = await Promise.all([kumpiSeurat(iso), ...TIETOPELIT.map((m) => muodonAiheet(m.avain, iso))]);
  return Object.fromEntries(TIETOPELIT.map((m, i) => [m.avain, aiheet[i].length + (m.avain === "kumpi" ? seurat.length : 0)])) as Record<MuotoAvain, number>;
}
