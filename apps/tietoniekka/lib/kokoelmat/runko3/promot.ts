// KOKOELMARUNKO 3 — mainospaikan omat promot (300 × 250). Kuvitus components/tn20/runko3/Mainospaikka.tsx:ssä avaimella.
import { AIKAMATKA_POLKU, aikamatkaNakyvissa } from "@/lib/aikamatka";
import { alyHref, kerrostaloNakyvissa } from "@/lib/alypelit/pelit";
import { MM_SIVU } from "@/lib/vihjepeli/mikamaa";

export type PromoAvain = "aikamatka" | "kerrostalokyttaaja" | "mika-maa" | "kelikamera";
export type Promo = { avain: PromoAvain; nimi: string; lause: string; href: string };

const PROMOT: Record<PromoAvain, Promo & { nakyvissa?: () => boolean }> = {
  aikamatka: { avain: "aikamatka", nimi: "Aikamatka", lause: "Valitse vuosi ja pelaa sen tapahtumat.", href: AIKAMATKA_POLKU, nakyvissa: () => aikamatkaNakyvissa() },
  kerrostalokyttaaja: { avain: "kerrostalokyttaaja", nimi: "Kerrostalokyttääjä", lause: "Päättele, kuka asuu missäkin.", href: alyHref("kerrostalokyttaaja"), nakyvissa: () => kerrostaloNakyvissa() },
  "mika-maa": { avain: "mika-maa", nimi: "Mikä maa?", lause: "Kuusi vihjettä, yksi maa.", href: MM_SIVU },
  kelikamera: { avain: "kelikamera", nimi: "Kelikamera", lause: "Missä päin Suomea ollaan?", href: "/peli/kelikamera" },
};

/** Päivän promot sivun mainospaikkoihin: joukko kiertää päivittäin, sama promo enintään kerran sivulla. */
export function paivanPromot(joukko: PromoAvain[], paiva: number, paikkoja: number): Promo[] {
  const auki = [...new Set(joukko)].map((a) => PROMOT[a]).filter((p) => p.nakyvissa?.() ?? true);
  const alku = auki.length ? paiva % auki.length : 0;
  return [...auki.slice(alku), ...auki.slice(0, alku)].slice(0, paikkoja).map(({ avain, nimi, lause, href }) => ({ avain, nimi, lause, href }));
}
