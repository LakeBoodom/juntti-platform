"use client";
// Pelaamisen jatkuvuus (Heikki 19.12.2026, mobiilitestin palaute): jokaisen pelin lopussa YKSI selkeä pääsuositus,
// jossa seuraavan pelin kiinnostavin sisältö (kasvot, ensimmäinen kysymys tai vihje) on jo näkyvissä ja johon pääsee
// yhdellä painalluksella. Muut suositukset ja navigaatio tulevat vasta tämän jälkeen.
// Valinta: pelaamaton ensin (sessionStorage tl-pelatut, Kuka olen? = päivän ratkaisu localStoragessa).
import { useEffect, useState } from "react";
import { TAHDET, TEEMAVISAT } from "@/lib/tahdet/sisalto";
import { arvoitusPaivalle } from "@/lib/tahdet/yhteiset";
import { kurkista } from "./KukaKuvassa";
import { Kuva, useTahdet } from "./yhteiset";

const PELATUT = "tl-pelatut";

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

/* Nopeuspeli käynnistyy suoraan lähtölaskentaan, kun siihen tullaan jatkonostosta (ei ohjenäkymää välissä). */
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

export default function Jatko({ nyt }: { nyt: string }) {
  const { iso, avaa, tahdet, loppu } = useTahdet();
  useEffect(() => { loppu(true); return () => loppu(false); }, [loppu]);
  /* Valitaan vasta selaimessa (pelatut-tieto), ensimmäinen renderöinti ilman nostoa. */
  const [kohde, setKohde] = useState<string | null>(null);
  const [kasvot, setKasvot] = useState<string[]>([]);
  useEffect(() => {
    const k = seuraavaKohde(nyt, iso);
    setKohde(k);
    const pois = new Set([arvoitusPaivalle(iso).slug, ...TAHDET.filter((t) => !tahdet[t.slug]?.kuva).map((t) => t.slug)]);
    if (k === "kuka-kuvassa") setKasvot(kurkista(3, pois));
    if (k === "kaikki-kasvot") setKasvot(TAHDET.filter((t) => !pois.has(t.slug)).slice(0, 3).map((t) => t.slug));
  }, [nyt, iso, tahdet]);
  if (!kohde) return <div className="tl-jatko tl-jatko--tyhja" aria-hidden="true" />;

  const mene = () => {
    if (kohde === "kuka-kuvassa") heti = true;
    avaa(kohde);
  };

  let merkki = "";
  let otsikko = "";
  let lisa: React.ReactNode = null;
  let cta = "";
  let kuvat: React.ReactNode = null;

  if (kohde === "kuka-kuvassa") {
    merkki = "⚡ Seuraava haaste";
    otsikko = "Tunnistatko seuraavat 10 tähteä?";
    lisa = "Neljä sekuntia per kuva.";
    cta = "Aloita haaste";
    kuvat = kasvot.map((s) => <Kuva key={s} slug={s} lataa="eager" />);
  } else if (kohde === "kaikki-kasvot") {
    const n = TAHDET.filter((t) => tahdet[t.slug]?.kuva && t.slug !== arvoitusPaivalle(iso).slug).length;
    merkki = "Seuraava haaste";
    otsikko = `Tunnistatko kaikki ${n} kasvoa?`;
    lisa = "Ilman kelloa, omaan tahtiin.";
    cta = "Aloita";
    kuvat = kasvot.map((s) => <Kuva key={s} slug={s} lataa="eager" />);
  } else if (kohde === "kuka-olen") {
    const a = arvoitusPaivalle(iso);
    merkki = "✦ Päivän arvoitus";
    otsikko = "Kuka olen?";
    lisa = <q>{a.vihjeet[0]}</q>;
    cta = "Arvaa henkilö";
  } else {
    const t = TEEMAVISAT.find((x) => `teema-${x.slug}` === kohde)!;
    const eka = t.kysymykset[0];
    merkki = `Seuraava visa · ${t.nimi}`;
    otsikko = eka.piilota ? t.koukku : eka.kysymys;
    lisa = `${t.kysymykset.length} kysymystä`;
    cta = "Pelaa visa";
    kuvat = t.kuvat.map((k) => <Kuva key={k.slug} slug={k.slug} zoom={k.zoom} pos={k.pos} lataa="eager" />);
  }

  return (
    <section className="tl-jatko" aria-label="Pelaa seuraavaksi">
      {kuvat && <div className="tl-jatko-kuvat" aria-hidden="true">{kuvat}</div>}
      <div className="tl-jatko-teksti">
        <small>{merkki}</small>
        <h3>{otsikko}</h3>
        {lisa && <p>{lisa}</p>}
        <a className="tl-cta tl-jatko-cta" href={`#peli-${kohde}`} onClick={(e) => { e.preventDefault(); mene(); }}>
          {cta} <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}

/** Jatkonoston kohde näkymänimestä toissijaisia linkkejä varten (ettei sama peli näy kahdesti). */
export function useJatkoKohde(nyt: string): string | null {
  const { iso } = useTahdet();
  const [k, setK] = useState<string | null>(null);
  useEffect(() => setK(seuraavaKohde(nyt, iso)), [nyt, iso]);
  return k;
}
