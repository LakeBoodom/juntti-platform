// KUMPI? — laatuportti: jokaisesta aiheesta (18 aihetta, Harry Potter ja 17 seuraa) pelataan 60 peliä, ja jokaisen pitää
// tuottaa 15 paria: viisi helppoa, viisi keskitason ja viisi vaikeaa. Tarkistukset lib/kumpi15/laatu.ts:ssä. Kaksi tapaa ajaa:
//   1) Esikatselun data (service role palvelimella): node scripts/run-ts.cjs scripts/kumpi15-laatu.ts https://<preview>.vercel.app
//   2) Julkaistu data anon-avaimella:
//        NEXT_PUBLIC_SUPABASE_URL=… NEXT_PUBLIC_SUPABASE_ANON_KEY=… node scripts/run-ts.cjs scripts/kumpi15-laatu.ts
// Poistumiskoodi 1, jos jokin tarkistus kaatuu tai jokin peli jää vajaaksi.

import { laatuportti } from "@/lib/kumpi15/laatu";
import { lataaKumpiData } from "@/lib/kumpi/data";

/** Esikatselun raportti haetaan osissa rinnakkain: koko raportti ei ehdi yhden pyynnön aikarajaan. */
const OSIA = 6;

async function main() {
  const url = process.argv[3];
  let r: ReturnType<typeof laatuportti>;
  if (url) {
    const osat = await Promise.all(Array.from({ length: OSIA }, async (_, i) => {
      const v = await fetch(`${url.replace(/\/$/, "")}/api/kumpi/laatu?peli=15&osa=${i}&osia=${OSIA}`);
      // Rakentuva esikatselu vastaa odotussivulla ja koodilla 200.
      if (!v.ok || !v.headers.get("content-type")?.includes("json")) throw new Error(`${v.status} ${v.headers.get("content-type")}: esikatselu ei ole valmis tai raportti kaatui`);
      return (await v.json()) as ReturnType<typeof laatuportti>;
    }));
    r = { aiheet: osat.flatMap((o) => o.aiheet), otos: osat.flatMap((o) => o.otos) };
  } else {
    const data = await lataaKumpiData();
    if (!data) throw new Error("Ei Supabase-ympäristömuuttujia");
    r = laatuportti(data);
  }
  let kaatui = 0;
  for (const t of r.aiheet) {
    const ok = !t.virheet.length && t.taydet === t.pelit;
    if (!ok) kaatui++;
    console.log(`${ok ? "ok   " : "VIRHE"} ${t.slug.padEnd(20)} täysiä ${t.taydet}/${t.pelit}  eri pareja ${Object.values(t.eriPareja).join("/").padEnd(12)} tyyppejä ${t.tyyppeja}  toistoja ${t.toistoja}  ilman lukua ${t.luvuttomia}  sama tyyppi ≤ ${t.tyyppiaEnintaan}, tyyppejä ≥ ${t.tyyppejaVahintaan}  yli katon: vuosi ${t.vuosiYli}, koko ${t.kokoYli}  helpossa muita kuin luokkaa 1: ${t.helpotOudot}, muissa harvinaisia: ${t.harvinaiset}`);
    console.log(`      muita kuin lukuja ≥ ${t.luvuttomiaVahintaan} (alle 7: ${t.luvuttomiaVajaa} peliä)  osa-aiheita ${t.osia.join("–")}, yksinäisiä ${t.yksinaisia} pelissä  asukaslukuja yli ${t.asukasYli}  aihe yli ${t.aiheYli}`);
    for (const v of t.virheet) console.log(`      ${v}`);
    if (process.argv.includes("--esimerkit")) for (const e of t.esimerkit) console.log(`      · ${e}`);
  }
  console.log("\nOtos (yksi kysymys tyyppiä kohden):");
  for (const q of r.otos) {
    const [a, b] = q.vaihtoehdot;
    console.log(`[${q.vaikeus}] ${q.lause}  ${a.nimi} (${a.arvo}) – ${b.nimi} (${b.arvo})  ✓ ${q.vaihtoehdot[q.oikea].nimi}`);
  }
  if (kaatui) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
