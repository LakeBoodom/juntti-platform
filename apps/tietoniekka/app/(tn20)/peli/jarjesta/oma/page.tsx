// Laadullinen järjestyspakka henkilösivulta (TOTEUTUSBRIEF_LAADULLINEN_JARJESTYS_2026_10_04.md):
// /peli/jarjesta/oma?a=<attr_key>&h=<celebrity-id:t>&p=<henkilön slug>. Täsmälleen ne henkilöt, jotka
// henkilösivun kortti näytti. Parametrisivu → ei indeksoida (henkilösivu on indeksoitava sisältö).
import type { Metadata } from "next";
import { jakoMeta, jakoOsoite, jaettuTulos } from "@/lib/jakoMeta";
import { esikatselu } from "@/lib/esikatselu";
import { getSupabase } from "@/lib/supabase";
import { arvoTeksti, haeLaatuArvot, haeLaatuDefit } from "@/lib/laadullinen";
import { fiPvm, parsePvm } from "@/lib/henkilo";
import { haeHenkiloIdt } from "@/lib/ikajarjestys";
import { puraRivi } from "@/lib/jarjesta/lyhytRivi";
import { henkiloSlug } from "@/lib/henkiloSlug";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import { PILOTTI, onPilotissa } from "@/lib/henkilohaaste/vaitteet";
import { henkiloKuva } from "@/lib/henkilokuvat";
import OmaJarjestysClient, { type OmaKohde } from "./OmaJarjestysClient";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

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
    return (
      <PeliKehys iho="tumma">
        <Pelipalkki iho="tumma" peli="Laita järjestykseen" koti={{ href: "/kokoelma/tunnetut-henkilot", nimi: "Tähdet ja legendat" }} />
        <main className="tk-page">
          <p className="tk-loading" role="alert">
            Tätä järjestystä ei löytynyt. <a href={p ? `/henkilo/${p}` : "/kokoelma/tunnetut-henkilot"}>Takaisin</a>
          </p>
        </main>
      </PeliKehys>
    );
  }
  const [arvot, { data: celebs }] = await Promise.all([
    haeLaatuArvot(sb, [a], ids),
    sb.from("celebrities").select("id, name, image_url, trivia_quiz_id").in("id", ids),
  ]);
  const henkilot = new Map(((celebs ?? []) as Array<{ id: string; name: string; image_url: string | null; trivia_quiz_id: string | null }>).map((c) => [c.id, c]));
  const kohteet: OmaKohde[] = (arvot.get(a) ?? [])
    .filter((x) => henkilot.has(x.celebId))
    .map((x) => {
      const c = henkilot.get(x.celebId)!;
      return { id: c.id, name: c.name, role: "", image_url: c.image_url, value: x.value, valueLabel: arvoTeksti(def, x) };
    });
  // Sekoitus palvelimella (ei Math.randomia renderissä → ei hydraatiovirhettä, ks. Ikäjärjestys).
  for (let i = kohteet.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kohteet[i], kohteet[j]] = [kohteet[j], kohteet[i]];
  }
  const asOf = parsePvm((arvot.get(a) ?? []).map((x) => x.asOf).filter(Boolean).sort().pop() ?? null);
  const oma = p ? [...henkilot.values()].find((c) => henkiloSlug(c.name) === p) : null;
  return (
    <OmaJarjestysClient
      attr={a}
      jatko={<PelinJalkeen peli="muu:jarjesta-oma" />}
      haaste={oma && onPilotissa(p) ? { slug: p!, nimi: oma.name, kuva: henkiloKuva(oma.image_url), visaId: oma.trivia_quiz_id ?? "", peleja: PILOTTI[p!].peleja } : null}
      otsikko={def.otsikko.charAt(0).toUpperCase() + def.otsikko.slice(1)}
      ylin={def.akseli[0]}
      alin={def.akseli[1]}
      direction={def.winner === "high" ? "desc" : "asc"}
      kohteet={kohteet}
      kaverinTulos={(() => { const t = jaettuTulos(sp.tulos); return t && t.kaikki === kohteet.length ? t : null; })()}
      tilastot={asOf ? `Tilastot: ${fiPvm(asOf)}` : null}
      takaisin={oma ? { href: `/henkilo/${p}`, nimi: oma.name } : { href: "/kokoelma/tunnetut-henkilot", nimi: "Tähdet ja legendat" }}
    />
  );
}
