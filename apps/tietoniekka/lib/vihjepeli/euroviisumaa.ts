// MIKÄ MAA? EUROVIISUT (Heikki 5.12.2026) — Mikä maa? -pelin Euroviisut-versio: päivän maa tunnistetaan sen
// euroviisuhistoriasta. Sama pelinäkymä ja moottori kuin Mikä maa? -pelissä; vihjeet 1–3 ovat Euroviisu-faktoja
// (euroviisut-vihjeet.json), 4 siluetti ja maanosa, 5 pääkaupunki tai lippu kuten Mikä maa? -pelissä.
// Paikka alkuun vain Euroviisut-kokoelmassa (ei etusivulla eikä Karttapeleissä). Julkaistaan kokoelman kanssa
// (EUROVIISUT_JULKAISTU); ennen sitä sivu aukeaa vain esikatselussa.
// Selaimen ja palvelimen yhteinen: ei tuo maat.jsonia.

import { MM_KOTI, type MaaPeli } from "./mikamaa";

export const EV_SIVU = "/peli/mika-maa/euroviisut";

export const EV_PELI: MaaPeli = {
  nimi: "Mikä maa? Euroviisut",
  sivu: EV_SIVU,
  koti: { ...MM_KOTI, linkki: "Kaikki karttapelit" }, kokoelma: { href: "/kokoelma/euroviisut", linkki: "Kaikki Euroviisut-pelit" },
  eyebrow: "Euroviisut · päivän maa",
  /* Tilasto omalla aiheellaan (migraatio vihjepeli_pelit_aihe_euroviisut, julkaisu 8.12.2026): ei sekoitu Mikä maa? -tilastoon. */
  tilastoAihe: "euroviisut",
  tallenne: "tn-mmev-",
  seuraava: { slug: "mika-maa-euroviisut", koti: "euroviisut" },
};
