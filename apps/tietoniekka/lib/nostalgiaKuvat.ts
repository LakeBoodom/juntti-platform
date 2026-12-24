// Nostalgiavisojen omat kuvat (Heikki 9.12.2026): pääkuva public/20/nostalgia/<slug>.webp (1600 × 900) ja kevyt
// korttikopio public/20/nostalgia/k/<slug>.webp (800 × 450). Krediitit lib/kuvalahteet.ts (kokoelma "nostalgia").
// Oma pieni moduuli, jotta sekä Nostalgia-kokoelma että tulosnäkymän korttikuva (visanKorttikuva.ts) voivat käyttää sitä.
export const NOSTALGIA_KUVAT = new Set<string>([
  "tv-visailujen-kulta-aika", "markka-ajan-suomi", "suomalaiset-sketsiklassikot", "reinikainen-tv-sarja-visa", "suomirock-80-luvulla",
  "90-luvun-suomi-arki-ja-ilmiot", "kadonnut-suomi-arjen-muistot", "suomalaiset-mainosklassikot", "lapsuuden-herkut",
  "pikku-kakkonen-ja-lapsuuden-tv", "ulkomaiset-tv-sarjat-joita-suomi-katsoi",
  /* Kokoelmasivun sisäänheittovisa (24.12.2026): kuva on rajaus kokoelman pääkuvasta. */
  "nostalgiavisa-80-ja-90-luku",
]);

export const nostalgiaKorttikuva = (slug: string | null | undefined) =>
  slug && NOSTALGIA_KUVAT.has(slug) ? `/20/nostalgia/k/${slug}.webp` : null;
