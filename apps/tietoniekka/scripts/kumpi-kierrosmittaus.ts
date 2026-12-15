// KUMPI? — kierrosten monipuolisuusmittaus (Heikki 15.12.2026, "Kumpi? – kierrosten monipuolistus", testaus 1).
// Kokoaa 200 kierrosta kullekin teemalle ja tulostaa: suurin saman tyypin ja saman perheen määrä kierroksessa,
// peräkkäiset toistot, eri tyyppien keskimäärä, tasojakauma paikoissa 1–3 ja epäonnistuneet kokoamiset.
//
//   1) Julkaistu data anon-avaimella (sama kuin tuotannossa), tallennetaan tiedostoon:
//        VERCEL_ENV=production NEXT_PUBLIC_SUPABASE_URL=… NEXT_PUBLIC_SUPABASE_ANON_KEY=… \
//          node scripts/run-ts.cjs scripts/kumpi-kierrosmittaus.ts --tallenna /tmp/kumpi-data.json
//   2) Mittaus tallennetusta datasta (sama data ennen ja jälkeen -vertailuun):
//        node scripts/run-ts.cjs scripts/kumpi-kierrosmittaus.ts /tmp/kumpi-data.json [teema …]
// Visakysymykset (attr "visa") ovat kukin eri kysymys: ne lasketaan eri tyyppien määrään yhtenä tyyppinä, mutta eivät
// saman tyypin, perheen eivätkä peräkkäisyyden laskuihin.

import { readFileSync, writeFileSync } from "node:fs";
import { lataaKumpiData } from "@/lib/kumpi/data";
import { createHash } from "node:crypto";
import { teeKierros, teePutki } from "@/lib/kumpi/generate";
import * as gen from "@/lib/kumpi/generate";
import { tarkistaKysymys } from "@/lib/kumpi/laatu";
import { mikaTahansaTeema } from "@/lib/kumpi/teemat";
import type { KumpiData, KumpiKysymys, Vaikeus } from "@/lib/kumpi/tyypit";

const KIERROKSIA = 200;
const OLETUSTEEMAT = ["musiikki", "luonto", "suomi", "tunnetut-suomalaiset", "ihmiset", "suomikiekon-legendat", "maailma", "euroviisut", "liiga", "seura-hifk"];

/** Perheet: uusi koodi vie ne generaattorista (KYSYMYSPERHE); ennen-mittauksessa sama kartta tässä. */
const PERHE_VARA: Record<string, string> = {
  spotify_streams_global: "spotify", spotify_streams_fi: "spotify",
  esc_year: "euroviisut", esc_win_year: "euroviisut", esc_final_place: "euroviisut",
  liiga_games: "liiga_ura", liiga_goals: "liiga_ura", liiga_assists: "liiga_ura", liiga_points: "liiga_ura",
};
const PERHE: Record<string, string> = (gen as unknown as { KYSYMYSPERHE?: Record<string, string> }).KYSYMYSPERHE ?? PERHE_VARA;
const perhe = (attr: string) => PERHE[attr] ?? attr;

function mittaa(data: KumpiData, slug: string) {
  const teema = mikaTahansaTeema(slug);
  if (!teema) return null;
  let epaonnistui = 0;
  let maxTyyppi = 0, maxPerhe = 0, perakkaiset = 0, kierroksiaPerakkain = 0, yliTyyppi = 0, yliPerhe = 0;
  let vaikeitaKeskella = 0, finaaliVaikea = 0;
  let eriTyyppeja = 0, kaanteisia = 0, sekaparit = 0, alaRistiin = 0, toistoKohde = 0, onnistui = 0, virheita = 0;
  const virheet = new Set<string>();
  const alku: Record<Vaikeus, number> = { helppo: 0, keski: 0, vaikea: 0 };
  const kaikki: Record<Vaikeus, number> = { helppo: 0, keski: 0, vaikea: 0 };
  const tyypit = new Map<string, number>();
  const ent = new Map(data.entities.map((e) => [e.id, e]));
  for (let i = 0; i < KIERROKSIA; i++) {
    let k: KumpiKysymys[];
    try {
      // Pelitapa kierros: säännöt päälle (6. argumentti; vanha koodi ohittaa sen).
      k = (teeKierros as (...a: unknown[]) => KumpiKysymys[])(data, teema, `mittaus-${slug}-${i}`, undefined, undefined, true);
    } catch {
      k = [];
    }
    if (k.length < 10) { epaonnistui++; continue; }
    onnistui++;
    const vertailut = k.filter((q) => q.attr !== "visa");
    const n = new Map<string, number>();
    const p = new Map<string, number>();
    for (const q of vertailut) {
      n.set(q.attr, (n.get(q.attr) ?? 0) + 1);
      p.set(perhe(q.attr), (p.get(perhe(q.attr)) ?? 0) + 1);
    }
    for (const q of k) tyypit.set(q.attr, (tyypit.get(q.attr) ?? 0) + 1);
    const mt = Math.max(0, ...n.values());
    const mp = Math.max(0, ...[...p.entries()].filter(([f]) => new Set(Object.values(PERHE)).has(f)).map(([, c]) => c));
    maxTyyppi = Math.max(maxTyyppi, mt);
    maxPerhe = Math.max(maxPerhe, mp);
    if (mt > 3) yliTyyppi++;
    // Nimetyt perheet (spotify ≤ 2, euroviisut ja liiga_ura ≤ 3); perheettömät tyypit ovat tyyppirajassa.
    const nimetyt = new Set(Object.values(PERHE));
    if ([...p.entries()].some(([f, c]) => nimetyt.has(f) && c > (f === "euroviisut" || f === "liiga_ura" ? 3 : 2))) yliPerhe++;
    if (k.slice(3, 8).filter((q) => q.vaikeus === "vaikea").length > 1) vaikeitaKeskella++;
    if (k[9].vaikeus === "vaikea") finaaliVaikea++;
    let tassa = 0;
    for (let j = 1; j < k.length; j++) if (k[j].attr !== "visa" && k[j].attr === k[j - 1].attr) tassa++;
    perakkaiset += tassa;
    if (tassa) kierroksiaPerakkain++;
    eriTyyppeja += new Set(k.map((q) => q.attr)).size;
    kaanteisia += k.filter((q) => q.kaanteinen).length;
    for (let j = 0; j < 3; j++) alku[k[j].vaikeus]++;
    for (const q of k) kaikki[q.vaikeus]++;
    // Parisäännöt: järvien sekaparit (suomi/ulkomaat) ja syntymävuosiparit eri aloilta.
    for (const q of vertailut) {
      const [a, b] = q.vaihtoehdot.map((v) => ent.get(v.id));
      if (!a || !b) continue;
      if (q.attr === "area_km2" && a.kind === "lake" && b.kind === "lake" && a.tags.includes("suomi") !== b.tags.includes("suomi")) sekaparit++;
      if (q.attr === "birth" && a.ala && b.ala && a.ala !== b.ala) alaRistiin++;
    }
    for (const q of k) {
      const v = tarkistaKysymys(q, data, mikaTahansaTeema(q.teema) ?? teema, ent);
      virheita += v.length;
      v.forEach((x) => virheet.add(x));
    }
    // Sama kohde (nimi) kahdesti samassa kierroksessa.
    const nimet = k.flatMap((q) => q.vaihtoehdot.map((v) => v.nimi.toLowerCase()));
    if (new Set(nimet).size < nimet.length) toistoKohde++;
  }
  const ka = (x: number) => (onnistui ? Math.round((x / onnistui) * 10) / 10 : 0);
  return {
    teema: slug,
    epaonnistui,
    maxTyyppi, yliTyyppi, maxPerhe, yliPerhe,
    perakkaiset, kierroksiaPerakkain,
    eriTyyppeja: ka(eriTyyppeja),
    kaanteisiaKa: ka(kaanteisia),
    alku13: alku, vaikeitaKeskella, finaaliVaikea,
    kaikki,
    sekaparit, alaRistiin, toistoKohde, virheita, virheet: [...virheet].slice(0, 5),
    tyypit: Object.fromEntries([...tyypit.entries()].sort((a, b) => b[1] - a[1])),
  };
}

async function main() {
  const args = process.argv.slice(3);
  if (args[0] === "--ennallaan") {
    // Päivän Kumpi? ja Putki eivät saa muuttua: tiiviste kysymyksistä (aja vanhalla ja uudella koodilla, vertaa).
    const data: KumpiData = JSON.parse(readFileSync(args[1], "utf8"));
    const y = mikaTahansaTeema("yleistieto")!;
    const h = createHash("sha256");
    for (let d = 1; d <= 20; d++) h.update(JSON.stringify(teeKierros(data, y, `paivan-2026-12-${String(d).padStart(2, "0")}`)));
    for (let d = 0; d < 5; d++) h.update(JSON.stringify(teePutki(data, y, `putki-testi${d}`, 120)));
    console.log(`Päivän Kumpi? 20 päivää + Putki 5 × 120: ${h.digest("hex").slice(0, 16)}`);
    return;
  }
  if (args[0] === "--tallenna") {
    const data = await lataaKumpiData();
    if (!data) throw new Error("Ei Supabase-ympäristömuuttujia");
    writeFileSync(args[1], JSON.stringify(data));
    console.log(`Tallennettu ${data.entities.length} entiteettiä, ${Object.keys(data.defs).length} määrittelyä, ${data.visat.length} visakysymystä → ${args[1]}`);
    return;
  }
  const data: KumpiData = args[0]?.endsWith(".json") ? JSON.parse(readFileSync(args[0], "utf8")) : await lataaKumpiData();
  if (!data) throw new Error("Ei dataa");
  const teemat = args.filter((a) => !a.endsWith(".json"));
  const tulos = (teemat.length ? teemat : OLETUSTEEMAT).map((t) => mittaa(data, t)).filter(Boolean);
  if (process.env.JSON) {
    console.log(JSON.stringify(tulos, null, 1));
    return;
  }
  console.log(`${KIERROKSIA} kierrosta / teema\n`);
  console.log("teema                 epäonn  maxTyyppi(>3)  maxPerhe*(>raja)  peräkkäin(kierroksia)  eriTyyppejä  käänt/kierr  paikat1–3 h/k/v  4–8:>1v  10=v  sekaj  alaRistiin  samaKohde  virheitä");
  for (const r of tulos) {
    if (!r) continue;
    console.log(
      `${r.teema.padEnd(22)}${String(r.epaonnistui).padStart(5)}  ${String(r.maxTyyppi).padStart(6)} (${r.yliTyyppi})`.padEnd(45) +
      `${String(r.maxPerhe).padStart(6)} (${r.yliPerhe})`.padEnd(17) +
      `${String(r.perakkaiset).padStart(6)} (${r.kierroksiaPerakkain})`.padEnd(23) +
      `${String(r.eriTyyppeja).padStart(8)}`.padEnd(13) +
      `${String(r.kaanteisiaKa).padStart(8)}`.padEnd(13) +
      `${r.alku13.helppo}/${r.alku13.keski}/${r.alku13.vaikea}`.padEnd(17) + `${r.vaikeitaKeskella}`.padEnd(9) + `${r.finaaliVaikea}`.padEnd(6) +
      `${r.sekaparit}`.padEnd(7) + `${r.alaRistiin}`.padEnd(12) + `${r.toistoKohde}`.padEnd(11) + `${r.virheita}`,
    );
    for (const v of r.virheet) console.log(`      ${v}`);
  }
  console.log("\n* maxPerhe = nimetyt perheet (spotify, euroviisut, liiga_ura); 4–8:>1v = kierroksia, joissa paikoissa 4–8 yli yksi vaikea; 10=v = kierroksia, joiden viimeinen on vaikea.");
  console.log("\nTyyppijakauma (kysymyksiä 200 kierroksessa):");
  for (const r of tulos) if (r) console.log(`  ${r.teema}: ${Object.entries(r.tyypit).map(([k, v]) => `${k} ${v}`).join(", ")}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
