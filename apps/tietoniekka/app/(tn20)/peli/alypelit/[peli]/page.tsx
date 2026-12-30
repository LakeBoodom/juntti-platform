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
import { helsinginPaiva } from "@/lib/aika";
import { ALYPELIT_SIVU, alypelitNakyvissa, alyPeli, alypelitNyt, onAlyPeli, onSokkeloTaso } from "@/lib/alypelit/pelit";
import { paivaEro, paivanTehtava, tehtavaTunnisteesta, vapaaTehtava, vapaatTunnisteet, valittavatAiheet, type Tehtava } from "@/lib/alypelit/paiva";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import "../alypelit.css";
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
  const { peli } = await params;
  const q = await searchParams;
  if (!onAlyPeli(peli)) return {};
  const nimi = alyPeli(peli).nimi;
  const versio = ["t", "k", "v", "aihe", "pv", "taso", "l", "j", "tulos", "paluu"].some((x) => q[x] !== undefined);
  return {
    title: `${nimi} – Älypelit | Tietoniekka`,
    description: peli === "kerrostalokyttaaja" ? "Rakenna talo joka pihan viereen niin, etteivät naapurit näe toisiaan. Uusi päättelypulma joka päivä, kolme vaikeustasoa." : `Pelaa päivän ${nimi}-pulma Tietoniekan Älypeleissä. Uusi tehtävä joka päivä, ei kirjautumista.`,
    alternates: { canonical: `${ALYPELIT_SIVU}/${peli}` },
    robots: !auki(peli) || versio ? { index: false, follow: true } : undefined,
    /* og:url = jaettu osoite (?t= ja ?j=), jotta vastaanottaja saa saman tehtävän; kuvassa ei ratkaisua. */
    ...jakoMeta({ title: `${nimi} – Älypelit`, description: peli === "kerrostalokyttaaja" ? "Saatko talot piiloon Mikon katseilta?" : "Kokeile samaa pulmaa Tietoniekan Älypeleissä.", url: jakoOsoite(`${ALYPELIT_SIVU}/${peli}`, q, ["t"]), kuva: `/og/sivu/alypelit-${peli}` }),
  };
}

export default async function AlyPeliSivu({ params, searchParams }: { params: Promise<{ peli: string }>; searchParams: Promise<Haku> }) {
  const { peli } = await params;
  if (!onAlyPeli(peli) || !auki(peli)) notFound();
  const q = await searchParams;
  const { t, linkkiVirhe } = await valitse(peli, q);
  if (!t) notFound();
  const paluu = yksi(q.paluu);
  const kokoelma = paluu && KOKOELMAT[paluu] ? { href: `/kokoelma/${paluu}`, nimi: KOKOELMAT[paluu] } : null;
  if (t.peli === "kerrostalokyttaaja") {
    return (
      <PeliKehys iho="tumma" className="aly aly-pk">
        <KerrostaloSivu t={t} paiva={t.paiva ?? helsinginPaiva().iso} kiintea={!t.paiva || onSokkeloTaso(yksi(q.taso))} aiheet={[]} vapaat={[]} kokoelma={kokoelma} linkkiVirhe={linkkiVirhe} jatko={<PelinJalkeen peli="muu:kerrostalokyttaaja" />} />
      </PeliKehys>
    );
  }
  return (
    <PeliKehys iho="tumma" className="aly aly-pk">
      <AlyPeliClient t={t} aiheet={valittavatAiheet(peli, helsinginPaiva().iso)} kokoelma={kokoelma} linkkiVirhe={linkkiVirhe} jatko={<PelinJalkeen peli="muu:alypelit" />}
        vapaat={vapaatTunnisteet(peli, helsinginPaiva().iso, t.peli === "sanasokkelo" ? t.sokkelo.taso : "helppo")} />
    </PeliKehys>
  );
}
