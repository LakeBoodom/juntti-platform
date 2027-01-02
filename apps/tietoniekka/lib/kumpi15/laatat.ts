// KUMPI? · KOLME ELÄMÄÄ — vastauskorttien kuvat, vain palvelimella. Kuvat samasta paikasta kuin promoissa
// (lib/promo/kumpikuvat.ts): valokuva, lippu, vaakuna tai pelipaita, ja aina molemmille samaa lajia. Jos toiselta puuttuu
// kuva, molemmat saavat saman varalaatan: henkilösiluetti, levy tai sarjan kuvake. Tapahtumilla ja yrityksillä ei ole
// laattaa (Claude Design). Elokuvien ja sarjojen julisteita ei käytetä (Heikki 27.12.2026).
import { kumpiKohteet } from "@/lib/promo/kumpikuvat";
import { haeKumpiData } from "@/lib/kumpi/data";
import type { KumpiKysymys as Peruskysymys } from "@/lib/kumpi/tyypit";
import type { KumpiKysymys, Laatta, PeliPari } from "./tyypit";

const HENKILOT = new Set(["person", "player"]);
const LEVYT = new Set(["song", "eurovision_entry", "artist"]);
const ILMAN = new Set(["event", "company"]);
/** Levyn etiketin värit parin kahdelle kortille. */
const ETIKETIT = ["#B6FF3C", "#E5533F"] as const;

let lajit: { data: object; kartta: Map<string, string> } | null = null;

export const peliPari = async (q: KumpiKysymys, seura?: string): Promise<PeliPari> => ({ ...q, laatat: await parinLaatat(q, q.mittari.ikoni, seura) });

/** ikoni = sarjan kuvake, null = ei kuvaketta (Päivän Kumpi?). */
export async function parinLaatat(q: Peruskysymys, ikoni: string | null, seura?: string): Promise<[Laatta, Laatta] | null> {
  const [data, kohteet] = await Promise.all([haeKumpiData(), kumpiKohteet(q, seura)]);
  if (data && lajit?.data !== data) lajit = { data, kartta: new Map(data.entities.map((e) => [e.id, e.kind])) };
  const [a, b] = kohteet;
  let laatat: [Laatta, Laatta] | null = null;
  if (a.kuva && b.kuva) laatat = [{ laji: "kuva", ...a.kuva }, { laji: "kuva", ...b.kuva }];
  else if (a.paita && b.paita) laatat = [{ laji: "paita", varit: a.paita }, { laji: "paita", varit: b.paita }];
  else {
    const l = q.vaihtoehdot.map((v) => lajit?.kartta.get(v.id));
    if (l.every((k) => k && HENKILOT.has(k))) laatat = [{ laji: "henkilo" }, { laji: "henkilo" }];
    else if (l.every((k) => k && LEVYT.has(k))) laatat = [{ laji: "levy", vari: ETIKETIT[0] }, { laji: "levy", vari: ETIKETIT[1] }];
    else if (ikoni && l.every((k) => k && !ILMAN.has(k))) laatat = [{ laji: "ikoni" }, { laji: "ikoni" }];
  }
  return laatat;
}
