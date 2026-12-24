// VAALIT JA POLITIIKKA rungolla (runko vaihe 3 ryhmä 3, 20.10.2026). Järjestys Heikin 18.10. linjauksen mukaan:
// Eduskuntavaalit-visat → Suomen politiikan historia (ristiinlistatut visat muista kokoelmista) → Vallan kasvot
// (puoluejohtajat, pääministerit, presidentit; kortti vie henkilösivulle). Kohteet tulevat lib/vaalit/data.ts:stä
// sivun omana tietolähteenä (haeRunkoData(k, ulkoiset)); osioiden sisäinen järjestys säilyy (paikkamäärä,
// aikajärjestys). Sivun muu sisältö (laskuri, pelit): runko3/vaalit.ts.
import type { Kokoelma } from "./tyypit";
import { HISTORIA_KORTTIKUVAT } from "./historia";
import type { UlkoinenKohde } from "./data";
import type { VaalitHub } from "@/lib/vaalit/data";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { kokoelmaKortti } from "./rekisteri";

export const VAALIT: Kokoelma = {
  slug: "vaalit",
  nimi: "Vaalit ja politiikka",
  eyebrow: "",
  title: "Vaalit ja ",
  highlight: "politiikka",
  ingress: "Eduskuntavaaleista puoluejohtajiin ja presidentteihin – kuinka hyvin tunnet Suomen politiikan käänteet?",
  accent: kokoelmaKortti("vaalit")!.mastery.color,
  hero: { image: "/20/vaalit/hero.webp", focalX: 0.5, focalY: 0.5, alt: "Eduskuntatalon pylväikkö ja portaat viistosti kuvattuna" },
  cta: "suosituin",
  osiotNimi: "Osiot",
  sections: [
    { slug: "vaalit-eduskunta", eyebrow: "Eduskunta", title: "Eduskuntavaalit", chip: "Eduskuntavaalit" },
    { slug: "vaalit-historia", eyebrow: "Historia", title: "Suomen politiikan historia", chip: "Politiikan historia" },
    { slug: "kasvot-puoluejohtajat", eyebrow: "Vallan kasvot", title: "Puoluejohtajat 2027 vaaleissa", chip: "Puoluejohtajat" },
    { slug: "kasvot-paaministerit", eyebrow: "Vallan kasvot", title: "Pääministerit Holkerista Orpoon", chip: "Pääministerit" },
    { slug: "kasvot-presidentit", eyebrow: "Vallan kasvot", title: "Tasavallan presidentit", chip: "Presidentit" },
  ],
  related: ["historia", "tunnetut-henkilot", "kaupungit"],
  mastery: { name: kokoelmaKortti("vaalit")!.mastery.name, icon: "vaalit" },
  haku: {},
  /* Sisäänheittovisan kuva on rajaus kokoelman pääkuvasta (24.12.2026). Muiden vaalivisojen kuvat tulevat kannasta. */
  korttikuva: (slug) => (slug === "eduskuntavaalit-perusasiat-visa" ? `/20/vaalit/visat/${slug}.webp` : null),
};

/** Hubin data rungon kohteiksi. playCount = käänteinen järjestysnumero, jotta hubin järjestys säilyy. */
const historiaKortti = (src: string) => {
  const slug = src.match(/^\/20\/historia\/([^/]+)\.webp$/)?.[1];
  return slug && HISTORIA_KORTTIKUVAT.has(slug) ? `/20/historia/k/${slug}.webp` : src;
};

export function vaalitKohteet(d: VaalitHub): UlkoinenKohde[] {
  const visat = (lista: VaalitHub["omatVisat"], tagi: string): UlkoinenKohde[] =>
    lista.map((v, i) => ({
      tagit: [tagi],
      visa: {
        id: v.id,
        slug: v.href.match(/^\/visa\/([^/?#]+)$/)?.[1] ?? "",
        nimi: v.otsikko,
        href: v.href,
        // Historian visoilla korttiin Historian 800 px korttikopio (rajattu kortin mittaan; heron Kekkonen- ja
        // Mannerheim-kuvat ovat "koko kuva + sumennettu jatke" -yhdistelmiä, 21.10.2026).
        kuva: v.kuva ? historiaKortti(v.kuva.src) : null,
        kuvaPos: v.kuva && historiaKortti(v.kuva.src) === v.kuva.src ? `${Math.round(v.kuva.x * 100)}% ${Math.round(v.kuva.y * 100)}%` : undefined,
        meta: v.koti ? `${v.koti}-kokoelmasta` : "",
        playCount: 1000 - i,
      },
    }));
  const kasvot: UlkoinenKohde[] = d.kasvot.flatMap((r) =>
    r.kasvot.map((k, i) => ({
      tagit: [`kasvot-${r.avain}`],
      visa: {
        id: `${r.avain}:${k.href}`,
        slug: k.href,
        nimi: k.name,
        href: k.href,
        kuva: henkiloKuva(k.image_url),
        kuvaPos: "50% 22%",
        meta: k.ala ?? "",
        playCount: 1000 - i,
      },
    })),
  );
  return [...visat(d.omatVisat, "vaalit-eduskunta"), ...visat(d.ristiinVisat, "vaalit-historia"), ...kasvot];
}
