// KELIKAMERA — päivittäinen kuvanhaku (Vercel cron klo 10.30 UTC = 12.30 Suomen talviaikaa, vercel.json).
// Kuvaa joka päivä seuraavaa julkaisua (ti ja to, Heikki 14.12.2026), joten useamman päivän kuvista jää paras, ja paikkaa
// tämän päivän kuvan, jos se puuttuu. Ajo on idempotentti: saman päivän toinen ajo ohitetaan, joten avoin osoite ei kuluta
// Digitrafficin kiintiötä. CRON_SECRET, jos asetettu, tarkistetaan.
// Esikatselussa: ?pvm=YYYY-MM-DD kuvaa sen julkaisupäivän viimeisimmän klo 12.30 kuvasta (aamulla eilisen), &pakota=1
// korvaa kuvan aina, &viimeinen=1 ottaa varakamerat käyttöön, &vika=C1453508 pakottaa vikatilan.
import { NextResponse } from "next/server";
import { helsinginPaiva } from "@/lib/aika";
import { onJulkaisupaiva, seuraavaJulkaisu, siirraPaivaa } from "@/lib/kelikamera/kelikamera";
import { kuvaaPaiva, kuvaushetki, palveluAsiakas } from "@/lib/kelikamera/kuvanhaku";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const PVM = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: Request) {
  const salaisuus = process.env.CRON_SECRET;
  if (salaisuus && req.headers.get("authorization") !== `Bearer ${salaisuus}`) return NextResponse.json({ virhe: "ei oikeutta" }, { status: 401 });
  const sb = palveluAsiakas();
  if (!sb) return NextResponse.json({ virhe: "palvelinavain puuttuu" }, { status: 500 });
  const u = new URL(req.url);
  const esikatselu = process.env.VERCEL_ENV !== "production";
  const tanaan = helsinginPaiva().iso;
  const pyydetty = u.searchParams.get("pvm");
  const paivat = esikatselu && pyydetty && PVM.test(pyydetty) ? [pyydetty] : [...(onJulkaisupaiva(tanaan) ? [tanaan] : []), seuraavaJulkaisu(tanaan)];
  const pakota = esikatselu && u.searchParams.get("pakota") === "1";
  const vika = esikatselu ? (u.searchParams.get("vika")?.split(",").filter(Boolean) ?? []) : [];
  // Viimeisin klo 12.30: ennen puoltapäivää ajettu kuvaus käyttää eilisen kuvaa, ei pimeää aamua.
  const tanaanHetki = kuvaushetki(siirraPaivaa(tanaan, 1));
  const viimeHetki = Date.now() >= tanaanHetki - 5 * 60_000 ? tanaanHetki : kuvaushetki(tanaan);
  const tulokset = [];
  for (const pvm of paivat) {
    try {
      // Tämä päivä vain, jos rivi on ja kuva puuttuu (myöhässä: lähin kuva koko historiasta); seuraava arvotaan tarvittaessa.
      const myohassa = !pyydetty && pvm === tanaan;
      const huominen = siirraPaivaa(tanaan, 1);
      const viimeinen = pvm <= huominen || (esikatselu && u.searchParams.get("viimeinen") === "1");
      tulokset.push(await kuvaaPaiva(sb, pvm, { pakota, vika, arvo: !myohassa, myohassa, viimeinen, hetki: pvm > huominen || pyydetty ? viimeHetki : undefined }));
    } catch (e) {
      tulokset.push({ pvm, virhe: e instanceof Error ? e.message : String(e) });
    }
  }
  return NextResponse.json({ tulokset });
}
