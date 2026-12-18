// KAHVITAUKO 1.1 — luonnoksen esikatselun allekirjoitus (sopimus docs/KAHVITAUKO_TIETOMALLI.md §5, malli lib/tanaan/kansiAvain.ts).
// Admin antaa linkin /kahvitauko/<pvm>?esikatselu=<avain>. Avain = HMAC-SHA256("kahvitauko:" + pvm) palvelinavaimella, 32 heksaa.
// Sama kaava adminissa: älä muuta tätä ilman adminin muutosta. Vain palvelimella (node:crypto, service role -avain).
import { createHmac, timingSafeEqual } from "node:crypto";

export function kahvitaukoAvain(pvm: string): string | null {
  const salaisuus = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!salaisuus) return null;
  return createHmac("sha256", salaisuus).update(`kahvitauko:${pvm}`).digest("hex").slice(0, 32);
}

export function kahvitaukoAvainKelpaa(pvm: string, avain: string | null | undefined): boolean {
  const oikea = kahvitaukoAvain(pvm);
  if (!oikea || !avain || avain.length !== oikea.length) return false;
  return timingSafeEqual(Buffer.from(oikea), Buffer.from(avain));
}
