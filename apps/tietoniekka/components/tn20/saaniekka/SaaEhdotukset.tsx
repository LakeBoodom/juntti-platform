// SÄÄNIEKAN EHDOTUKSET (Heikki 29.12.2026), samat tulossivulla ja hubissa: säävisat, Aikamatka, Päivän visa ja kuvavisat (Suomen
// eläimet ensin), Kerrostalokyttääjä. Yhteinen suosittelumalli, Sääniekan rivi lib/suositukset/pelienJatko.ts. Eilen Suomessa ei
// ole ehdotuksena, koska siellä ei ole pelattavaa.
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export default function SaaEhdotukset({ mitta }: { mitta: "saaniekka-tulos" | "saaniekka-hubi" }) {
  return <PelinJalkeen peli="kartta:saaniekka" mitta={mitta} kokoelmat={mitta === "saaniekka-tulos"} />;
}
