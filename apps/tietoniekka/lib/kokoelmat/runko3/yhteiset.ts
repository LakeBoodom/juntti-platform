// KOKOELMARUNKO 3 — asetusten yhteiset osat (aalto 1, 24.12.2026).
import { NAKYVAT } from "@/lib/jarjesta/pakat";
import type { Kokoelma } from "../tyypit";
import type { PromoAvain } from "./promot";
import type { Pelikorttiasetus, Runko3Asetus } from "./tyypit";

/** Sama promojoukko ja kierto kaikilla kokoelmilla; sivulla jo oleva peli putoaa pois (promot.ts → sopivat). */
export const PROMOT: PromoAvain[] = ["aikamatka", "kerrostalokyttaaja", "kelikamera", "saaniekka", "mika-maa"];

/** Kokoelman näkyvät Järjestä-pakat: uusi pakka (pakat.ts, collection) tulee Pelaa-osioon ilman asetusmuutosta. */
export const jarjestaKortit = (kokoelma: string): Pelikorttiasetus[] =>
  NAKYVAT.filter((p) => p.collection.slug === kokoelma).map((p) => ({ laji: "jarjesta", pakka: p.slug }));

/** Osiot kokoelman omassa järjestyksessä ja omilla nimillään. */
export const osiot = (k: Kokoelma): Runko3Asetus["osiot"] => k.sections.map((s) => ({ slug: s.slug }));
