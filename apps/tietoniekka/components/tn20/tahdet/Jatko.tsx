"use client";
// SEURAAVA TÄHTIPELI AUKI (Heikki 2.1.2027, CC-brief 1): pelin lopussa sama osa kuin muissa peleissä (jatko/SeuraavaKortti), tehtävät tämän
// sivun omasta aineistosta. Pelit avautuvat samalla sivulla, joten vastaus annetaan kehykselle ilman sivunlatausta. Pääsuositus valitaan
// säännöllä seuraavaKohde (Heikki 19.12.2026): pelaamaton ensin (sessionStorage tl-pelatut, Kuka olen? = päivän ratkaisu localStoragessa).
import { useEffect, useMemo, useState } from "react";
import SeuraavaKortti from "@/components/tn20/jatko/SeuraavaKortti";
import type { Ehdokas, SeuraavaData } from "@/lib/seuraavapeli/tyypit";
import { TAHDET, TEEMAVISAT } from "@/lib/tahdet/sisalto";
import { arvoitusPaivalle, sekoita } from "@/lib/tahdet/yhteiset";
import { kurkista } from "./KukaKuvassa";
import { useTahdet } from "./yhteiset";

const PELATUT = "tl-pelatut";
const SIVU = "/kokoelma/tunnetut-henkilot";

function pelatut(): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(PELATUT) || "[]"));
  } catch {
    return new Set();
  }
}

export function merkitsePelatuksi(nakyma: string) {
  try {
    const s = pelatut();
    s.add(nakyma);
    sessionStorage.setItem(PELATUT, JSON.stringify([...s]));
  } catch {
    /* yksityinen selaus: suositus toimii ilman muistia */
  }
}

function kukaOlenRatkaistu(iso: string): boolean {
  try {
    return !!JSON.parse(localStorage.getItem(`tl-kuka-olen:${iso}`) || "null")?.ratkaistu;
  } catch {
    return false;
  }
}

/* Nopeuspeli käynnistyy suoraan lähtölaskentaan, kun siihen tullaan seuraavan pelin kortista (ei ohjenäkymää välissä). */
/* Merkki nollataan vasta, kun peli on oikeasti alkanut tai pelaaja palaa kokoelmaan: kehitystilan
   kaksoisajo (StrictMode) ei saa kuluttaa sitä ennen käynnistystä. */
let heti = false;
export const onkoHeti = () => heti;
export const nollaaHeti = () => {
  heti = false;
};

const TEEMAT = TEEMAVISAT.map((t) => `teema-${t.slug}`);

export function seuraavaKohde(nyt: string, iso: string): string {
  const p = pelatut();
  const olenAuki = !kukaOlenRatkaistu(iso);
  const teemaJarjestys = nyt.startsWith("teema-")
    ? [...TEEMAT.slice(TEEMAT.indexOf(nyt) + 1), ...TEEMAT.slice(0, TEEMAT.indexOf(nyt))]
    : TEEMAT;
  const teema = teemaJarjestys.find((t) => t !== nyt && !p.has(t));
  if (nyt === "kuka-olen") return "kuka-kuvassa";
  if (nyt === "kaikki-kasvot") return p.has("kuka-kuvassa") && teema ? teema : "kuka-kuvassa";
  if (nyt === "kuka-kuvassa") return teema ?? (olenAuki ? "kuka-olen" : "kaikki-kasvot");
  // teema-<slug>
  if (teema) return teema;
  if (!p.has("kuka-kuvassa")) return "kuka-kuvassa";
  return olenAuki ? "kuka-olen" : "kaikki-kasvot";
}

/** Ensimmäinen valinta, jonka pelaaja antoi edellisen tuloksen kortissa. Kasvot ja vaihtoehtojen järjestys ovat samat kuin kortissa. */
export type Alku = { peli: string; valinta: string; slug?: string; vaihtoehdot?: string[] };

export default function Jatko({ nyt }: { nyt: string }) {
  const { iso, avaa, tahdet, loppu } = useTahdet();
  useEffect(() => { loppu(true); return () => loppu(false); }, [loppu]);
  /* Valitaan vasta selaimessa (pelatut-tieto). */
  const [d, setD] = useState<SeuraavaData | null>(null);
  useEffect(() => {
    const p = pelatut(), arvoitus = arvoitusPaivalle(iso), ensin = seuraavaKohde(nyt, iso);
    const muut = [...TEEMAT, "kuka-kuvassa", ...(kukaOlenRatkaistu(iso) ? [] : ["kuka-olen"]), "kaikki-kasvot"].filter((k) => k !== nyt && k !== ensin);
    const kasvo = (slug: string) => { const t = tahdet[slug]; return t?.kuva ? { src: t.kuva, pos: `50% ${t.kuvaY}%` } : null; };
    const pois = new Set([arvoitus.slug, ...TAHDET.filter((t) => !tahdet[t.slug]?.kuva).map((t) => t.slug)]);
    const tee = (k: string): Ehdokas | null => {
      const e = (nimi: string, tehtava: Ehdokas["tehtava"], laskuri?: string): Ehdokas => ({ avain: k, nimi, merkki: nimi, laskuri, href: `${SIVU}#peli-${k}`, tehtava });
      const valinta = (kysymys: string, slug: string, vaihtoehdot: string[], piilota = false): Ehdokas["tehtava"] => ({ laji: "valinta", kysymys, kuva: piilota ? null : kasvo(slug), vaihtoehdot: sekoita(vaihtoehdot).map((teksti) => ({ teksti, arvo: teksti })) });
      if (k === "kuka-kuvassa") {
        const kuva = kasvo(kurkista(1, pois)[0]);
        return kuva && e("Kuka kuvassa?", { laji: "lauta", kysymys: "Tunnistatko 10 tähteä? Neljä sekuntia per kuva.", lauta: { tyyppi: "kuva", kuva }, kehote: "Aloita" });
      }
      if (k === "kuka-olen") return e("Kuka olen?", { laji: "arvaus", lista: null, vihje: arvoitus.vihjeet[0], kentta: "Kirjoita nimi", nappi: "Arvaa" }, "Vihje 1/5");
      if (k === "kaikki-kasvot") {
        const h = sekoita(TAHDET.filter((t) => !pois.has(t.slug)))[0];
        return h ? e("Kaikki kasvot", valinta("Kuka hän on?", h.slug, h.vaihtoehdot), `1/${TAHDET.length - pois.size}`) : null;
      }
      const t = TEEMAVISAT.find((x) => `teema-${x.slug}` === k), q = t?.kysymykset[0];
      return t && q ? e(t.nimi, valinta(q.kysymys, q.slug, q.vaihtoehdot, q.piilota), `1/${t.kysymykset.length}`) : null;
    };
    const ehdokkaat = [ensin, ...muut.filter((k) => !p.has(k)), ...muut.filter((k) => p.has(k))].flatMap((k) => tee(k) ?? []);
    setD({ peli: "muu:tahdet", ryhmat: [{ muoto: "tahdet", savy: "tahdet", otsikko: "Seuraava tähtipeli", kaikki: null, ainaUusi: true, ehdokkaat }] });
  }, [nyt, iso, tahdet]);

  /* Kaikki kasvot -kortin henkilö: vaihtoehtojen joukko on henkilön oma. */
  const henkilo = useMemo(() => (v: string[]) => TAHDET.find((t) => t.vaihtoehdot.length === v.length && t.vaihtoehdot.every((x) => v.includes(x)) && tahdet[t.slug]?.kuva)?.slug, [tahdet]);
  if (!d) return <div aria-hidden="true" />;
  const siirry = (e: Ehdokas, valinta: string | null) => {
    if (e.avain === "kuka-kuvassa") heti = true;
    const vaihtoehdot = e.tehtava.laji === "valinta" ? e.tehtava.vaihtoehdot.map((v) => v.teksti) : undefined;
    avaa(e.avain, valinta === null ? null : { peli: e.avain, valinta, vaihtoehdot, slug: vaihtoehdot && henkilo(vaihtoehdot) });
  };
  return <SeuraavaKortti d={d} tassa={siirry} />;
}
