// Älypelit: päivän 0 kokonaisuuden tarkistus (Heikki 18.12.2026). Päivä 0 = julkaisupäivä; kokonaisuuden pitää olla sama
// päivämäärästä riippumatta. Aja: node scripts/run-ts.cjs scripts/alypelit-paiva0.ts
import { ALYPELIT } from "../lib/alypelit/pelit";
import { paivanNosto, paivanTehtava } from "../lib/alypelit/paiva";

async function kokonaisuus(iso: string) {
  const r: string[] = [`nosto=${paivanNosto(iso)}`];
  for (const p of ALYPELIT) {
    const t = await paivanTehtava(p.id, iso);
    r.push(`${p.id}=${t?.tunniste ?? "PUUTTUU"}${t?.uusinta ? " (UUSINTA)" : ""}`);
  }
  for (const taso of ["keskivaikea", "vaikea"] as const) r.push(`sanasokkelo-${taso}=${(await paivanTehtava("sanasokkelo", iso, taso))?.tunniste}`);
  return r;
}

(async () => {
  const paivat = ["2026-12-18", "2026-12-24", "2027-01-07", "2027-02-14", "2027-06-21"];
  const tulokset = await Promise.all(paivat.map(kokonaisuus));
  for (let i = 0; i < paivat.length; i++) console.log(paivat[i], "\n  " + tulokset[i].join("\n  "));
  const ok = tulokset.every((t) => t.join() === tulokset[0].join()) && !tulokset[0].some((x) => /PUUTTUU|UUSINTA/.test(x));
  console.log(ok ? "OK: päivän 0 kokonaisuus on sama kaikilla julkaisupäivillä" : "VIRHE: kokonaisuus vaihtelee");
  process.exit(ok ? 0 : 1);
})();
