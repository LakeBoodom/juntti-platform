"use server";
// JÄRJESTÄ — uusi rivi samasta pakasta (Server Action). Saa eksportoida vain async-funktioita; arvonta on lib/jarjesta/rivit.ts:ssä.
import type { RiviKohde } from "../alypelit/tyypit";
import { arvoRivi } from "./rivit";

export async function haeUusiRivi(slug: string, ohita: string[]): Promise<RiviKohde[]> {
  if (typeof slug !== "string" || !Array.isArray(ohita)) return [];
  return arvoRivi(slug, crypto.randomUUID(), ohita.filter((x) => typeof x === "string").slice(0, 12));
}
