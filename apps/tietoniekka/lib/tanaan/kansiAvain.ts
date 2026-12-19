// PÄIVÄN VISA 2.0 — adminin kannen esikatselun allekirjoitus (vaihe 1, 9.12.2026).
// Admin upottaa kannen sivulta /paivan-visa/kansi?pvm=…&avain=…. Avain = HMAC-SHA256("kansi:" + pvm) palvelinavaimella,
// joten luonnoksen kannen näkee vain adminin antamalla linkillä, ja vain sen päivän kannen. Kansi ei sisällä vastauksia.
// Sama laskenta adminissa: admin/lib/paivan-visa-2.ts (kansiAvain).
import { createHmac, timingSafeEqual } from "node:crypto";

export function kansiAvain(pvm: string): string | null {
  const salaisuus = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!salaisuus) return null;
  return createHmac("sha256", salaisuus).update(`kansi:${pvm}`).digest("hex").slice(0, 32);
}

export function kansiAvainKelpaa(pvm: string, avain: string | undefined): boolean {
  const oikea = kansiAvain(pvm);
  if (!oikea || !avain || avain.length !== oikea.length) return false;
  return timingSafeEqual(Buffer.from(oikea), Buffer.from(avain));
}
