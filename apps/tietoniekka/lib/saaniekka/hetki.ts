// Esikatselussa ?nyt=2026-12-14T06:00 näyttää Sääniekan sivut kuin olisi se hetki (Suomen aikaa). Tuotannossa aina nykyhetki.
import { snEsikatselu } from "./data";
import { helsinki } from "./saa";

export function hetki(v: string | string[] | undefined): number {
  const m = snEsikatselu() && typeof v === "string" ? v.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/) : null;
  return m ? Math.min(Date.now(), helsinki(m[1], Number(m[2]), Number(m[3]))) : Date.now();
}
