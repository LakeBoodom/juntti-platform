// YHDISTÄ — julkaistu sisältö taulusta yhdista_erat ja yhdista_parit, vain palvelimella (RLS ilman käytäntöjä: selain ei lue
// tauluja). Vain status = published kummastakin taulusta. Kuvat samasta paikasta kuin Kumpi?-pelissä: ei Wikimedian
// osoitteita eikä elokuvien ja sarjojen julisteita, ja paitaa ei käytetä, koska seuran väri voisi paljastaa vastauksen.
import { haeKumpiData } from "@/lib/kumpi/data";
import { entiteetinKuva } from "@/lib/promo/kumpikuvat";
import { palveluAsiakas } from "@/lib/saaniekka/data";
import type { Eratyyppi, Taso } from "./tyypit";

const TTL_MS = 10 * 60 * 1000;

type PariRivi = { id: string; kohde: string; fakta: string; kohde_entity: string | null; fakta_entity: string | null; status: string };
type EraRivi = { id: string; avain: string; kokoelma: string; nimi: string; kysymys: string; taso: Taso; fakta_kuvana: boolean; yhdista_parit: PariRivi[] };

export async function lataaErat(): Promise<Eratyyppi[]> {
  const sb = palveluAsiakas();
  if (!sb) return [];
  const [{ data, error }, kumpi] = await Promise.all([
    sb.from("yhdista_erat").select("id, avain, kokoelma, nimi, kysymys, taso, fakta_kuvana, yhdista_parit(id, kohde, fakta, kohde_entity, fakta_entity, status)")
      .eq("status", "published").eq("yhdista_parit.status", "published").order("id"),
    haeKumpiData(),
  ]);
  if (error) throw new Error(error.message);
  const kuva = entiteetinKuva(kumpi);
  return (data as unknown as EraRivi[]).map((e) => {
    const parit = [...e.yhdista_parit].sort((a, b) => a.id.localeCompare(b.id)).map((p) => ({
      id: p.id, kohde: p.kohde, fakta: p.fakta,
      kuva: kuva(p.kohde_entity), faktaKuva: e.fakta_kuvana ? kuva(p.fakta_entity) : null,
    }));
    return {
      id: e.id, avain: e.avain, kokoelma: e.kokoelma, nimi: e.nimi, kysymys: e.kysymys, taso: e.taso, kuvana: e.fakta_kuvana,
      // Kuvaerän fakta on pelkkä kuva: ilman kuvaa pari ei kelpaa.
      parit: e.fakta_kuvana ? parit.filter((p) => p.faktaKuva) : parit,
    };
  });
}

let muisti: { aika: number; lupaus: Promise<Eratyyppi[]> } | null = null;

/** Julkaistut erätyypit, muistettu prosessissa kymmenen minuuttia. Virhe ei jää muistiin. */
export function haeErat(): Promise<Eratyyppi[]> {
  if (muisti && Date.now() - muisti.aika < TTL_MS) return muisti.lupaus;
  const lupaus = lataaErat().catch((e) => {
    console.error("yhdista:", e instanceof Error ? e.message : e);
    muisti = null;
    return [];
  });
  muisti = { aika: Date.now(), lupaus };
  return lupaus;
}
