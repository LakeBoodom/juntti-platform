// AIKAMATKAN BANNERI, palvelinosa (Heikki 23.12.2026): sama banneri etusivulla, kokoelmissa ja hubeissa. Pelattavat vuodet
// datasta; näkyy vain, kun Aikamatka on julkaistu ja vuosia on. entry = sijainti mittaukseen.
import { aikamatkaNakyvissa } from "@/lib/aikamatka";
import { haeVuodet } from "@/lib/aikamatkaKortit";
import AikamatkaBanneri from "./AikamatkaBanneri";

/** Liukusäätimen alaraja: 18 vuotta täyttäneitä ennen tätä on pelaajissa vähän. */
const ALARAJA = 1945;

export default async function AikamatkaNosto({ entry }: { entry: string }) {
  if (!aikamatkaNakyvissa()) return null;
  const vuodet = (await haeVuodet().catch(() => [])).map((v) => v.vuosi).filter((v) => v >= ALARAJA);
  return vuodet.length ? <AikamatkaBanneri vuodet={vuodet} entry={entry} /> : null;
}
