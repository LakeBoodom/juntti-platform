// ÄLYPELIT — pelisivu /peli/alypelit/<peli> (Älypelit 1.0, Heikki 18.12.2026). Ei aloitusvalikkoa: tehtävä alkaa heti.
// Tehtävän valinta: ?t= jaettu tai kokoelman tehtävä (tunniste) → ?aihe=/?k= vapaa peli (?v= selaimen valitsema
// pelaamaton tehtävä, hyväksytään vain jos se ei ole varattu päivän peleille) → ?pv= hubin päivä (eilinen ja
// tämä päivä kelpaavat, jotta keskiyön yli avattu nosto ja eilen saatu haaste pysyvät samoina) → päivän tehtävä.
// Päivä-, jako- ja vapaat versiot ovat noindex; canonical on pelin perusosoite.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import AlyPeliClient from "@/components/tn20/alypelit/AlyPeliClient";
import KerrostaloSivu from "@/components/tn20/alypelit/KerrostaloSivu";
import KahvisudokuSivu from "@/components/tn20/alypelit/KahvisudokuSivu";
import SanaetsivaClient from "@/components/tn20/alypelit/sanaetsiva/SanaetsivaClient";
import { helsinginPaiva } from "@/lib/aika";
import { alyHref, alypelitNakyvissa, alyPeli, alypelitNyt, onAlypeli, onSokkeloTaso, peliOsoitteesta } from "@/lib/alypelit/pelit";
import { paivaEro, paivanTehtava, tehtavaTunnisteesta, vapaaTehtava, valittavatAiheet, type Tehtava } from "@/lib/alypelit/paiva";
import { KAHVISUDOKU } from "@/lib/alypelit/kahvisudoku/asetukset";
import { lueKoko, lueTaso, paivanSudoku, siemenAvaimesta, sudokuTehtava } from "@/lib/alypelit/kahvisudoku/peli";
import { AIHEEN_KOKOELMAT, SANAETSIVA } from "@/lib/alypelit/sanaetsiva/asetukset";
import { sanaetsivaTehtava } from "@/lib/alypelit/sanaetsiva/tehtava";
import { kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import "../alypelit.css";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import { numeroValinta } from "@/lib/seuraavapeli/osoite";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export const dynamic = "force-dynamic";

type Haku = Record<string, string | string[] | undefined>;
/** Julkaisemattoman pelin osoite on 404 (Kerrostalokyttääjä ennen avautumista). */
const auki = (peli: string) => alypelitNakyvissa() && alypelitNyt().some((p) => p.id === peli);
const yksi = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

/** Kokoelmat, joista Älypeliin voi tulla (pilotit + 03-SISÄLTÖ). Paluu vain tunnettuihin osoitteisiin. */
const KOKOELMAT: Record<string, string> = {
  luonto: "Luonto", euroviisut: "Euroviisut", nostalgia: "Nostalgia", vaalit: "Vaalit ja politiikka", matkakohteet: "Maantieto",
  kaupungit: "Suomen kaupungit", juhlat: "Juhlat", elokuvat: "Elokuvat", henkilot: "Tähdet ja legendat",
};

const VIIKONPAIVA = ["su", "ma", "ti", "ke", "to", "pe", "la"];
const lyhytPaiva = (iso: string) => { const [, kk, pv] = iso.split("-").map(Number); return `${VIIKONPAIVA[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${pv}.${kk}.`; };

async function valitse(peli: Parameters<typeof alyPeli>[0], q: Haku): Promise<{ t: Tehtava | null; linkkiVirhe: boolean }> {
  const tanaan = helsinginPaiva().iso;
  const taso = onSokkeloTaso(yksi(q.taso)) ? (yksi(q.taso) as "helppo") : "helppo";
  const tunniste = yksi(q.t);
  if (tunniste) {
    const t = await tehtavaTunnisteesta(peli, tunniste.slice(0, 400));
    if (t) return { t, linkkiVirhe: false };
    return { t: await paivanTehtava(peli, tanaan, taso), linkkiVirhe: true };
  }
  const k = yksi(q.k);
  if (peli === "kahvisudoku") {
    const [koko, sudokunTaso] = [lueKoko(yksi(q.koko)) ?? 6, lueTaso(yksi(q.taso)) ?? "helppo"];
    return { t: k ? sudokuTehtava(koko, sudokunTaso, siemenAvaimesta(`vapaa:${k.slice(0, 80)}`), null) : paivanSudoku(tanaan, koko, sudokunTaso), linkkiVirhe: false };
  }
  const aihe = yksi(q.aihe);
  if (k || aihe) {
    const t = await vapaaTehtava(peli, { aihe, siemen: `${k ?? Math.random()}:${peli}:${aihe ?? ""}`.slice(0, 80), taso, ohita: yksi(q.ohita), valinta: yksi(q.v), iso: tanaan });
    if (t) return { t, linkkiVirhe: false };
  }
  const pv = yksi(q.pv);
  const paiva = pv && /^\d{4}-\d{2}-\d{2}$/.test(pv) && [0, 1].includes(paivaEro(tanaan, pv)) ? pv : tanaan;
  return { t: await paivanTehtava(peli, paiva, taso), linkkiVirhe: false };
}

export async function generateMetadata({ params, searchParams }: { params: Promise<{ peli: string }>; searchParams: Promise<Haku> }): Promise<Metadata> {
  const peli = peliOsoitteesta((await params).peli);
  const q = await searchParams;
  if (!peli) return {};
  const nimi = alyPeli(peli).nimi, tietopeli = !onAlypeli(peli), perhe = tietopeli ? "Tietopelit" : "Älypelit", perheessa = tietopeli ? "Tietopeleissä" : "Älypeleissä";
  const versio = ["t", "k", "v", "aihe", "pv", "taso", "koko", "uusi", "l", "j", "tulos", "paluu"].some((x) => q[x] !== undefined);
  return {
    title: peli === "sanaetsiva" ? `${SANAETSIVA.seoOtsikko} | Tietoniekka` : peli === "kahvisudoku" ? KAHVISUDOKU.hakuotsikko : `${nimi} – ${perhe} | Tietoniekka`,
    description: peli === "sanaetsiva" ? SANAETSIVA.kuvaus : peli === "kahvisudoku" ? KAHVISUDOKU.hakukuvaus : peli === "kerrostalokyttaaja" ? "Rakenna talo joka pihan viereen niin, etteivät naapurit näe toisiaan. Uusi päättelypulma joka päivä, kolme vaikeustasoa." : `Pelaa päivän ${nimi}-pulma Tietoniekan ${perheessa}. Uusi tehtävä joka päivä.`,
    alternates: { canonical: alyHref(peli) },
    robots: !auki(peli) || versio ? { index: false, follow: true } : undefined,
    /* og:url = jaettu osoite (?t= ja ?j=), jotta vastaanottaja saa saman tehtävän; kuvassa ei ratkaisua. */
    ...jakoMeta({ title: peli === "sanaetsiva" ? nimi : `${nimi} – ${perhe}`, description: peli === "sanaetsiva" ? SANAETSIVA.lause : peli === "kahvisudoku" ? KAHVISUDOKU.lause : peli === "kerrostalokyttaaja" ? "Saatko talot piiloon Mikon katseilta?" : `Kokeile samaa pulmaa Tietoniekan ${perheessa}.`, url: jakoOsoite(alyHref(peli), q, ["t"]), kuva: `/og/sivu/alypelit-${peli}` }),
  };
}

export default async function AlyPeliSivu({ params, searchParams }: { params: Promise<{ peli: string }>; searchParams: Promise<Haku> }) {
  const peli = peliOsoitteesta((await params).peli);
  if (!peli || !auki(peli)) notFound();
  const q = await searchParams;
  const paluu = yksi(q.paluu);
  const kokoelma = paluu && KOKOELMAT[paluu] ? { href: `/kokoelma/${paluu}`, nimi: KOKOELMAT[paluu] } : null;
  /* Sanaetsivässä on vain päivän tehtävä, joten osoitteen valinnat (?pv=, ?t=, ?k=) eivät vaikuta. */
  if (peli === "sanaetsiva") {
    const t = sanaetsivaTehtava(helsinginPaiva().iso);
    const k = (AIHEEN_KOKOELMAT[t.aihe] ?? []).map(kokoelmaKortti).find((x) => x && x.avoin !== false);
    return (
      <PeliKehys iho="tumma" className="aly aly-pk">
        <SanaetsivaClient t={t} paivaTeksti={lyhytPaiva(t.paiva)} aiheesta={k ? { nimi: k.nimi, href: k.href } : null} kokoelma={kokoelma} jatko={<PelinJalkeen peli="muu:sanaetsiva" />} seuraavaPeli={<SeuraavaPeli peli="muu:sanaetsiva" />} />
      </PeliKehys>
    );
  }
  const { t, linkkiVirhe } = await valitse(peli, q);
  if (!t || t.peli === "sanaetsiva") notFound();
  /* Vastaus edellisen tuloksen kortista kuuluu aina tunnisteen tehtävään. */
  const valinta = yksi(q.t) && !linkkiVirhe ? numeroValinta(q, 81) : null;
  const jatkoon = { alku: valinta && valinta - 1, seuraavaPeli: <SeuraavaPeli peli={`muu:${peli}`} ei={t.tunniste} /> };
  if (t.peli === "kerrostalokyttaaja") {
    return (
      <PeliKehys iho="tumma" className="aly aly-pk">
        <KerrostaloSivu t={t} paiva={t.paiva ?? helsinginPaiva().iso} kiintea={!t.paiva || onSokkeloTaso(yksi(q.taso))} aiheet={[]} {...jatkoon} kokoelma={kokoelma} linkkiVirhe={linkkiVirhe} jatko={<PelinJalkeen peli="muu:kerrostalokyttaaja" />} />
      </PeliKehys>
    );
  }
  if (t.peli === "kahvisudoku") {
    return (
      <PeliKehys iho="tumma" className="aly aly-pk ksu-pk">
        <KahvisudokuSivu t={t} kiintea={!!(yksi(q.t) || yksi(q.koko) || yksi(q.taso)) || !t.paiva} uusi={!!yksi(q.uusi)} aiheet={[]} {...jatkoon} kokoelma={kokoelma} linkkiVirhe={linkkiVirhe} jatko={<PelinJalkeen peli="muu:kahvisudoku" />} />
      </PeliKehys>
    );
  }
  return (
    <PeliKehys iho="tumma" className="aly aly-pk">
      <AlyPeliClient t={t} aiheet={valittavatAiheet(peli)} kokoelma={kokoelma} linkkiVirhe={linkkiVirhe} jatko={<PelinJalkeen peli={`muu:${peli}`} />} {...jatkoon} />
    </PeliKehys>
  );
}
