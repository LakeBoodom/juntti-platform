// ETUSIVUN AIHEIDEN KLIKKAUKSET (Heikki 2.1.2027): mikä aihe Pelaa aiheittain -osiosta avattiin ja oliko se nosto vai rivi.
// Nykyinen mittaustaulu seuraavaksi_tapahtumat (selain kirjoittaa, ei lue), ei omaa taulua eikä henkilötietoja:
//   tapahtuma = klikkaus, lahde = etusivu:kokoelmat, kokoelma = aihe, porras = nosto | rivi, saanto = nyt | pysyva (vain nostolla).
// porras kertoo, mitä kävijä näki: pysyvä nosto on puhelimessa (alle 700 px) tavallinen rivi. nakyma_id puuttuu, joten
// suositusten raporttinäkymät ohittavat nämä rivit.
import { onTestiliikenne } from "@/lib/seuraavaksi/siirto";

const OSIO = /^(etusivu:kokoelmat):(nosto|rivi):([a-z0-9-]+)$/;

export function kirjaaAiheklikkaus(osio: string, el: Element) {
  const m = OSIO.exec(osio);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!m || !url || !key) return;
  try {
    const laji = m[2] === "nosto" ? el.getAttribute("data-iso") : null;
    const rivina = m[2] === "rivi" || (laji === "pysyva" && window.matchMedia("(max-width: 699.98px)").matches);
    void fetch(`${url}/rest/v1/seuraavaksi_tapahtumat`, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}`, Prefer: "return=minimal" },
      body: JSON.stringify({
        tapahtuma: "klikkaus", nakyma: "aloitus", lahde: m[1], paikka: 0, tyyppi: "peli", kohde: (el.getAttribute("href") || "/").slice(0, 200),
        kokoelma: m[3].slice(0, 40), porras: rivina ? "rivi" : "nosto", saanto: rivina ? null : laji, versio: "aiheet-1.0", mitattava: false,
        testi: onTestiliikenne(),
      }),
    }).catch(() => {});
  } catch {
    /* mittaus ei saa koskaan rikkoa sivua */
  }
}
