// ÄLYPELIT — pelisivu /peli/alypelit/<peli> (Älypelit 1.0, Heikki 18.12.2026). Ei aloitusvalikkoa: tehtävä alkaa heti.
// Tehtävän valinta: ?t= jaettu tai kokoelman tehtävä (tunniste) → ?aihe=/?k= vapaa peli (?v= selaimen valitsema
// pelaamaton tehtävä, hyväksytään vain jos se ei ole varattu päivän peleille) → ?pv= hubin päivä (eilinen ja
// tämä päivä kelpaavat, jotta keskiyön yli avattu nosto ja eilen saatu haaste pysyvät samoina) → päivän tehtävä.
// Päivä-, jako- ja vapaat versiot ovat noindex; canonical on pelin perusosoite.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import AlyPeliClient from "@/components/tn20/alypelit/AlyPeliClient";
import { helsinginPaiva } from "@/lib/aika";
import { ALYPELIT_SIVU, alypelitNakyvissa, alyPeli, onAlyPeli, onSokkeloTaso } from "@/lib/alypelit/pelit";
import { paivaEro, paivanTehtava, tehtavaTunnisteesta, vapaaTehtava, vapaatTunnisteet, valittavatAiheet, type Tehtava } from "@/lib/alypelit/paiva";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import "../alypelit.css";

export const dynamic = "force-dynamic";

type Haku = Record<string, string | string[] | undefined>;
const yksi = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

/** Kokoelmat, joista Älypeliin voi tulla (pilotit + 03-SISÄLTÖ). Paluu vain tunnettuihin osoitteisiin. */
const KOKOELMAT: Record<string, string> = {
  luonto: "Luonto", euroviisut: "Euroviisut", nostalgia: "Nostalgia", vaalit: "Vaalit ja politiikka", matkakohteet: "Maantieto",
  kaupungit: "Suomen kaupungit", juhlat: "Juhlat", elokuvat: "Elokuvat", henkilot: "Tunnetut henkilöt",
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
    description: `Pelaa päivän ${nimi}-pulma Tietoniekan Älypeleissä. Uusi tehtävä joka päivä, ei kirjautumista.`,
    alternates: { canonical: `${ALYPELIT_SIVU}/${peli}` },
    robots: !alypelitNakyvissa() || versio ? { index: false, follow: true } : undefined,
    /* og:url = jaettu osoite (?t= ja ?j=), jotta vastaanottaja saa saman tehtävän; kuvassa ei ratkaisua. */
    ...jakoMeta({ title: `${nimi} – Älypelit`, description: "Kokeile samaa pulmaa Tietoniekan Älypeleissä.", url: jakoOsoite(`${ALYPELIT_SIVU}/${peli}`, q, ["t"]), kuva: `/og/sivu/alypelit-${peli}` }),
  };
}

export default async function AlyPeliSivu({ params, searchParams }: { params: Promise<{ peli: string }>; searchParams: Promise<Haku> }) {
  const { peli } = await params;
  if (!onAlyPeli(peli) || !alypelitNakyvissa()) notFound();
  const q = await searchParams;
  const { t, linkkiVirhe } = await valitse(peli, q);
  if (!t) notFound();
  const paluu = yksi(q.paluu);
  /* Kahvitauko (19.12.2026): ?paluu=kahvitauko-<pvm> vie takaisin samaan painokseen. */
  const kt = paluu?.match(/^kahvitauko(?:-(\d{4}-\d{2}-\d{2}))?$/);
  const kokoelma = kt ? { href: kt[1] ? `/kahvitauko/${kt[1]}` : "/kahvitauko", nimi: "Kahvitauko", paluu: kt[0] }
    : paluu && KOKOELMAT[paluu] ? { href: `/kokoelma/${paluu}`, nimi: KOKOELMAT[paluu], paluu } : null;
  return (
    <PeliKehys iho="tumma" className="aly aly-pk">
      <AlyPeliClient t={t} aiheet={valittavatAiheet(peli, helsinginPaiva().iso)} kokoelma={kokoelma} linkkiVirhe={linkkiVirhe}
        vapaat={vapaatTunnisteet(peli, helsinginPaiva().iso, t.peli === "sanasokkelo" ? t.sokkelo.taso : "helppo")} />
    </PeliKehys>
  );
}
