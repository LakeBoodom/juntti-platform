// TIETONIEKKA 2.0 — /visa/<slug> = visan kanoninen osoite (julkaisu 31.8.2026).
// Ohut kääre pelinäkymän ympärille: sama server-loader ja sama GameClient kuin
// /peli?visa=<slug>, mutta siisti polku hakukoneille ja jaettaville linkeille.
// 1.0:n /visa/<slug>-sivut (staattinen intro + "Aloita"-nappi) korvautuivat
// tällä — vanhat osoitteet toimivat sellaisenaan, koska slugit ovat samat.
//
// SEO-erä A4 (2.10.2026): ISR 3600. Sivu EI lue searchParamsia (se tekisi siitä dynaamisen);
// parametrilliset pyynnöt (?tulos=, ?paivan_visa=1, ?hero=) ohjataan middlewaressa sisäisesti
// dynaamiseen /peli?visa=<slug>&…-reittiin. Ks. middleware.ts.
//
// Yksi sivu henkilöä kohden (brief 11.12.2026): henkilövisan parametriton /visa/<slug> ohjataan pysyvästi henkilösivulle,
// jossa visa alkaa ensimmäisestä kysymyksestä. Tänne tulevat vain parametrittomat pyynnöt (middleware), joten pelinäkymä
// (?aloita=1), jaetut tulokset (?tulos=) ja Päivän visa (?paivan_visa=1) eivät ohjaudu. Next antaa pysyvälle ohjaukselle
// koodin 308, jonka Google käsittelee kuten 301:n (sama kuin sivuston muissa pysyvissä ohjauksissa).
import PeliPage, { generateMetadata as peliMetadata } from "../../peli/page";
import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { haeHenkiloVisat } from "@/lib/henkiloVisat";

async function henkilosivu(slug: string): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.from("quizzes").select("id").eq("slug", slug).eq("status", "published").maybeSingle<{ id: string }>();
  return data ? (await haeHenkiloVisat()).get(data.id) ?? null : null;
}

export const revalidate = 3600;
/* Ilman generateStaticParamsia dynaaminen segmentti renderöidään joka pyynnöllä (ei ISR:ää).
   Tyhjä lista = sivut generoidaan ensimmäisellä käynnillä ja välimuistitetaan. */
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (await henkilosivu(decodeURIComponent(slug))) return {};
  return peliMetadata({ searchParams: Promise.resolve({ visa: decodeURIComponent(slug) }) });
}

export default async function VisaPage({ params }: Props) {
  const { slug } = await params;
  const henkilo = await henkilosivu(decodeURIComponent(slug));
  if (henkilo) permanentRedirect(henkilo);
  return PeliPage({ searchParams: Promise.resolve({ visa: decodeURIComponent(slug) }) });
}
