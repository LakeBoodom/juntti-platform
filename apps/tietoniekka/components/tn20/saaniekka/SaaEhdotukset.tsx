// SÄÄNIEKAN EHDOTUKSET (Heikki 29.12.2026), samat tulossivulla ja hubissa: säävisat, Aikamatka, Päivän visa ja kuvavisat (Suomen
// eläimet ensin), Kerrostalokyttääjä. Osiot ja asettelu ovat yhteiset (jatko/PelinEhdotukset.tsx). Eilen Suomessa ei ole
// ehdotuksena, koska siellä ei ole pelattavaa.
import PelinEhdotukset, { jatkoVisa } from "@/components/tn20/jatko/PelinEhdotukset";
import { helsinginPaiva } from "@/lib/aika";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { haeKaista } from "@/lib/suositukset/pelienJatko";
import { visakortit } from "@/lib/visa2/data";

const SAAVISAT = ["hurjimmat-myrskyt-suomessa", "maailman-kylmimmat-kolkat", "saa-ja-ilmakeha-taivaan-pikkuprintti", "maailman-kuumimmat-kolkat", "maailman-sateisimmat-kolkat"];

export default async function SaaEhdotukset({ mitta }: { mitta: "saaniekka-tulos" | "saaniekka-hubi" }) {
  const { iso } = helsinginPaiva();
  const [saavisat, aikamatka, kerrostalo] = await Promise.all([visakortit(SAAVISAT).catch(() => []), haeKaista("aikamatka", iso), haeKaista("kerrostalokyttaaja", iso)]);
  return (
    <PelinEhdotukset
      mitta={mitta} kokoelmat={mitta === "saaniekka-tulos"} kaistat={[aikamatka, kerrostalo]}
      aihe={{ slug: "saavisat", otsikko: "Säävisat", visat: saavisat.map((v) => jatkoVisa({ id: v.id, slug: v.slug, nimi: v.nimi, href: `/visa/${v.slug}`, ...visanKorttikuva({ slug: v.slug }) })) }}
    />
  );
}
