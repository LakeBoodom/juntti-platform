// Laadullinen järjestyspakka henkilösivulta (TOTEUTUSBRIEF_LAADULLINEN_JARJESTYS_2026_10_04.md):
// /peli/jarjesta/oma?a=<attr_key>&h=<celebrity-id:t>&p=<henkilön slug>. Täsmälleen ne henkilöt, jotka
// henkilösivun kortti näytti. Parametrisivu → ei indeksoida (henkilösivu on indeksoitava sisältö).
import type { Metadata } from "next";
import { jakoMeta, jakoOsoite, jaettuTulos } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import { getSupabase } from "@/lib/supabase";
import { arvoTeksti, haeLaatuArvot, haeLaatuDefit } from "@/lib/laadullinen";
import { fiPvm, parsePvm } from "@/lib/henkilo";
import { haeHenkiloIdt } from "@/lib/jarjesta/henkilot";
import { puraRivi } from "@/lib/jarjesta/lyhytRivi";
import { henkiloSlug } from "@/lib/henkiloSlug";
import { PILOTTI, onPilotissa } from "@/lib/henkilohaaste/vaitteet";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { lyhytId, sekoitettu } from "@/lib/alypelit/jako";
import type { RiviKohde } from "@/lib/alypelit/tyypit";
import { ALOITUS, napit } from "@/lib/jarjesta/rivipeli";
import { kuvatKaikille } from "@/lib/jarjesta/rivit";
import RiviPeli, { EiRivia } from "@/components/tn20/jarjesta/RiviPeli";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

const TAHDET = { href: "/kokoelma/tunnetut-henkilot", nimi: "Tähdet ja legendat" };

export const dynamic = "force-dynamic";
/* Ilman omaa openGraphia og:url oli juuren SITE_URL → Facebook vei kaverin etusivulle (Heikki 23.10.2026).
   og:url = jaettu pakka parametreineen (a, h, p). */
export async function generateMetadata({ searchParams }: { searchParams: Sp }): Promise<Metadata> {
  const sp = await searchParams;
  /* Esikatselukortti (v4 §4): "{pakan otsikko} – järjestyspeli", sama kortti tulokselle. */
  const sb = getSupabase();
  const def = sb && typeof sp.a === "string" ? (await haeLaatuDefit(sb)).get(sp.a) : undefined;
  const nimi = def ? def.otsikko.charAt(0).toUpperCase() + def.otsikko.slice(1) : "Laita järjestykseen";
  return {
    title: "Laita järjestykseen | Tietoniekka",
    robots: { index: false, follow: true },
    ...jakoMeta({ ...esikatselu({ nimi, muoto: "jarjesta", lause: "Laita kortit oikeaan järjestykseen." }), url: jakoOsoite("/peli/jarjesta/oma", sp, ["a", "r", "h", "p", "tulos"]), kuva: "/og/sivu/ikajarjestys" }),
  };
}

type Sp = Promise<Record<string, string | string[] | undefined>>;

export default async function OmaJarjestysPage({ searchParams }: { searchParams: Sp }) {
  const sp = await searchParams;
  const a = typeof sp.a === "string" ? sp.a : "";
  /* Jaettu linkki: ?r= (lyhyt), henkilösivun kortti: ?h=. */
  const lyhyt = puraRivi(sp.r);
  const ids = lyhyt ? await haeHenkiloIdt(lyhyt) : (typeof sp.h === "string" ? sp.h.split(",") : []).filter((x) => /^[0-9a-f-]{36}$/i.test(x)).slice(0, 10);
  const p = typeof sp.p === "string" ? sp.p : null;
  const sb = getSupabase();
  const defit = sb ? await haeLaatuDefit(sb) : new Map();
  const def = defit.get(a);
  if (!sb || !def || ids.length < 3) {
    return <EiRivia koti={p ? { href: `/henkilo/${p}`, nimi: "Takaisin" } : TAHDET} />;
  }
  const [arvot, { data: celebs }] = await Promise.all([
    haeLaatuArvot(sb, [a], ids),
    sb.from("celebrities").select("id, name, image_url, trivia_quiz_id").in("id", ids),
  ]);
  const henkilot = new Map(((celebs ?? []) as Array<{ id: string; name: string; image_url: string | null; trivia_quiz_id: string | null }>).map((c) => [c.id, c]));
  const vuosi = def.akseli[0] === "Ensin", nouseva = def.winner === "low" || vuosi;
  const kohteet: RiviKohde[] = (arvot.get(a) ?? [])
    .filter((x) => henkilot.has(x.celebId))
    .map((x) => {
      const c = henkilot.get(x.celebId)!;
      /* Vuosimittareissa (pm_start, pres_start epoch-sekunteina, mp_first_year vuosina) kortin arvo on vuosi. */
      const v = vuosi && Math.abs(x.value) > 4000 ? new Date(x.value * 1000).getUTCFullYear() : x.value;
      return { id: lyhytId(c.id), nimi: c.name, arvo: nouseva ? v : -v, teksti: vuosi ? String(v) : arvoTeksti(def, x), kuva: henkiloKuva(c.image_url) };
    });
  if (kohteet.length <= ALOITUS) return <EiRivia koti={TAHDET} />;
  /* Jaetun linkin järjestys säilyy, henkilösivulta tultaessa rivi sekoitetaan. */
  const jarjestys = ids.map(lyhytId);
  const alku = lyhyt ? kohteet.sort((x, y) => jarjestys.indexOf(x.id) - jarjestys.indexOf(y.id)) : sekoitettu(kohteet, Math.random);
  const asOf = parsePvm((arvot.get(a) ?? []).map((x) => x.asOf).filter(Boolean).sort().pop() ?? null);
  const oma = p ? [...henkilot.values()].find((c) => henkiloSlug(c.name) === p) : null;
  const otsikko = def.otsikko.charAt(0).toUpperCase() + def.otsikko.slice(1);
  const t = jaettuTulos(sp.tulos);
  return (
    <RiviPeli
      tiedot={{ nimi: otsikko, href: "/peli/jarjesta/oma", kysymys: "Mihin {n} sijoittuu?", ...napit(vuosi, nouseva), lause: `${otsikko}.`, kirjaus: { pelimuoto: "jarjesta_oma", avain: a } }}
      alku={kuvatKaikille(alku)}
      slug={null}
      takaisin={oma ? { href: `/henkilo/${p}`, nimi: oma.name } : null}
      kaverinTulos={t?.kaikki === kohteet.length - ALOITUS ? t : null}
      haaste={oma && onPilotissa(p) ? { slug: p!, nimi: oma.name, kuva: henkiloKuva(oma.image_url), visaId: oma.trivia_quiz_id ?? "", peleja: PILOTTI[p!].peleja } : null}
      alaviite={asOf ? `Tilastot: ${fiPvm(asOf)}` : null}
      seuraava={<SeuraavaPeli peli="muu:jarjesta-oma" henkilo={oma && onPilotissa(p) ? p : null} />}
      jatko={<PelinJalkeen peli="muu:jarjesta-oma" />}
    />
  );
}
