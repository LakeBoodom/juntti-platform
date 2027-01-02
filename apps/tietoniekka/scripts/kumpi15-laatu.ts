// KUMPI? — laatuportti: jokaisesta aiheesta (18 aihetta, Harry Potter ja 17 seuraa) pelataan 60 peliä, ja jokaisen pitää
// tuottaa 15 paria: viisi helppoa, viisi keskitason ja viisi vaikeaa. Tarkistukset lib/kumpi15/laatu.ts:ssä. Kaksi tapaa ajaa:
//   1) Esikatselun data (service role palvelimella): node scripts/run-ts.cjs scripts/kumpi15-laatu.ts https://<preview>.vercel.app
//   2) Julkaistu data anon-avaimella:
//        NEXT_PUBLIC_SUPABASE_URL=… NEXT_PUBLIC_SUPABASE_ANON_KEY=… node scripts/run-ts.cjs scripts/kumpi15-laatu.ts
// Poistumiskoodi 1, jos jokin tarkistus kaatuu tai jokin peli jää vajaaksi.

import { laatuportti } from "@/lib/kumpi15/laatu";
import { lataaKumpiData } from "@/lib/kumpi/data";

async function main() {
  const url = process.argv[3];
  let r: ReturnType<typeof laatuportti>;
  if (url) {
    const v = await fetch(`${url.replace(/\/$/, "")}/api/kumpi/laatu?peli=15`);
    if (!v.ok) throw new Error(`${v.status} ${await v.text()}`);
    r = await v.json();
  } else {
    const data = await lataaKumpiData();
    if (!data) throw new Error("Ei Supabase-ympäristömuuttujia");
    r = laatuportti(data);
  }
  let kaatui = 0;
  for (const t of r.aiheet) {
    const ok = !t.virheet.length && t.taydet === t.pelit;
    if (!ok) kaatui++;
    console.log(`${ok ? "ok   " : "VIRHE"} ${t.slug.padEnd(20)} täysiä ${t.taydet}/${t.pelit}  eri pareja ${Object.values(t.eriPareja).join("/").padEnd(12)} tyyppejä ${t.tyyppeja}  toistoja ${t.toistoja}  ilman lukua ${t.luvuttomia}  sama tyyppi ≤ ${t.tyyppiaEnintaan}, tyyppejä ≥ ${t.tyyppejaVahintaan}  yli katon: vuosi ${t.vuosiYli}, koko ${t.kokoYli}  helpossa muita kuin luokkaa 1: ${t.helpotOudot}`);
    for (const v of t.virheet) console.log(`      ${v}`);
  }
  console.log("\nOtos (yksi kysymys tyyppiä kohden):");
  for (const q of r.otos) {
    const [a, b] = q.vaihtoehdot;
    console.log(`[${q.vaikeus}] ${q.lause}  ${a.nimi} (${a.arvo}) – ${b.nimi} (${b.arvo})  ✓ ${q.vaihtoehdot[q.oikea].nimi}`);
  }
  if (kaatui) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
