// LUONTO 2.0 — KUVIEN RAJAUKSET (CD-paketti 1.3 §4). Jokainen kuva tarkistettu käsin: kuvasuhde ja object-position
// erikseen kapealle (puhelin, kapea sarake) ja leveälle kortille. Periaate: silmä, nokka, koko pää ja tuntomerkit
// näkyvät, katseen suuntaan jää hengitystilaa. Jos rajaus ei onnistu, koko kuva sovitetaan (sovita).
// Visojen kansikuvat (public/20/luonto/k/, 800 × 450) ovat valmiiksi 16:9, joten ne näytetään rajaamatta.
// Kuvapelien kuvat näytetään aina kokonaisina (tunnistus vaatii koko eläimen); vain Liian läheltä! rajaa tarkoituksella.
import type { Rajaus } from "./tyypit";

export const METSO_TALVI = { pieni: "/20/luonto2/metso-talvi-800.webp", iso: "/20/luonto2/metso-talvi-1200.webp" };

const OLETUS: Rajaus = { kapea: { suhde: "16 / 9", pos: "50% 45%" }, levea: { suhde: "16 / 9", pos: "50% 45%" } };

const RAJAUKSET: Record<string, Rajaus> = {
  /* Metso talvimetsässä (Simon Bailey, 1920 × 1455). Lintu x 15–65 %, y 28–89 %, pää oikealla ylhäällä katse ylös.
     Kapea 2:1: y-siirto 300/495 → 61 %, päälle ~ 8 % tilaa, jalat heinikossa. Leveä kortti täyttää korkeuden
     (pystymäinen kuva-ala): x 26 % jättää pyrstön vasemmalle ja ~ 15 % tilaa pään oikealle puolelle. */
  [METSO_TALVI.pieni]: { kapea: { suhde: "2 / 1", pos: "50% 61%" }, levea: { suhde: "auto", pos: "26% 50%" } },
  [METSO_TALVI.iso]: { kapea: { suhde: "2 / 1", pos: "50% 61%" }, levea: { suhde: "auto", pos: "26% 50%" } },
  /* Harakka (Charles J. Sharp, 1200 × 800). 1.2:n keskitetty 504 × 177 -kansi leikkasi pään. Kapea: koko 3:2-kuva.
     Leveä 16:9: y-siirto 40/125 → 32 %, pään yläpuolelle ~ 85 px, pyrstö ja jalat mukana. */
  "/20/aanivisat/suomen_linnut/kuvat/harakka.webp": { kapea: { suhde: "3 / 2", pos: "50% 50%" }, levea: { suhde: "16 / 9", pos: "50% 32%" } },
  /* Korppi (Diliff, 1200 × 849): pää vasemmalla ylhäällä. 16:9 y 25 %. */
  "/20/aanivisat/suomen_linnut/kuvat/korppi.webp": { kapea: { suhde: "3 / 2", pos: "50% 30%" }, levea: { suhde: "16 / 9", pos: "50% 25%" } },
  /* Talitiainen (Francis C. Franklin, 1200 × 837): oksalla, pää ylhäällä keskellä. */
  "/20/aanivisat/suomen_linnut/kuvat/talitiainen.webp": { kapea: { suhde: "3 / 2", pos: "50% 35%" }, levea: { suhde: "16 / 9", pos: "50% 35%" } },
};

export function rajausKuvalle(src: string): Rajaus {
  return RAJAUKSET[src] ?? (src.startsWith("/20/luonto/k/") ? OLETUS : { ...OLETUS, sovita: !src.startsWith("/20/") });
}
