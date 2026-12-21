// ÄLYPELIEN AVAUS — kertaluonteinen Vercel cron 18.12. klo 22.01 UTC = 19.12.2026 klo 00.01 Suomen aikaa (vercel.json).
// Älypelit avautuvat keskiyöllä ilman tätäkin (alypelitNakyvissa luetaan pyynnön hetkellä), mutta välimuistissa olevat
// sivut (valikko, alatunniste, Järjestä- ja kokoelmanostot, sivukartta, llms.txt) näyttäisivät vanhaa versiota oman
// päivitysvälinsä ajan. Tämä tyhjentää koko sivuston sivuvälimuistin kerralla, vain julkaisupäivänä (muulloin ei tee mitään).
// CRON_SECRET, jos asetettu, tarkistetaan (sama kuin Kelikameran ajossa).
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { helsinginPaiva } from "@/lib/aika";
import { ALYPELIT_ALKU, alypelitNakyvissa } from "@/lib/alypelit/pelit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const salaisuus = process.env.CRON_SECRET;
  if (salaisuus && req.headers.get("authorization") !== `Bearer ${salaisuus}`) return NextResponse.json({ virhe: "ei oikeutta" }, { status: 401 });
  const auki = alypelitNakyvissa();
  const paivitetty = auki && helsinginPaiva().iso === ALYPELIT_ALKU;
  if (paivitetty) revalidatePath("/", "layout");
  return NextResponse.json({ auki, paivitetty, hetki: new Date().toISOString() });
}
