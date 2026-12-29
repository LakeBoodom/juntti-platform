// YHDISTÄ — laatuportti: jokaisesta pelattavasta aiheesta (17 kokoelmaa ja Yleisvisa) arvotaan 200 peliä ja tarkistetaan
// erien rakenne. Tarvitsee SUPABASE_SERVICE_ROLE_KEY-avaimen (tauluja ei lue anon-avaimella):
//   NEXT_PUBLIC_SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… node scripts/run-ts.cjs scripts/yhdista-laatu.ts
// Poistumiskoodi 1, jos jokin tarkistus kaatuu.
import { AIHEET } from "@/lib/kumpi15/aiheet";
import { arvoErat, pelattavat } from "@/lib/yhdista/arvonta";
import { lataaErat } from "@/lib/yhdista/data";

const PELEJA = 200;
const RAJAT = { kohde: 24, kohdesana: 14, fakta: 36, faktasana: 16, kysymys: 40 };
const sana = (s: string) => Math.max(...s.split(/\s+|(?<=[-–])/).map((w) => w.length));

async function main() {
  const erat = await lataaErat();
  const virheet = new Set<string>();
  for (const e of erat) {
    if (e.kysymys.length > RAJAT.kysymys) virheet.add(`${e.avain}: pitkä kysymys`);
    for (const p of e.parit) {
      if (p.kohde.length > RAJAT.kohde || sana(p.kohde) > RAJAT.kohdesana) virheet.add(`${e.avain}: pitkä kohde ${p.kohde}`);
      if (p.fakta.length > RAJAT.fakta || sana(p.fakta) > RAJAT.faktasana) virheet.add(`${e.avain}: pitkä fakta ${p.fakta}`);
    }
    for (const k of ["kohde", "fakta"] as const) if (new Set(e.parit.map((p) => p[k].toLocaleLowerCase("fi"))).size < e.parit.length) virheet.add(`${e.avain}: sama ${k} kahdesti`);
  }
  const aiheet = pelattavat(erat, AIHEET);
  for (const a of aiheet) {
    let toistoja = 0;
    const erilaisia = new Set<string>();
    for (let n = 0; n < PELEJA; n++) {
      const peli = arvoErat(erat, a, `laatu-${n}`, AIHEET);
      if (!peli || peli.length !== 3) { virheet.add(`${a.slug}: peliä ei synny`); continue; }
      if (JSON.stringify(peli) !== JSON.stringify(arvoErat(erat, a, `laatu-${n}`, AIHEET))) virheet.add(`${a.slug}: siemen ei toista peliä`);
      peli.forEach((e, i) => {
        const idt = new Set(e.faktat.map((f) => f.id));
        if (e.kohteet.length !== 5 || idt.size !== 5 + i || !e.kohteet.every((k) => idt.has(k.id))) virheet.add(`${a.slug}: erän ${i + 1} rakenne`);
      });
      if (!a.kokoelma && new Set(peli.map((e) => e.kuvio)).size !== 3) virheet.add(`${a.slug}: sama kokoelma kahdesti`);
      const nimet = peli.flatMap((e) => e.kohteet.map((k) => k.nimi));
      if (new Set(nimet).size < nimet.length) toistoja++;
      erilaisia.add(nimet.slice().sort().join("|"));
    }
    console.log(`${a.slug.padEnd(20)} eri pelejä ${erilaisia.size}/${PELEJA}  sama kohde kahdessa erässä ${toistoja}`);
  }
  console.log(`\nPelattavia aiheita ${aiheet.length}/${AIHEET.length}, erätyyppejä ${erat.length}`);
  for (const v of virheet) console.log(`VIRHE ${v}`);
  if (virheet.size || !aiheet.length) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
