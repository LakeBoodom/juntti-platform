// SEURAAVA PELI — henkilöhaaste, vain palvelimella: saman henkilön pelit Järjestä-pelin tuloksessa (brief 4.3). Väitteet ja parit ovat
// henkilösivun omassa järjestyksessä (siemen = henkilö), joten valinta osuu samaan kohtaan. Oikea vastaus ei ole mukana.
import { haeHenkiloSivu } from "@/lib/henkilo";
import { henkiloHref } from "@/lib/henkiloSlug";
import type { Ehdokas, Ryhma } from "./tyypit";

export async function haasteRyhmat(slug: string): Promise<Ryhma[]> {
  const h = await haeHenkiloSivu(slug);
  if (!h || "ohjaa" in h || !h.haaste || !h.visa || !h.visaNosto) return [];
  const { visa, visaNosto: v, haaste: { kaksi, kumpi } } = h, sivu = henkiloHref(h.slug);
  const e = (peli: string, nimi: string, lisa: Omit<Ehdokas, "avain" | "nimi" | "merkki">): Ehdokas => ({ avain: `haaste:${h.slug}:${visa.id}:${peli}`, nimi, merkki: nimi, ...lisa });
  const puoli = (x: { nimi: string; kuva: string; pos?: string }) => ({ teksti: x.nimi, kuva: { src: x.kuva, pos: x.pos } });
  return [{
    muoto: "henkilohaaste", savy: "tahdet", otsikko: "Seuraava henkilöhaaste", kaikki: null, vainPelaamattomat: true,
    ehdokkaat: [
      e("visa", "Henkilövisa", { href: `${visa.href}${visa.href.includes("?") ? "&" : "?"}aloita=1&k=${encodeURIComponent(v.id)}`, tehtava: { laji: "valinta", kysymys: v.kysymys, vaihtoehdot: v.vaihtoehdot.map((teksti) => ({ teksti })) } }),
      ...(kaksi[0] ? [e("kaksi", "Kaksi totta", { href: `${sivu}?peli=kaksi`, laskuri: `1/${kaksi.length}`, savy: "kaksi-totta", tehtava: { laji: "valinta", kysymys: "Mikä on tarua?", asettelu: "vaitteet", vaihtoehdot: kaksi[0].vaitteet.map(({ teksti }) => ({ teksti })) } })] : []),
      ...(kumpi[0] ? [e("kumpi", "Kumpi?", { href: `${sivu}?peli=kumpi`, laskuri: `1/${kumpi.length}`, savy: "kumpi", tehtava: { laji: "valinta", kysymys: kumpi[0].kysymys, asettelu: "kortit", vaihtoehdot: [puoli(kumpi[0].a), puoli(kumpi[0].b)] } })] : []),
    ],
  }];
}
