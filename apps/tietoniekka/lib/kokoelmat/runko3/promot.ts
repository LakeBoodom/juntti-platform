// KOKOELMARUNKO 3 — mainospaikan omat promot (300 × 250, Heikki 24.12.2026). Kuvat ovat etusivun bannerien omia kopioita
// (public/20), ei uusia kuvia. Tuplan promo on kuittikortti (components/tn20/runko3/TuplaPromo.tsx), aihe vaihtuu päivittäin.
import { AIKAMATKA_POLKU, aikamatkaNakyvissa } from "@/lib/aikamatka";
import { alyHref, kerrostaloNakyvissa } from "@/lib/alypelit/pelit";
import { SN_NIMI, SN_SIVU } from "@/lib/saaniekka/nimet";
import { TEEMAT, TUPLA_SIVU } from "@/lib/tuplaTaiKuitti";
import { MM_SIVU } from "@/lib/vihjepeli/mikamaa";

/** Tunnus on myös mittauksen lähteessä: kokoelma:<slug>:promo:<tunnus>. */
export type PromoAvain = "aikamatka" | "kerrostalokyttaaja" | "kelikamera" | "saaniekka" | "mika-maa" | "tupla";
export type Promo = { avain: PromoAvain; nimi: string; /** Tuplalla aihe. Muilla yksi rivi, enintään 33 merkkiä. */ lause: string; href: string; kuva: string; kuvaPos?: string };

const PROMOT: Record<Exclude<PromoAvain, "tupla">, Omit<Promo, "avain"> & { nakyvissa?: () => boolean }> = {
  aikamatka: { nimi: "Aikamatka", lause: "Minä vuonna täytit 18?", href: AIKAMATKA_POLKU, kuva: "/20/aikamatka/hero-900.webp", kuvaPos: "50% 0%", nakyvissa: () => aikamatkaNakyvissa() },
  kerrostalokyttaaja: { nimi: "Kerrostalokyttääjä", lause: "Rakenna niin, ettei Mikko näe.", href: alyHref("kerrostalokyttaaja"), kuva: "/20/kerrostalo/mikko-kurkkii-800.webp", kuvaPos: "50% 15%", nakyvissa: () => kerrostaloNakyvissa() },
  kelikamera: { nimi: "Kelikamera", lause: "Tunnistatko, missä ollaan?", href: "/peli/kelikamera", kuva: "/20/kelikamera/kortti.webp" },
  saaniekka: { nimi: SN_NIMI, lause: "Missä päin Suomea oli kylmintä?", href: SN_SIVU, kuva: "/20/saaniekka/hero-800.webp" },
  "mika-maa": { nimi: "Mikä maa?", lause: "Kuusi vihjettä, yksi maa.", href: MM_SIVU, kuva: "/20/mika-maa/tunnus.webp" },
};

/** Kokoelman omaa Tupla-aihetta ei näytetä promona: se on jo Pelaa-osiossa. */
function tuplaPromo(paiva: number, omaTeema?: string): Promo {
  const teemat = TEEMAT.filter((t) => t.slug !== omaTeema);
  const t = teemat[paiva % teemat.length];
  return { avain: "tupla", nimi: "Tupla tai kuitti", lause: t.nimi, href: `${TUPLA_SIVU}/${t.slug}`, kuva: "/20/tupla/logo.webp" };
}

/**
 * Päivän promot sivun mainospaikkoihin. Joukko siirtyy yhden paikan päivässä (Helsingin päivä), joten jokainen promo käy
 * jokaisessa paikassa, sama promo on sivulla enintään kerran ja saman päivän lataukset näyttävät samat promot.
 */
export function paivanPromot(joukko: PromoAvain[], paiva: number, paikkoja: number, omaTupla?: string): Promo[] {
  const auki = [...new Set(joukko)].flatMap((avain): Promo[] => {
    if (avain === "tupla") return [tuplaPromo(paiva, omaTupla)];
    const { nakyvissa, ...p } = PROMOT[avain];
    return nakyvissa?.() ?? true ? [{ avain, ...p }] : [];
  });
  const alku = auki.length ? paiva % auki.length : 0;
  return [...auki.slice(alku), ...auki.slice(0, alku)].slice(0, paikkoja);
}
