// HENKILÖHAASTEEN DATA (pilotti 12.12.2026): väitteet (vaitteet.ts), Kumpi?-parit kannan tilastoista ja pilotin muut
// henkilöt. Kutsutaan lib/henkilo.ts:stä, jossa visan vuotolista on valmiina.
import type { SupabaseClient } from "@supabase/supabase-js";
import { henkiloKuva } from "@/lib/henkilokuvat";
import { henkiloSlug } from "@/lib/henkiloSlug";
import { nimiVuotaa, type Vuotolista } from "@/lib/vuotolista";
import { PILOTTI, kaksiKysymykset, poisMittarit } from "./vaitteet";
import type { HaasteData, HaasteHenkilo, KumpiPari } from "./tyypit";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Sb = SupabaseClient<any, any, any>;

type Henkilo = { id: string; name: string; image_url: string | null; birth_date: string | null; laji: string | null; trivia_quiz_id: string | null; priority: number | null };

/** Kysymys ja yksikkö. Vain lopulliset tai tilastoidut lukumäärät, ei ikää (näkyy sivulla). */
const MITTARIT: Record<string, { kysymys: string; yksikko: string }> = {
  nhl_goals: { kysymys: "Kummalla on enemmän NHL-maaleja?", yksikko: "maalia" },
  nhl_points: { kysymys: "Kummalla on enemmän NHL-pisteitä?", yksikko: "pistettä" },
  nhl_games: { kysymys: "Kummalla on enemmän NHL-otteluita?", yksikko: "ottelua" },
  liiga_points: { kysymys: "Kummalla on enemmän Liiga-pisteitä?", yksikko: "pistettä" },
  liiga_games: { kysymys: "Kummalla on enemmän Liiga-otteluita?", yksikko: "ottelua" },
};
const PAREJA = 4;

type Arvo = { v: number; asOf: string };

const luku = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
const fi = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return `${d}.${m}.${y}`; };

/** Pelaaja voi yhä pelata, jos hän on alle 42-vuotias → arvo muuttuu, joten pieni ero ei kelpaa. */
const voiMuuttua = (h: Henkilo, vuosi: number) => !h.birth_date || vuosi - Number(h.birth_date.slice(0, 4)) < 42;

async function kumpiParit(sb: Sb, o: { oma: Henkilo; focal: string; kaikki: Henkilo[]; lista: Vuotolista; vastausLuvut: Set<number>; pois: Set<string>; vuosi: number; rnd: () => number; sekoita: <T>(a: T[], rnd: () => number) => T[] }): Promise<KumpiPari[]> {
  const omaKuva = henkiloKuva(o.oma.image_url);
  if (!omaKuva) return [];
  const pelaajat = new Map(o.kaikki.filter((x) => x.laji === o.oma.laji).map((x) => [x.id, x]));
  pelaajat.set(o.oma.id, o.oma);
  const { data } = await sb
    .from("fact_attributes")
    .select("attr_key, num_value, as_of, fact_entities!inner(celebrity_id)")
    .in("attr_key", Object.keys(MITTARIT))
    .eq("scope", "")
    .not("num_value", "is", null)
    .in("fact_entities.celebrity_id", [...pelaajat.keys()]);
  /* Sama henkilö voi olla kannassa sekä henkilönä että pelaajana → uusin arvo. */
  const arvot = new Map<string, Map<string, Arvo>>();
  for (const r of (data ?? []) as unknown as Array<{ attr_key: string; num_value: number | string; as_of: string | null; fact_entities: { celebrity_id: string } }>) {
    const m = arvot.get(r.attr_key) ?? new Map<string, Arvo>();
    arvot.set(r.attr_key, m);
    const id = r.fact_entities.celebrity_id;
    const asOf = (r.as_of ?? "").slice(0, 10);
    const vanha = m.get(id);
    if (!vanha || asOf > vanha.asOf) m.set(id, { v: Number(r.num_value), asOf });
  }

  type Ehdokas = { attr: string; b: Henkilo; kuva: string; oma: Arvo; muu: Arvo; ero: number; omaVoittaa: boolean };
  const ehdokkaat: Ehdokas[] = [];
  for (const [attr, m] of arvot) {
    const oma = m.get(o.oma.id);
    if (!oma || o.pois.has(attr) || o.vastausLuvut.has(oma.v)) continue;
    for (const [id, muu] of m) {
      const b = pelaajat.get(id)!;
      const kuva = id === o.oma.id ? null : henkiloKuva(b.image_url);
      if (!kuva || oma.v === muu.v || nimiVuotaa(b.name, o.lista)) continue;
      const suhde = Math.min(oma.v, muu.v) / Math.max(oma.v, muu.v);
      if (suhde > 0.95 && (voiMuuttua(o.oma, o.vuosi) || voiMuuttua(b, o.vuosi))) continue;
      ehdokkaat.push({ attr, b, kuva, oma, muu, ero: Math.abs(suhde - 0.85), omaVoittaa: oma.v > muu.v });
    }
  }
  ehdokkaat.sort((x, y) => x.ero - y.ero || x.attr.localeCompare(y.attr) || x.b.name.localeCompare(y.b.name, "fi"));

  /* Henkilö voittaa kaksi paria ja häviää kaksi, jos aineisto riittää; pelijärjestys sekoitetaan, jottei vuorottelua arvaa. Sama vastustaja vain kerran, sama mittari
     enintään kahdesti, jos mittareita riittää. */
  const valitut: Ehdokas[] = [];
  const kelpaa = (e: Ehdokas, raja: number) => !valitut.some((v) => v.b.id === e.b.id) && valitut.filter((v) => v.attr === e.attr).length < raja;
  for (let i = 0; i < PAREJA; i++) {
    const halutaan = i % 2 === 1;
    const e =
      ehdokkaat.find((x) => x.omaVoittaa === halutaan && kelpaa(x, 2)) ?? ehdokkaat.find((x) => kelpaa(x, 2)) ??
      ehdokkaat.find((x) => x.omaVoittaa === halutaan && kelpaa(x, PAREJA)) ?? ehdokkaat.find((x) => kelpaa(x, PAREJA));
    if (!e) break;
    valitut.push(e);
  }
  if (valitut.length < PAREJA) return [];
  return o.sekoita(valitut, o.rnd).map((e) => {
    const M = MITTARIT[e.attr];
    const asOf = [e.oma.asOf, e.muu.asOf].filter(Boolean).sort()[0];
    return {
      kysymys: M.kysymys,
      a: { nimi: o.oma.name, kuva: omaKuva, pos: o.focal, arvo: `${luku(e.oma.v)} ${M.yksikko}` },
      b: { nimi: e.b.name, kuva: e.kuva, arvo: `${luku(e.muu.v)} ${M.yksikko}` },
      voittaja: e.omaVoittaa ? "a" : "b",
      tilastot: asOf ? `Tilastot ${fi(asOf)}` : null,
    };
  });
}

/** Pilotin muut henkilöt: ensin aito yhteys (sama syntymäkaupunki, sama syntymävuosi), sitten tunnetuin ensin.
 *  Yhtä tunnetut sekoitetaan henkilön mukaan, jotteivät samat viisi toistu joka sivulla. */
async function seuraavat(sb: Sb, oma: Henkilo, kaikki: Henkilo[], sekoita: (a: Henkilo[]) => Henkilo[]): Promise<HaasteHenkilo[]> {
  const muut = sekoita(kaikki.filter((x) => x.id !== oma.id && Object.hasOwn(PILOTTI, henkiloSlug(x.name)) && x.trivia_quiz_id));
  const { data } = await sb.from("celebrities").select("id, birth_place, facts_reviewed_at, image_focal_x, image_focal_y").in("id", [oma.id, ...muut.map((x) => x.id)]);
  const lisa = new Map(((data ?? []) as Array<{ id: string; birth_place: string | null; facts_reviewed_at: string | null; image_focal_x: number | null; image_focal_y: number | null }>).map((x) => [x.id, x]));
  const paikka = (id: string) => (lisa.get(id)?.facts_reviewed_at ? lisa.get(id)?.birth_place ?? null : null);
  const suhde = (x: Henkilo) =>
    paikka(oma.id) && paikka(x.id) === paikka(oma.id) ? "Sama syntymäkaupunki"
      : oma.birth_date && x.birth_date?.slice(0, 4) === oma.birth_date.slice(0, 4) ? "Sama syntymävuosi"
      : null;
  return muut
    .map((x) => ({ x, s: suhde(x) }))
    .sort((a, b) => (a.s ? 0 : 1) - (b.s ? 0 : 1) || (b.x.priority ?? 0) - (a.x.priority ?? 0))
    .slice(0, 5)
    .map(({ x, s }) => {
      const slug = henkiloSlug(x.name);
      const l = lisa.get(x.id);
      return {
        slug, nimi: x.name, kuva: henkiloKuva(x.image_url), pos: `${(l?.image_focal_x ?? 0.5) * 100}% ${(l?.image_focal_y ?? 0.25) * 100}%`,
        suhde: s, visaId: x.trivia_quiz_id!, peleja: PILOTTI[slug].peleja,
      };
    });
}

export async function haeHaaste(sb: Sb, o: {
  oma: Henkilo;
  focal: string;
  kaikki: Henkilo[];
  lista: Vuotolista;
  vastausLuvut: Set<number>;
  /** Järjestä-pelin mittari: Kumpi? ei kysy samaa, jottei toinen peli paljasta toista. */
  jarjestaMittari: string | null;
  vuosi: number;
  rnd: () => number;
  sekoita: <T>(a: T[], rnd: () => number) => T[];
}): Promise<HaasteData | null> {
  const slug = henkiloSlug(o.oma.name);
  if (!Object.hasOwn(PILOTTI, slug)) return null;
  const pois = new Set([...poisMittarit(slug), ...(o.jarjestaMittari ? [o.jarjestaMittari] : [])]);
  const [kumpi, muut] = await Promise.all([kumpiParit(sb, { ...o, pois }), seuraavat(sb, o.oma, o.kaikki, (a) => o.sekoita(a, o.rnd))]);
  return {
    kaksi: kaksiKysymykset(slug).map((k) => ({
      vaitteet: o.sekoita([{ teksti: k.taru.teksti, totta: false }, ...k.todet.map((teksti) => ({ teksti, totta: true }))], o.rnd),
      oikaisu: k.taru.oikaisu,
    })),
    kumpi,
    seuraavat: muut,
  };
}
