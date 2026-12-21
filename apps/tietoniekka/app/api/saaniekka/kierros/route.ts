// SÄÄNIEKKA — päivän kierrosten teko (Vercel cron kerran päivässä klo 3.40 UTC, vercel.json: Hobby sallii vain päivittäisen
// ajastuksen, 21.12.2026). Puuttuvan kierroksen (ilta) tekee sivu itse ensimmäisellä käynnillä (lib/saaniekka/data.ts).
// Cron on UTC-ajassa, joten ikkunat kattavat sekä talvi- että kesäajan; kello tarkistetaan täällä Suomen ajassa.
// Kierros tehdään aikaisintaan 20 minuuttia havainnosta ja julkaistaan klo 5.30 tai 18.30. Ajo on idempotentti: valmis
// kierros vain luetaan. CRON_SECRET, jos asetettu, tarkistetaan.
import { NextResponse } from "next/server";
import { palveluAsiakas, tallennaKierros, tallennaPaiva } from "@/lib/saaniekka/data";
import { havaintohetki, helsinginPvm, siirra, type Slotti } from "@/lib/saaniekka/saa";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const VIIVE = 20 * 60_000;

export async function GET(req: Request) {
  const salaisuus = process.env.CRON_SECRET;
  if (salaisuus && req.headers.get("authorization") !== `Bearer ${salaisuus}`) return NextResponse.json({ virhe: "ei oikeutta" }, { status: 401 });
  const sb = palveluAsiakas();
  if (!sb) return NextResponse.json({ virhe: "palvelinavain puuttuu" }, { status: 500 });
  const nyt = Date.now(), pvm = helsinginPvm(nyt);
  const tulokset: Array<Record<string, unknown>> = [];
  for (const slotti of ["aamu", "ilta"] as Slotti[]) {
    if (nyt < havaintohetki(pvm, slotti) + VIIVE) continue;
    try {
      tulokset.push({ pvm, slotti, uusi: (await tallennaKierros(sb, pvm, slotti)).uusi });
    } catch (e) {
      tulokset.push({ pvm, slotti, virhe: e instanceof Error ? e.message : String(e) });
    }
  }
  /* Eilen Suomessa: eilisen ääripäät samalla ajolla, näkyviin klo 5.30. */
  if (nyt >= havaintohetki(pvm, "aamu") + VIIVE) {
    const eilen = siirra(pvm, -1);
    try { tulokset.push({ paiva: eilen, uusi: (await tallennaPaiva(sb, eilen)).uusi }); } catch (e) { tulokset.push({ paiva: eilen, virhe: e instanceof Error ? e.message : String(e) }); }
  }
  /* 500, jotta epäonnistunut ajo näkyy Vercelin lokissa; sivu tekee puuttuvan kierroksen itse. */
  return NextResponse.json({ tulokset }, { status: tulokset.some((t) => t.virhe) ? 500 : 200 });
}
