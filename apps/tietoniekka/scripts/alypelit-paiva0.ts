// Älypelit: päivän 0 kokonaisuuden tarkistus (Heikki 18.12.2026). Päivä 0 = julkaisupäivä ALYPELIT_ALKU (19.12.2026).
// Julkaisupäivänä ja sitä ennen (esikatselu) näkyy hyväksytty päivän 0 kokonaisuus; seuraavana päivänä kierto etenee. Aja: node scripts/run-ts.cjs scripts/alypelit-paiva0.ts
import { ALYPELIT_ALKU, alypelitNyt } from "../lib/alypelit/pelit";
import { paivanNosto, paivanTehtava } from "../lib/alypelit/paiva";

async function kokonaisuus(iso: string) {
  const r: string[] = [`nosto=${paivanNosto(iso)}`];
  for (const p of alypelitNyt(iso)) {
    const t = await paivanTehtava(p.id, iso);
    r.push(`${p.id}=${t?.tunniste ?? "PUUTTUU"}${t?.uusinta ? " (UUSINTA)" : ""}`);
  }
  for (const taso of ["keskivaikea", "vaikea"] as const) r.push(`sanasokkelo-${taso}=${(await paivanTehtava("sanasokkelo", iso, taso))?.tunniste}`);
  return r;
}

(async () => {
  if (ALYPELIT_ALKU !== "2026-12-19") throw new Error(`ALYPELIT_ALKU = ${ALYPELIT_ALKU}, odotettiin 2026-12-19`);
  const paivat = ["2026-12-18", ALYPELIT_ALKU, "2026-12-20"];
  const tulokset = await Promise.all(paivat.map(kokonaisuus));
  for (let i = 0; i < paivat.length; i++) console.log(paivat[i], "\n  " + tulokset[i].join("\n  "));
  const odotettu = ["nosto=etsi-virhe", "sanasokkelo=s-001", "loyda-yhteys=y-001", "joukko=j-001", "leffailta=l-001_l-002_l-003", "sanasokkelo-keskivaikea=s-002", "sanasokkelo-vaikea=s-003"];
  const ok =
    tulokset[0].join() === tulokset[1].join() &&
    odotettu.every((x) => tulokset[1].includes(x)) &&
    tulokset[1].some((x) => x.startsWith("rakenna-rivi=muistojen-suomi~")) &&
    tulokset[1].some((x) => x.startsWith("etsi-virhe=paaministerit~")) &&
    !tulokset[1].some((x) => /PUUTTUU|UUSINTA/.test(x)) &&
    tulokset[2].join() !== tulokset[1].join();
  console.log(ok ? "OK: julkaisupäivänä hyväksytty päivän 0 kokonaisuus, seuraavana päivänä uusi" : "VIRHE: julkaisupäivän kokonaisuus ei vastaa päivää 0");
  process.exit(ok ? 0 : 1);
})();
