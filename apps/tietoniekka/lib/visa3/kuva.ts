// VISASIVUN KUVAKAISTA: kuvat, joiden oma rajaus tai kohdepiste ei toimi matalassa kaistassa (katsottu käsin 22.12.2026).
import { musiikkiImg } from "@/lib/musiikki";

/** Artistikuvat, joiden herossa ei ole sumennettua jatketta reunassa. Muille kokoelmakortin oma rajaus (640 × 360). */
const EI_JATKETTA = new Set([
  "abba-tietovisa", "bad-bunny-visa-tunnetko-latinotahden", "behm-visa-hei-rakas", "bob-marley-reggaen-legenda", "ed-sheeran-visa-tunnetko-lauluntekijan",
  "euroviisut-kautta-aikojen", "j-balvin-visa-tunnetko-reggaetontahden", "nylon-beat-visa-vuosikymmenen-hitit", "popeda-visa-manserock",
  "the-weeknd-visa-tunnetko-rnb-tahden", "travis-scott-visa-tunnetko-rap-tahden", "visa-mo5e4rgk",
]);
/** Visan kuva kaistaan, jos hero_image on tehty vanhalle leveälle aloitukselle; muuten null. */
export const kaistakuva = (slug: string): string | null =>
  slug === "eppu-normaali-tietovisa" ? "/20/musiikki/hero/eppu-normaali-rajattu.webp" :
  EI_JATKETTA.has(slug) ? null : slug === "kari-tapio-visa-iskelmalegenda" ? `/20/musiikki/k/${slug}.webp` : musiikkiImg(slug) ?? null;

/** Aloituskuvan pystykohta (0 = yläreuna), kun puhelimen matala kuvakaista leikkaisi kasvot. Katsottu käsin 22.12.2026. */
export const KAISTAN_Y: Record<string, number> = {
  "elastinen-visa-suomirapin-pioneeri": 0.7, "kari-tapio-visa-iskelmalegenda": 0.65, "euroviisut-tosifaneille": 0.8, "coldplay-visa-tunnetko-yhtyeen": 0.05,
  "antti-tuisku-visa-peto-on-irti": 0.05, "taylor-swift-visa-tunnetko-supertahden": 0.6, "juice-wrld-visa-tunnetko-tahden": 0.45,
  "ulkomaiset-tv-sarjat-joita-suomi-katsoi": 0.7, "joulupukki-visa": 0.12,
};
