// KAUSINÄKYVYYS (Heikki 13.12.2026: joulupelit; sama juhannukselle ja pääsiäiselle). Pelin tai teeman `kausi` on aikaväli
// Suomen kalenteripäivinä, molemmat päät mukaan lukien. Kauden ulkopuolella peli on poissa hubeista, nostoista,
// "Pelaa seuraavaksi" -ehdotuksista ja sivukartasta, ja sen sivu on noindex. Suora ja jaettu linkki toimii ympäri vuoden.
// Arvo lasketaan aina pyynnön hetkellä, ei moduulin latautuessa (palvelin voi elää yli keskiyön).
import { helsinginPaiva } from "./aika";

export type Kausi = { /** "2026-12-01" */ alku: string; /** "2027-01-10" */ loppu: string };

/** true = peli näkyy nostoissa tänään. Ilman kautta aina. */
export const kaudella = (kausi?: Kausi | null, iso: string = helsinginPaiva().iso): boolean =>
  !kausi || (iso >= kausi.alku && iso <= kausi.loppu);
