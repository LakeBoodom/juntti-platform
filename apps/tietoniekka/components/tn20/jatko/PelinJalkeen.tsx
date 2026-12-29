// Pelin tuloksen alla: suosittelumallin ehdotukset pelin rivistä (lib/suositukset/pelienJatko.ts). Kutsuja antaa tämän pelin
// selainosalle propsina, joka näyttää sen vasta tuloksessa. Suspense: pelin aloitus ei odota ehdotuksia.
import { Suspense } from "react";
import PelinEhdotukset, { jatkoVisa } from "./PelinEhdotukset";
import { helsinginPaiva } from "@/lib/aika";
import { PELIEN_JATKO, haeKaista, type JatkoPeli } from "@/lib/suositukset/pelienJatko";
import { visojenKortit } from "@/lib/visa3/samasta";

async function Ehdotukset({ peli }: { peli: JatkoPeli }) {
  const { iso } = helsinginPaiva(), r = PELIEN_JATKO[peli];
  const [visat, eka, toka] = await Promise.all([visojenKortit(r.visat).catch(() => []), haeKaista(r.kaistat[0], iso), haeKaista(r.kaistat[1], iso)]);
  return (
    <PelinEhdotukset
      mitta={`${peli.replace(":", "-")}-tulos`} kaistat={[eka, toka]}
      aihe={{ slug: "aihe", otsikko: r.otsikko, visat: visat.map((v) => jatkoVisa({ ...v, slug: v.id })) }}
    />
  );
}

export default function PelinJalkeen({ peli }: { peli: JatkoPeli }) {
  return <Suspense fallback={null}><Ehdotukset peli={peli} /></Suspense>;
}
